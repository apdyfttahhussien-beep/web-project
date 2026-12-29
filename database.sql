DROP DATABASE IF EXISTS suit_rental;
CREATE DATABASE suit_rental;
USE suit_rental;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer','admin') NOT NULL DEFAULT 'customer'
);



CREATE TABLE suits (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price_per_day DECIMAL(10,2) NOT NULL,
  image VARCHAR(256)
);
CREATE TABLE bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  suit_id INT NOT NULL,
  rental_date date NOT NULL,
  return_date date NOT NULL,
  delivery VARCHAR(20) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  status ENUM('pending','confirmed','returned','cancelled') NOT NULL DEFAULT 'pending',
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (suit_id) REFERENCES suits(id)
);

INSERT INTO suits (name, description, price_per_day, image) VALUES
('Classic Black Suit', 'Elegant wedding collection.', 2500, 'imges/suit.webp'),
('Modern Business Suit', 'Perfect for business meetings.', 3000, 'imges/suit.webp'),
('Luxury Formal Suit', 'Look professional at every event.', 3500, 'imges/suit.webp');