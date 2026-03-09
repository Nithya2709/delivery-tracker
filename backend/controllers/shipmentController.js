const pool = require('../config/db');
const { v4: uuidv4 } = require('uuid');

const generateBookingId = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const prefix = chars[Math.floor(Math.random() * chars.length)];
  const number = Math.floor(100000000 + Math.random() * 900000000);
  return `${prefix}${number}`;
};

const getAllShipments = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    let query = `
      SELECT s.*, 
        u1.name as customer_name, u1.phone as customer_phone,
        u2.name as courier_name, u2.phone as courier_phone
      FROM shipments s
      LEFT JOIN users u1 ON s.customer_id = u1.id
      LEFT JOIN users u2 ON s.courier_id = u2.id
    `;

    let params = [];

    if (role === 'customer') {
      query += ' WHERE s.customer_id = ?';
      params = [userId];
    } else if (role === 'courier') {
      query += ' WHERE s.courier_id = ?';
      params = [userId];
    }

    query += ' ORDER BY s.created_at DESC';

    const [shipments] = await pool.query(query, params);
    res.json(shipments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
};

const getShipmentByBookingId = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const [shipments] = await pool.query(
      `SELECT s.*, 
        u1.name as customer_name, u1.phone as customer_phone,
        u2.name as courier_name, u2.phone as courier_phone
       FROM shipments s
       LEFT JOIN users u1 ON s.customer_id = u1.id
       LEFT JOIN users u2 ON s.courier_id = u2.id
       WHERE s.booking_id = ?`,
      [bookingId]
    );

    if (shipments.length === 0) {
      return res.status(404).json({ message: 'Shipment not found.' });
    }

    const shipment = shipments[0];

    const [events] = await pool.query(
      'SELECT * FROM tracking_events WHERE shipment_id = ? ORDER BY created_at ASC',
      [shipment.id]
    );

    res.json({ ...shipment, tracking_events: events });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
};

const createShipment = async (req, res) => {
  const {
    item_name, from_address, from_city,
    to_address, to_city, weight, quantity, order_cost, estimated_delivery
  } = req.body;

  if (!item_name || !from_address || !from_city || !to_address || !to_city) {
    return res.status(400).json({ message: 'All required fields must be provided.' });
  }

  try {
    const booking_id = generateBookingId();

    const [couriers] = await pool.query(
      "SELECT id FROM users WHERE role = 'courier' LIMIT 1"
    );
    const courier_id = couriers.length > 0 ? couriers[0].id : null;

    const [result] = await pool.query(
      `INSERT INTO shipments 
        (booking_id, customer_id, courier_id, item_name, from_address, from_city, to_address, to_city, weight, quantity, order_cost, status, estimated_delivery)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
      [booking_id, req.user.id, courier_id, item_name, from_address, from_city, to_address, to_city,
       weight || null, quantity || 1, order_cost || null, estimated_delivery || null]
    );

    await pool.query(
      'INSERT INTO tracking_events (shipment_id, status, description, location) VALUES (?, ?, ?, ?)',
      [result.insertId, 'Order Placed', 'Your shipment has been registered', from_city]
    );

    await pool.query(
      'INSERT INTO notifications (user_id, shipment_id, message) VALUES (?, ?, ?)',
      [req.user.id, result.insertId, `Your shipment ${booking_id} has been created successfully.`]
    );

    res.status(201).json({
      message: 'Shipment created successfully.',
      booking_id,
      shipment_id: result.insertId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
};

const updateShipmentStatus = async (req, res) => {
  const { bookingId } = req.params;
  const { status, location, latitude, longitude } = req.body;

  const validStatuses = ['pending', 'on_process', 'transit', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status.' });
  }

  try {
    const [shipments] = await pool.query(
      'SELECT * FROM shipments WHERE booking_id = ?', [bookingId]
    );

    if (shipments.length === 0) {
      return res.status(404).json({ message: 'Shipment not found.' });
    }

    const shipment = shipments[0];

    await pool.query(
      'UPDATE shipments SET status = ? WHERE booking_id = ?',
      [status, bookingId]
    );

    const statusMessages = {
      on_process: 'Package is being processed',
      transit: 'Package is in transit',
      delivered: 'Package has been delivered',
      cancelled: 'Shipment has been cancelled'
    };

    await pool.query(
      'INSERT INTO tracking_events (shipment_id, status, description, location, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?)',
      [shipment.id, status, statusMessages[status] || `Status updated to ${status}`, location || '', latitude || null, longitude || null]
    );

    await pool.query(
      'INSERT INTO notifications (user_id, shipment_id, message) VALUES (?, ?, ?)',
      [shipment.customer_id, shipment.id, `Your shipment ${bookingId} status: ${status.replace('_', ' ')}`]
    );

    res.json({ message: 'Status updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
};

const uploadProof = async (req, res) => {
  const { bookingId } = req.params;

  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded.' });
  }

  try {
    const proofPath = `/uploads/${req.file.filename}`;
    await pool.query(
      'UPDATE shipments SET proof_image = ? WHERE booking_id = ?',
      [proofPath, bookingId]
    );
    res.json({ message: 'Proof uploaded successfully.', proof_image: proofPath });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
};

const getNotifications = async (req, res) => {
  try {
    const [notifications] = await pool.query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
      [req.user.id]
    );
    res.json(notifications);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
};

const markNotificationsRead = async (req, res) => {
  try {
    await pool.query(
      'UPDATE notifications SET is_read = TRUE WHERE user_id = ?',
      [req.user.id]
    );
    res.json({ message: 'Notifications marked as read.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = {
  getAllShipments,
  getShipmentByBookingId,
  createShipment,
  updateShipmentStatus,
  uploadProof,
  getNotifications,
  markNotificationsRead
};
