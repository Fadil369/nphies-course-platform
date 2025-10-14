-- Cloudflare D1 Database Schema for NPHIES Course Platform
-- Run with: wrangler d1 execute nphies-payments --file=schema.sql

-- Main payments table to track all payment transactions
CREATE TABLE payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    payment_id TEXT UNIQUE NOT NULL,
    student_email TEXT NOT NULL,
    student_name TEXT NOT NULL,
    amount REAL NOT NULL,
    currency TEXT NOT NULL,
    course TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    moodle_user_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Failed enrollments table for manual review and debugging
CREATE TABLE failed_enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    payment_id TEXT NOT NULL,
    error_message TEXT NOT NULL,
    retry_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    resolved_at DATETIME NULL
);

-- Enrollment verification tokens (for secure course access)
CREATE TABLE enrollment_tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token TEXT UNIQUE NOT NULL,
    student_email TEXT NOT NULL,
    course TEXT NOT NULL,
    expires_at DATETIME NOT NULL,
    used_at DATETIME NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Admin audit log for tracking system events
CREATE TABLE audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_type TEXT NOT NULL,
    user_email TEXT,
    details TEXT,
    ip_address TEXT,
    user_agent TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance optimization
CREATE INDEX idx_payment_id ON payments(payment_id);
CREATE INDEX idx_student_email ON payments(student_email);
CREATE INDEX idx_payment_status ON payments(status);
CREATE INDEX idx_payment_created ON payments(created_at);
CREATE INDEX idx_failed_payment_id ON failed_enrollments(payment_id);
CREATE INDEX idx_token ON enrollment_tokens(token);
CREATE INDEX idx_token_email ON enrollment_tokens(student_email);
CREATE INDEX idx_audit_created ON audit_log(created_at);

-- Insert initial data for testing (optional)
-- INSERT INTO payments (payment_id, student_email, student_name, amount, currency, course, payment_method, status)
-- VALUES ('test_payment_001', 'test@example.com', 'Test Student', 6930.00, 'SAR', 'nphies-integration', 'stripe', 'completed');

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_payments_timestamp 
    AFTER UPDATE ON payments
    FOR EACH ROW
    BEGIN
        UPDATE payments SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;