/**
 * Cloudflare D1 Database Service for NPHIES Course Platform
 * 
 * This service provides database operations for payment tracking and enrollment management.
 * It uses Cloudflare D1 SQL database for persistent storage.
 */

export class DatabaseService {
    constructor(db) {
        this.db = db;
    }

    /**
     * Save a new payment record
     * @param {Object} data - Payment data
     * @returns {Promise<Object>} Insert result
     */
    async savePayment(data) {
        try {
            const result = await this.db.prepare(`
                INSERT INTO payments (
                    payment_id, student_email, student_name, amount, currency,
                    course, payment_method, status, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
            `).bind(
                data.payment_id,
                data.student_email,
                data.student_name,
                data.amount,
                data.currency,
                data.course,
                data.payment_method,
                data.status || 'pending'
            ).run();

            console.log('💾 Payment saved to database:', data.payment_id);
            return { success: true, id: result.meta.last_row_id };
        } catch (error) {
            console.error('❌ Error saving payment:', error);
            throw error;
        }
    }

    /**
     * Update payment status after enrollment
     * @param {string} paymentId - Payment identifier
     * @param {string} status - New status (completed, failed, etc.)
     * @param {Object} moodleData - Moodle enrollment data
     * @returns {Promise<Object>} Update result
     */
    async updatePaymentStatus(paymentId, status, moodleData = {}) {
        try {
            const result = await this.db.prepare(`
                UPDATE payments 
                SET status = ?, moodle_user_id = ?
                WHERE payment_id = ?
            `).bind(
                status,
                moodleData.user_id || null,
                paymentId
            ).run();

            console.log('✅ Payment status updated:', paymentId, status);
            return { success: true, changes: result.meta.changes };
        } catch (error) {
            console.error('❌ Error updating payment status:', error);
            throw error;
        }
    }

    /**
     * Get payment records by email
     * @param {string} email - Student email address
     * @returns {Promise<Array>} Payment records
     */
    async getPaymentByEmail(email) {
        try {
            const result = await this.db.prepare(`
                SELECT * FROM payments 
                WHERE student_email = ? 
                ORDER BY created_at DESC
            `).bind(email).all();

            return result.results || [];
        } catch (error) {
            console.error('❌ Error fetching payments:', error);
            throw error;
        }
    }

    /**
     * Get payment by payment ID
     * @param {string} paymentId - Payment identifier
     * @returns {Promise<Object|null>} Payment record
     */
    async getPaymentById(paymentId) {
        try {
            const result = await this.db.prepare(`
                SELECT * FROM payments 
                WHERE payment_id = ?
            `).bind(paymentId).first();

            return result;
        } catch (error) {
            console.error('❌ Error fetching payment:', error);
            throw error;
        }
    }

    /**
     * Log failed enrollment for manual review
     * @param {string} paymentId - Payment identifier
     * @param {string} errorMessage - Error details
     * @returns {Promise<Object>} Insert result
     */
    async logFailedEnrollment(paymentId, errorMessage) {
        try {
            const result = await this.db.prepare(`
                INSERT INTO failed_enrollments (
                    payment_id, error_message, created_at
                ) VALUES (?, ?, datetime('now'))
            `).bind(paymentId, errorMessage).run();

            console.log('⚠️  Failed enrollment logged:', paymentId);
            
            // Also update payment status
            await this.updatePaymentStatus(paymentId, 'failed');

            return { success: true, id: result.meta.last_row_id };
        } catch (error) {
            console.error('❌ Error logging failed enrollment:', error);
            throw error;
        }
    }

    /**
     * Verify if a payment exists and is completed
     * @param {string} email - Student email
     * @param {string} course - Course identifier
     * @returns {Promise<boolean>} True if enrolled
     */
    async verifyEnrollment(email, course) {
        try {
            const result = await this.db.prepare(`
                SELECT COUNT(*) as count FROM payments 
                WHERE student_email = ? 
                AND course = ? 
                AND status = 'completed'
            `).bind(email, course).first();

            return result && result.count > 0;
        } catch (error) {
            console.error('❌ Error verifying enrollment:', error);
            return false;
        }
    }
}
