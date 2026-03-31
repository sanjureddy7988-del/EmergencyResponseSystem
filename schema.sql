-- Emergency Response System Database Schema

CREATE DATABASE IF NOT EXISTS emergency_db;
USE emergency_db;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Emergency Requests Table
CREATE TABLE IF NOT EXISTS emergency_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    type VARCHAR(50) NOT NULL,
    location VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert a default admin user (password is 'admin' hashed using BCrypt)
-- You can use a tool like BCrypt generator to create your own hashed password.
INSERT IGNORE INTO users (name, email, password, role) 
VALUES ('Admin User', 'admin@emergency.com', '$2a$10$wXvw9Xf.zW.vQ6m1oB1PqO3P/G0kX2Y1Jm6N1X3R.a2u3F6.B2u6C', 'ADMIN');
