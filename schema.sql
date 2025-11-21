CREATE TABLE users (
id INT AUTO_INCREMENT PRIMARY KEY,
username VARCHAR(50),
password VARCHAR(255)
);


CREATE TABLE gowns (
id INT AUTO_INCREMENT PRIMARY KEY,
name VARCHAR(100),
category VARCHAR(50),
color VARCHAR(20),
size VARCHAR(10),
price DECIMAL(10,2),
status ENUM('available','rented') DEFAULT 'available',
image VARCHAR(255),
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE customers (
id INT AUTO_INCREMENT PRIMARY KEY,
name VARCHAR(100),
phone VARCHAR(20)
);


CREATE TABLE rentals (
id INT AUTO_INCREMENT PRIMARY KEY,
customer_id INT,
gown_id INT,
start_date DATE,
end_date DATE,
total_price DECIMAL(10,2),
payment_status ENUM('unpaid','paid') DEFAULT 'unpaid',
rental_status ENUM('reserved','picked_up','returned') DEFAULT 'reserved',
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (customer_id) REFERENCES customers(id),
FOREIGN KEY (gown_id) REFERENCES gowns(id)
);