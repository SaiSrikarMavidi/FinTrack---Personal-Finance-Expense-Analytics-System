-- ============================================
-- Personal Finance Dashboard - Database Schema
-- ============================================

-- Create Database
CREATE DATABASE finance_db;
GO

USE finance_db;
GO

-- Users Table
CREATE TABLE users (
    user_id   INT PRIMARY KEY IDENTITY(1,1),
    name      NVARCHAR(100) NOT NULL,
    email     NVARCHAR(100) UNIQUE NOT NULL,
    created_at DATETIME DEFAULT GETDATE()
);
GO

-- Expenses Table
CREATE TABLE expenses (
    expense_id   INT PRIMARY KEY IDENTITY(1,1),
    user_id      INT NOT NULL,
    category     NVARCHAR(50) NOT NULL,
    amount       DECIMAL(10,2) NOT NULL,
    description  NVARCHAR(255),
    expense_date DATE NOT NULL,
    created_at   DATETIME DEFAULT GETDATE(),
    CONSTRAINT fk_user FOREIGN KEY (user_id) REFERENCES users(user_id)
);
GO

-- ============================================
-- Seed Data (for testing)
-- ============================================

INSERT INTO users (name, email) VALUES ('Demo User', 'demo@example.com');

INSERT INTO expenses (user_id, category, amount, description, expense_date) VALUES
(1, 'Food',      450.00,  'Lunch at restaurant',      '2024-04-01'),
(1, 'Travel',    320.00,  'Cab to office',             '2024-04-02'),
(1, 'Bills',    1200.00,  'Electricity bill',          '2024-04-03'),
(1, 'Food',      180.00,  'Groceries',                 '2024-04-04'),
(1, 'Shopping',  999.00,  'New shirt',                 '2024-04-05'),
(1, 'Food',      250.00,  'Dinner with friends',       '2024-04-06'),
(1, 'Travel',    150.00,  'Metro card recharge',       '2024-04-07'),
(1, 'Bills',     699.00,  'Internet bill',             '2024-04-08'),
(1, 'Health',    500.00,  'Pharmacy',                  '2024-04-09'),
(1, 'Shopping',  1500.00, 'Books',                     '2024-04-10'),
(1, 'Food',      350.00,  'Breakfast & snacks',        '2024-04-11'),
(1, 'Health',    800.00,  'Doctor consultation',       '2024-04-12');
GO
