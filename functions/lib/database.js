// Database service for Cloudflare D1
// Handles payment logging, enrollment tracking, and audit trails

/**
 * Save payment record to database
 * @param {D1Database} db - Cloudflare D1 database instance
 * @param {Object} paymentData - Payment information
 * @returns {Promise<Object>} Result with success status
 */
export async function savePayment(db, paymentData) {
    try {
        const stmt = db.prepare(`
            INSERT INTO payments (
                payment_id, student_email, student_name, amount, currency, 
                course, payment_method, status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        const result = await stmt.bind(
            paymentData.payment_id,
            paymentData.student_email,
            paymentData.student_name,
            paymentData.amount,
            paymentData.currency,
            paymentData.course,
            paymentData.method,
            'pending',
            new Date().toISOString()
        ).run();

        console.log('💾 Payment saved to database:', paymentData.payment_id);
        return { success: true, id: result.meta.last_row_id };

    } catch (error) {
        console.error('❌ Error saving payment to database:', error);
        throw error;
    }
}

/**
 * Update payment status and add Moodle enrollment data
 * @param {D1Database} db - Cloudflare D1 database instance
 * @param {string} paymentId - Payment ID to update
 * @param {string} status - New status (completed, failed, moodle_failed)
 * @param {Object} moodleData - Optional Moodle user and enrollment IDs
 * @returns {Promise<Object>} Result with success status
 */
export async function updatePaymentStatus(db, paymentId, status, moodleData = {}) {
    try {
        const stmt = db.prepare(`
            UPDATE payments 
            SET status = ?, moodle_user_id = ?
            WHERE payment_id = ?
        `);

        const result = await stmt.bind(
            status,
            moodleData.moodle_user_id || null,
            paymentId
        ).run();

        console.log('📝 Payment status updated:', paymentId, status);
        return { success: true, changes: result.meta.changes };

    } catch (error) {
        console.error('❌ Error updating payment status:', error);
        throw error;
    }
}

/**
 * Get payment record by email address
 * @param {D1Database} db - Cloudflare D1 database instance
 * @param {string} email - Student email address
 * @returns {Promise<Array>} Array of payment records
 */
export async function getPaymentByEmail(db, email) {
    try {
        const stmt = db.prepare(`
            SELECT * FROM payments 
            WHERE student_email = ? 
            ORDER BY created_at DESC
        `);

        const result = await stmt.bind(email).all();
        return result.results || [];

    } catch (error) {
        console.error('❌ Error fetching payments by email:', error);
        throw error;
    }
}

/**
 * Get payment record by payment ID
 * @param {D1Database} db - Cloudflare D1 database instance
 * @param {string} paymentId - Payment ID
 * @returns {Promise<Object|null>} Payment record or null
 */
export async function getPaymentById(db, paymentId) {
    try {
        const stmt = db.prepare(`
            SELECT * FROM payments 
            WHERE payment_id = ?
        `);

        const result = await stmt.bind(paymentId).first();
        return result || null;

    } catch (error) {
        console.error('❌ Error fetching payment by ID:', error);
        throw error;
    }
}

/**
 * Log failed enrollment for manual review
 * @param {D1Database} db - Cloudflare D1 database instance
 * @param {string} paymentId - Payment ID that failed
 * @param {string} errorMessage - Error description
 * @returns {Promise<Object>} Result with success status
 */
export async function logFailedEnrollment(db, paymentId, errorMessage) {
    try {
        const stmt = db.prepare(`
            INSERT INTO failed_enrollments (payment_id, error_message, created_at)
            VALUES (?, ?, ?)
        `);

        const result = await stmt.bind(
            paymentId,
            errorMessage,
            new Date().toISOString()
        ).run();

        console.log('⚠️ Failed enrollment logged:', paymentId, errorMessage);
        return { success: true, id: result.meta.last_row_id };

    } catch (error) {
        console.error('❌ Error logging failed enrollment:', error);
        throw error;
    }
}

/**
 * Check if user has valid enrollment (for verification endpoint)
 * @param {D1Database} db - Cloudflare D1 database instance
 * @param {string} email - Student email address
 * @param {string} course - Course identifier
 * @returns {Promise<boolean>} True if user has completed payment for course
 */
export async function verifyEnrollment(db, email, course) {
    try {
        const stmt = db.prepare(`
            SELECT COUNT(*) as count FROM payments 
            WHERE student_email = ? 
            AND course = ? 
            AND status = 'completed'
        `);

        const result = await stmt.bind(email, course).first();
        return (result?.count || 0) > 0;

    } catch (error) {
        console.error('❌ Error verifying enrollment:', error);
        return false;
    }
}

/**
 * Get enrollment statistics for admin dashboard
 * @param {D1Database} db - Cloudflare D1 database instance
 * @returns {Promise<Object>} Statistics object
 */
export async function getEnrollmentStats(db) {
    try {
        const totalStmt = db.prepare('SELECT COUNT(*) as total FROM payments');
        const completedStmt = db.prepare('SELECT COUNT(*) as completed FROM payments WHERE status = "completed"');
        const failedStmt = db.prepare('SELECT COUNT(*) as failed FROM failed_enrollments');
        const revenueStmt = db.prepare('SELECT SUM(amount) as revenue FROM payments WHERE status = "completed"');

        const [total, completed, failed, revenue] = await Promise.all([
            totalStmt.first(),
            completedStmt.first(),
            failedStmt.first(),
            revenueStmt.first()
        ]);

        return {
            total_payments: total?.total || 0,
            completed_enrollments: completed?.completed || 0,
            failed_enrollments: failed?.failed || 0,
            total_revenue: revenue?.revenue || 0
        };

    } catch (error) {
        console.error('❌ Error fetching enrollment stats:', error);
        throw error;
    }
}