const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'PUT']
  }
});

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'PUT', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.options('*', cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(uploadsDir));

app.use((req, res, next) => {
  req.io = io;
  next();
});

// Auto create tables if they don't exist
const pool = require('./config/db');
const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        role ENUM('customer', 'courier', 'admin') DEFAULT 'customer',
        avatar VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS shipments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        booking_id VARCHAR(20) UNIQUE NOT NULL,
        customer_id INT NOT NULL,
        courier_id INT,
        item_name VARCHAR(200) NOT NULL,
        item_image VARCHAR(255),
        from_address VARCHAR(255) NOT NULL,
        from_city VARCHAR(100) NOT NULL,
        to_address VARCHAR(255) NOT NULL,
        to_city VARCHAR(100) NOT NULL,
        weight DECIMAL(10,2),
        quantity INT DEFAULT 1,
        order_cost DECIMAL(10,2),
        status ENUM('pending', 'on_process', 'transit', 'delivered', 'cancelled') DEFAULT 'pending',
        estimated_delivery DATE,
        proof_image VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES users(id),
        FOREIGN KEY (courier_id) REFERENCES users(id)
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS tracking_events (
        id INT AUTO_INCREMENT PRIMARY KEY,
        shipment_id INT NOT NULL,
        status VARCHAR(100) NOT NULL,
        description TEXT,
        location VARCHAR(255),
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (shipment_id) REFERENCES shipments(id)
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        shipment_id INT,
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (shipment_id) REFERENCES shipments(id)
      )
    `);

    // Insert sample users if not exist
    const [existing] = await pool.query('SELECT id FROM users LIMIT 1');
    if (existing.length === 0) {
      await pool.query(`
        INSERT INTO users (name, email, password, phone, role) VALUES
        ('Ahmad Kawsar', 'ahmad@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+966501234567', 'customer'),
        ('Khalid Omor', 'khalid@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+966507654321', 'courier'),
        ('Admin User', 'admin@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+966509876543', 'admin')
      `);

      await pool.query(`
        INSERT INTO shipments (booking_id, customer_id, courier_id, item_name, from_address, from_city, to_address, to_city, weight, quantity, order_cost, status, estimated_delivery) VALUES
        ('H314315796', 1, 2, 'Mac Mini M4 Pro', 'King Fahd Road', 'Diriyah, Riyadh', 'Al Rawdah District', 'Jawhra, Jeddah', 10.00, 1, 120.00, 'transit', DATE_ADD(CURDATE(), INTERVAL 1 DAY)),
        ('K37856307', 1, 2, 'DJI Drone', 'Olaya Street', 'Riyadh', 'Prince Sultan Road', 'Jeddah', 1.50, 1, 85.00, 'delivered', DATE_SUB(CURDATE(), INTERVAL 2 DAY)),
        ('B98234011', 1, 2, 'Bose Speaker', 'Tahlia Street', 'Riyadh', 'Corniche Road', 'Dammam', 2.00, 1, 45.00, 'on_process', DATE_ADD(CURDATE(), INTERVAL 3 DAY))
      `);

      const [shipments] = await pool.query('SELECT id FROM shipments');
      if (shipments.length > 0) {
        await pool.query(`
          INSERT INTO tracking_events (shipment_id, status, description, location, latitude, longitude) VALUES
          (${shipments[0].id}, 'Order Placed', 'Your order has been confirmed', 'Diriyah, Riyadh', 24.6877, 46.5665),
          (${shipments[0].id}, 'Picked Up', 'Package picked up by courier', 'Diriyah, Riyadh', 24.6877, 46.5665),
          (${shipments[0].id}, 'In Transit', 'Package is on the way', 'Riyadh Highway', 24.7136, 46.6753)
        `);
      }
    }

    console.log('Database initialized successfully');
  } catch (err) {
    console.error('Database init error:', err.message);
  }
};

initDB();

app.use('/api/auth', require('./routes/auth'));
app.use('/api/shipments', require('./routes/shipments'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);
  socket.on('track_shipment', (bookingId) => { socket.join(`shipment_${bookingId}`); });
  socket.on('join_user', (userId) => { socket.join(`user_${userId}`); });
  socket.on('location_update', (data) => {
    const { bookingId, latitude, longitude, courierId } = data;
    io.to(`shipment_${bookingId}`).emit('courier_location', {
      bookingId, latitude, longitude, courierId, timestamp: new Date().toISOString()
    });
  });
  socket.on('disconnect', () => { console.log(`Client disconnected: ${socket.id}`); });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Internal server error.' });
});

const PORT = process.env.PORT || 5004;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});