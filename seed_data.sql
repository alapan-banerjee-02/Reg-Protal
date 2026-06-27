-- Seed test data into employee_db

-- Clear existing data
DELETE FROM audit_logs;
DELETE FROM employees;
DELETE FROM users;
DELETE FROM roles;

-- Seed roles
INSERT INTO roles (name, display_name) VALUES 
('admin', 'Admin'),
('hr', 'HR'),
('team_lead', 'Team Lead'),
('user', 'User');

-- Seed users (passwords are bcrypt hashed)
-- admin123
INSERT INTO users (username, email, password, role, created_at, updated_at) VALUES 
('admin', 'admin@company.com', '$2a$10$E/wcXrh/p6l.Xy/N.SsLC.wvM3P0TKr1b5KdEi7i9Jj3Z0Z0s/spe', 'admin', NOW(), NOW()),
('hr_manager', 'hr@company.com', '$2a$10$qETuTJGqG5z/sZZ.VJz6j.0Z5Zm.p0z1N8l8B9C7D8e9F0G1H', 'hr', NOW(), NOW()),
('team_lead_john', 'john.lead@company.com', '$2a$10$i5z.pZq2nA1b3C4D5e6F7g8H9i0J1k2L3m4N5o6P7q8R9s0T1u2V', 'team_lead', NOW(), NOW()),
('emp_alice', 'alice@company.com', '$2a$10$a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8s9T0u1V2w3X4y5Z6', 'user', NOW(), NOW()),
('emp_bob', 'bob@company.com', '$2a$10$Z9y8X7w6V5u4T3s2R1q0P9o8N7m6L5k4J3i2H1g0F9e8D7c6B5a4', 'user', NOW(), NOW());

-- Seed employees
INSERT INTO employees (employee_id, first_name, last_name, email, mobile_number, date_of_birth, gender, department, designation, joining_date, salary, address, team_lead_email, status, created_at, updated_at) VALUES 
('EMP001', 'John', 'Doe', 'john.lead@company.com', '9876543210', '1988-03-10', 'Male', 'IT', 'Team Lead', '2021-03-20', 95000.00, '123 Main Street, Tech City', '', 'Active', NOW(), NOW()),
('EMP002', 'Alice', 'Smith', 'alice@company.com', '9876543211', '1990-05-15', 'Female', 'IT', 'Senior Developer', '2022-01-15', 85000.00, '456 Oak Avenue, Tech City', 'john.lead@company.com', 'Active', NOW(), NOW()),
('EMP003', 'Bob', 'Johnson', 'bob@company.com', '9876543212', '1992-08-22', 'Male', 'IT', 'Junior Developer', '2023-06-01', 55000.00, '789 Pine Road, Tech City', 'john.lead@company.com', 'Active', NOW(), NOW()),
('EMP004', 'Sarah', 'Williams', 'sarah@company.com', '9876543213', '1990-05-15', 'Female', 'HR', 'HR Manager', '2022-01-15', 75000.00, '321 Elm Street, Tech City', '', 'Active', NOW(), NOW());

-- Seed audit logs
INSERT INTO audit_logs (user_id, action, details, created_at) VALUES 
(1, 'LOGIN', 'Admin user login', NOW()),
(1, 'CREATE_EMPLOYEE', 'Created sample employees', NOW());
