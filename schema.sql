-- Cloudflare D1 Database Schema for NPHIES Course Platform
-- This schema tracks payments, enrollments, and failures

-- Payments table: Stores all payment transactions
CREATE TABLE IF NOT EXISTS payments (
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
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Failed enrollments table: Tracks enrollment failures for manual review
CREATE TABLE IF NOT EXISTS failed_enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    payment_id TEXT NOT NULL,
    error_message TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (payment_id) REFERENCES payments(payment_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_payment_id ON payments(payment_id);
CREATE INDEX IF NOT EXISTS idx_email ON payments(student_email);
CREATE INDEX IF NOT EXISTS idx_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_created_at ON payments(created_at);
CREATE INDEX IF NOT EXISTS idx_failed_payment_id ON failed_enrollments(payment_id);

-- Comments for documentation
-- status values: 'pending', 'completed', 'failed'
-- payment_method values: 'stripe', 'paypal'
-- course values: 'nphies-integration', 'nphies-stakeholder'
