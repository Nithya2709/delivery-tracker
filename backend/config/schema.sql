-- Delivery Tracker Database Schema
-- Run this file in MySQL to set up the database

CREATE DATABASE IF NOT EXISTS delivery_tracker;
USE delivery_tracker;

-- Users table (customers and couriers)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role ENUM('customer', 'courier', 'admin') DEFAULT 'customer',
  avatar VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Shipments table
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
);

-- Tracking events table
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
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  shipment_id INT,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (shipment_id) REFERENCES shipments(id)
);

-- Sample data
INSERT INTO users (name, email, password, phone, role) VALUES
('Ahmad Kawsar', 'ahmad@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+966501234567', 'customer'),
('Khalid Omor', 'khalid@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+966507654321', 'courier'),
('Admin User', 'admin@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+966509876543', 'admin');

-- Default password for all sample users is: password

INSERT INTO shipments (booking_id, customer_id, courier_id, item_name, from_address, from_city, to_address, to_city, weight, quantity, order_cost, status, estimated_delivery) VALUES
('H314315796', 1, 2, 'Mac Mini M4 Pro', 'King Fahd Road', 'Diriyah, Riyadh', 'Al Rawdah District', 'Jawhra, Jeddah', 10.00, 1, 120.00, 'transit', DATE_ADD(CURDATE(), INTERVAL 1 DAY)),
('K37856307', 1, 2, 'DJI Drone', 'Olaya Street', 'Riyadh', 'Prince Sultan Road', 'Jeddah', 1.50, 1, 85.00, 'delivered', DATE_SUB(CURDATE(), INTERVAL 2 DAY)),
('B98234011', 1, 2, 'Bose Speaker', 'Tahlia Street', 'Riyadh', 'Corniche Road', 'Dammam', 2.00, 1, 45.00, 'on_process', DATE_ADD(CURDATE(), INTERVAL 3 DAY));

INSERT INTO tracking_events (shipment_id, status, description, location, latitude, longitude) VALUES
(1, 'Order Placed', 'Your order has been confirmed', 'Diriyah, Riyadh', 24.6877, 46.5665),
(1, 'Picked Up', 'Package picked up by courier Khalid Omor', 'Diriyah, Riyadh', 24.6877, 46.5665),
(1, 'In Transit', 'Package is on the way to destination', 'Riyadh Highway', 24.7136, 46.6753),
(2, 'Order Placed', 'Your order has been confirmed', 'Riyadh', 24.7136, 46.6753),
(2, 'Delivered', 'Package delivered successfully', 'Jeddah', 21.4858, 39.1925);
