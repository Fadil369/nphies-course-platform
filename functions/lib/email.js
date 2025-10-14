// Email service using MailChannels (Cloudflare-compatible)
// Replaces nodemailer for Cloudflare Workers environment

import { getEmailTemplate } from './email-templates.js';

/**
 * Send email using MailChannels API
 * @param {Object} env - Environment variables
 * @param {Object} emailData - Email configuration
 * @returns {Promise<Object>} Send result
 */
export async function sendEmail(env, { to, subject, html, text = null }) {
    try {
        const response = await fetch('https://api.mailchannels.net/tx/v1/send', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                personalizations: [
                    {
                        to: [{ email: to }],
                        dkim_domain: 'brainsait.com',
                        dkim_selector: 'mailchannels'
                    }
                ],
                from: {
                    email: 'noreply@brainsait.com',
                    name: 'BrainSAIT NPHIES Course'
                },
                subject: subject,
                content: [
                    {
                        type: 'text/html',
                        value: html
                    },
                    ...(text ? [{
                        type: 'text/plain',
                        value: text
                    }] : [])
                ]
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`MailChannels API error: ${response.status} - ${errorText}`);
        }

        console.log('✅ Email sent successfully to:', to);
        return { success: true };

    } catch (error) {
        console.error('❌ Error sending email:', error);
        throw error;
    }
}

/**
 * Send confirmation email after successful enrollment
 * @param {Object} env - Environment variables
 * @param {Object} enrollmentData - Enrollment information
 * @param {Object} moodleData - Optional Moodle user data
 * @returns {Promise<Object>} Send result
 */
export async function sendConfirmationEmail(env, enrollmentData, moodleData = null) {
    try {
        // Determine user's preferred language (default to Arabic)
        const language = enrollmentData.language || 'ar';
        
        // Get email template
        const template = getEmailTemplate(language, {
            studentName: enrollmentData.student_name,
            courseName: enrollmentData.course_name || 'NPHIES Integration Course',
            paymentId: enrollmentData.payment_id,
            amount: enrollmentData.amount,
            currency: enrollmentData.currency,
            courseUrl: moodleData?.course_url || `${env.MOODLE_URL}/course/view.php?id=${env.NPHIES_COURSE_ID}`,
            isNewUser: moodleData?.is_new_user || false,
            userPassword: moodleData?.user_password || null,
            moodleUrl: env.MOODLE_URL
        });

        // Send email
        await sendEmail(env, {
            to: enrollmentData.student_email,
            subject: template.subject,
            html: template.html,
            text: template.text
        });

        console.log('📧 Confirmation email sent to:', enrollmentData.student_email);
        return { success: true };

    } catch (error) {
        console.error('❌ Error sending confirmation email:', error);
        
        // Don't throw error - enrollment should still be considered successful
        // Log for admin follow-up
        return { success: false, error: error.message };
    }
}

/**
 * Send admin notification for failed enrollments
 * @param {Object} env - Environment variables
 * @param {Object} errorData - Error information
 * @returns {Promise<Object>} Send result
 */
export async function sendAdminNotification(env, errorData) {
    try {
        const adminEmail = env.ADMIN_EMAIL || 'admin@brainsait.com';
        
        const html = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #dc3545;">NPHIES Course - Enrollment Failure Alert</h2>
                
                <div style="background: #f8d7da; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <h3>Failed Enrollment Details:</h3>
                    <p><strong>Payment ID:</strong> ${errorData.payment_id}</p>
                    <p><strong>Student Email:</strong> ${errorData.student_email}</p>
                    <p><strong>Student Name:</strong> ${errorData.student_name}</p>
                    <p><strong>Amount:</strong> ${errorData.amount} ${errorData.currency}</p>
                    <p><strong>Error:</strong> ${errorData.error}</p>
                    <p><strong>Timestamp:</strong> ${new Date().toISOString()}</p>
                </div>
                
                <p><strong>Action Required:</strong> Please manually enroll this student in the course and send confirmation email.</p>
                
                <p style="color: #666; font-size: 14px;">
                    This is an automated alert from the NPHIES Course payment system.
                </p>
            </div>
        `;

        await sendEmail(env, {
            to: adminEmail,
            subject: `🚨 NPHIES Course - Failed Enrollment: ${errorData.student_email}`,
            html: html
        });

        console.log('🚨 Admin notification sent for failed enrollment:', errorData.payment_id);
        return { success: true };

    } catch (error) {
        console.error('❌ Error sending admin notification:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Send test email to verify email service configuration
 * @param {Object} env - Environment variables
 * @param {string} testEmail - Email address to send test to
 * @returns {Promise<Object>} Send result
 */
export async function sendTestEmail(env, testEmail) {
    try {
        const html = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #667eea;">NPHIES Course - Email Service Test</h2>
                <p>This is a test email to verify that the email service is working correctly.</p>
                <p><strong>Timestamp:</strong> ${new Date().toISOString()}</p>
                <p><strong>Service:</strong> MailChannels via Cloudflare Workers</p>
                <p style="color: #28a745;">✅ If you received this email, the service is working properly!</p>
            </div>
        `;

        await sendEmail(env, {
            to: testEmail,
            subject: 'NPHIES Course - Email Service Test',
            html: html
        });

        return { success: true, message: 'Test email sent successfully' };

    } catch (error) {
        console.error('❌ Test email failed:', error);
        return { success: false, error: error.message };
    }
}