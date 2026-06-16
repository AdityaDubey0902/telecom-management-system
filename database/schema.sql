CREATE DATABASE IF NOT EXISTS telecom_db;
USE telecom_db;

-- Drop tables in reverse order of dependencies to avoid foreign key errors
DROP TABLE IF EXISTS settings;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS support_tickets;
DROP TABLE IF EXISTS data_usage;
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS billing;
DROP TABLE IF EXISTS user_plans;
DROP TABLE IF EXISTS plans;
DROP TABLE IF EXISTS users;

-- 1. users table
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone_number VARCHAR(15) NOT NULL UNIQUE,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. plans table
CREATE TABLE plans (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL, -- 'PREPAID' or 'POSTPAID'
    price DECIMAL(10, 2) NOT NULL,
    validity_days INT NOT NULL,
    data_gb DECIMAL(10, 2) NOT NULL,
    talktime VARCHAR(50) NOT NULL,
    sms INT NOT NULL,
    description TEXT
) ENGINE=InnoDB;

-- 3. user_plans table
CREATE TABLE user_plans (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    plan_id BIGINT NOT NULL,
    activated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME NOT NULL,
    status VARCHAR(20) DEFAULT 'ACTIVE', -- 'ACTIVE', 'EXPIRED', 'INACTIVE'
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (plan_id) REFERENCES plans(id)
) ENGINE=InnoDB;

-- 4. billing table
CREATE TABLE billing (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    bill_amount DECIMAL(10, 2) NOT NULL,
    due_date DATE NOT NULL,
    billing_period_start DATE NOT NULL,
    billing_period_end DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'UNPAID', -- 'PAID', 'UNPAID', 'OVERDUE'
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. payments table
CREATE TABLE payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    bill_id BIGINT,
    amount DECIMAL(10, 2) NOT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payment_method VARCHAR(50) NOT NULL, -- 'CREDIT_CARD', 'DEBIT_CARD', 'UPI'
    status VARCHAR(20) DEFAULT 'SUCCESS', -- 'SUCCESS', 'FAILED'
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (bill_id) REFERENCES billing(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 6. transactions table
CREATE TABLE transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'BILL_PAYMENT', 'PLAN_PURCHASE', 'TOP_UP'
    amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) NOT NULL, -- 'SUCCESS', 'FAILED'
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payment_id BIGINT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 7. data_usage table
CREATE TABLE data_usage (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    usage_date DATE NOT NULL,
    data_used_mb DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. support_tickets table
CREATE TABLE support_tickets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    subject VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'BILLING', 'NETWORK', 'PLAN', 'TECHNICAL', 'OTHER'
    status VARCHAR(20) DEFAULT 'OPEN', -- 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 9. notifications table
CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 10. settings table
CREATE TABLE settings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    email_notifications BOOLEAN DEFAULT TRUE,
    sms_notifications BOOLEAN DEFAULT TRUE,
    two_factor_auth BOOLEAN DEFAULT FALSE,
    auto_renewal BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Seed Plans
INSERT INTO plans (name, type, price, validity_days, data_gb, talktime, sms, description) VALUES
('Standard Prepaid Pack', 'PREPAID', 15.00, 28, 42.00, 'Unlimited', 100, '1.5 GB data per day, unlimited calls, 100 daily SMS. Perfect for daily communication.'),
('Super Data Prepaid Saver', 'PREPAID', 10.00, 30, 12.00, 'Unlimited', 300, '12 GB lump-sum data, unlimited calls, 300 SMS total. High value for data light users.'),
('Annual Value Prepaid Pack', 'PREPAID', 120.00, 365, 24.00, 'Unlimited', 3600, '24 GB total high-speed data, unlimited voice calls, 3600 SMS. Hassle-free annual plan.'),
('Ultimate Data Prepaid Pack', 'PREPAID', 30.00, 28, 84.00, 'Unlimited', 100, '3.0 GB high-speed data per day, unlimited voice, 100 SMS/day. Great for streaming and gaming.'),
('Lite Postpaid Starter', 'POSTPAID', 29.00, 30, 30.00, 'Unlimited', 100, '30 GB high-speed data monthly, unlimited voice calls, 100 monthly SMS. Affordable monthly billing.'),
('Family Premium Postpaid', 'POSTPAID', 49.00, 30, 75.00, 'Unlimited', 1000, '75 GB high-speed data, data rollover, unlimited voice, 1000 SMS. Family share enabled.'),
('Unlimited Pro Postpaid', 'POSTPAID', 79.00, 30, 999.00, 'Unlimited', 5000, 'Truly unlimited high-speed data, priority network support, international calling minutes, 5000 SMS.');
