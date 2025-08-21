-- Create DB first:
-- CREATE DATABASE inventory_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE inventory_db;

DROP TABLE IF EXISTS sale_items;
DROP TABLE IF EXISTS sales;
DROP TABLE IF EXISTS purchase_items;
DROP TABLE IF EXISTS purchases;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS suppliers;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS login_tokens;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE login_tokens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  token VARCHAR(128) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE suppliers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(150),
  phone VARCHAR(50),
  address VARCHAR(255)
) ENGINE=InnoDB;

CREATE TABLE customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(150),
  phone VARCHAR(50),
  address VARCHAR(255)
) ENGINE=InnoDB;

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  sku VARCHAR(100) NOT NULL UNIQUE,
  price DECIMAL(10,2) DEFAULT 0,
  reorder_level INT DEFAULT 0,
  stock DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE purchases (
  id INT AUTO_INCREMENT PRIMARY KEY,
  supplier_id INT NOT NULL,
  purchase_date DATE NOT NULL,
  total_amount DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
) ENGINE=InnoDB;

CREATE TABLE purchase_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  purchase_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity DECIMAL(12,2) NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  line_total DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (purchase_id) REFERENCES purchases(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id)  REFERENCES products(id)
) ENGINE=InnoDB;

CREATE TABLE sales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  sale_date DATE NOT NULL,
  total_amount DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
) ENGINE=InnoDB;

CREATE TABLE sale_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sale_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity DECIMAL(12,2) NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  line_total DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

-- Dummy admin user
-- For demo, we store plain string "Admin@123". Backend supports plain or bcrypt.
INSERT INTO users (name, email, password_hash)
VALUES ('Admin', 'admin@example.com', 'Admin@123');

-- Suppliers
INSERT INTO suppliers (name,email,phone,address) VALUES
('Alpha Supply','alpha@supply.com','01711111111','Dhaka'),
('Beta Traders','contact@beta.com','01722222222','Chattogram'),
('Gamma Imports','sales@gamma.com','01733333333','Khulna');

-- Customers
INSERT INTO customers (name,email,phone,address) VALUES
('Akib Khan','akib@example.com','01811111111','Uttara'),
('Mitu Akter','mitu@example.com','01822222222','Banani'),
('Siam Rahman','siam@example.com','01833333333','Dhanmondi');

-- Products (start with zero stock)
INSERT INTO products (name, sku, price, reorder_level, stock) VALUES
('USB Keyboard','SKU-KEY-001', 800.00, 5, 0),
('Optical Mouse','SKU-MOU-002', 450.00, 10, 0),
('27" Monitor','SKU-MON-003', 19000.00, 2, 0),
('16GB DDR4 RAM','SKU-RAM-004', 3800.00, 5, 0),
('1TB HDD','SKU-HDD-005', 4200.00, 3, 0);

-- Optional: small seed purchase to get some stock
-- Purchase from supplier 1, date today
INSERT INTO purchases (supplier_id, purchase_date, total_amount) VALUES (1, CURDATE(), 0);
SET @pid = LAST_INSERT_ID();
INSERT INTO purchase_items (purchase_id, product_id, quantity, unit_price, line_total) VALUES
(@pid, 1, 20, 700.00, 14000.00),
(@pid, 2, 30, 350.00, 10500.00),
(@pid, 4, 10, 3200.00, 32000.00);
UPDATE products SET stock = stock + 20 WHERE id=1;
UPDATE products SET stock = stock + 30 WHERE id=2;
UPDATE products SET stock = stock + 10 WHERE id=4;
UPDATE purchases SET total_amount = (SELECT SUM(line_total) FROM purchase_items WHERE purchase_id=@pid) WHERE id=@pid;

-- Optional: one sample sale to reduce stock
INSERT INTO sales (customer_id, sale_date, total_amount) VALUES (1, CURDATE(), 0);
SET @sid = LAST_INSERT_ID();
INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, line_total) VALUES
(@sid, 1, 2, 800.00, 1600.00),
(@sid, 2, 3, 450.00, 1350.00);
UPDATE products SET stock = stock - 2 WHERE id=1;
UPDATE products SET stock = stock - 3 WHERE id=2;
UPDATE sales SET total_amount = (SELECT SUM(line_total) FROM sale_items WHERE sale_id=@sid) WHERE id=@sid;
