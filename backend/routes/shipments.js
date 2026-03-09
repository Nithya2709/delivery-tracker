const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const authMiddleware = require('../middleware/auth');
const {
  getAllShipments,
  getShipmentByBookingId,
  createShipment,
  updateShipmentStatus,
  uploadProof,
  getNotifications,
  markNotificationsRead
} = require('../controllers/shipmentController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueName + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed.'));
    }
  }
});

router.get('/', authMiddleware, getAllShipments);
router.get('/notifications', authMiddleware, getNotifications);
router.patch('/notifications/read', authMiddleware, markNotificationsRead);
router.get('/:bookingId', authMiddleware, getShipmentByBookingId);
router.post('/', authMiddleware, createShipment);
router.patch('/:bookingId/status', authMiddleware, updateShipmentStatus);
router.post('/:bookingId/proof', authMiddleware, upload.single('proof'), uploadProof);

module.exports = router;
