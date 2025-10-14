/**
 * Email Service for NPHIES Course Platform
 * 
 * This service handles sending bilingual confirmation emails using MailChannels
 * (free email service for Cloudflare Workers/Pages).
 */

/**
 * Send email using MailChannels API
 * @param {Object} emailData - Email content and recipient
 * @returns {Promise<Object>} Send result
 */
export async function sendEmail(emailData) {
    const { to, subject, html, replyTo = 'support@brainsait.com' } = emailData;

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
                    }
                ],
                from: {
                    email: 'noreply@brainsait.com',
                    name: 'BrainSAIT NPHIES Course'
                },
                reply_to: {
                    email: replyTo,
                    name: 'BrainSAIT Support'
                },
                subject,
                content: [
                    {
                        type: 'text/html',
                        value: html
                    }
                ]
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`MailChannels API error: ${response.status} ${errorText}`);
        }

        console.log('✅ Email sent successfully to:', to);
        return { success: true };
    } catch (error) {
        console.error('❌ Error sending email:', error);
        throw error;
    }
}

/**
 * Generate bilingual confirmation email HTML
 * @param {Object} data - Enrollment data
 * @param {Object} credentials - Optional new user credentials
 * @returns {string} HTML email content
 */
export function generateConfirmationEmail(data, credentials = null) {
    const courseUrl = 'https://lms.brainsait.com/nphies/courses/integrations';
    const supportEmail = 'support@brainsait.com';

    // Format amount with proper currency
    const amountFormatted = typeof data.amount === 'number' 
        ? data.amount.toFixed(2) 
        : data.amount;

    const credentialsSection = credentials ? `
        <div style="background: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; border-radius: 4px; margin: 20px 0;">
            <h4 style="margin: 0 0 10px 0; color: #856404;">🔐 Your Login Credentials</h4>
            <p style="margin: 5px 0;"><strong>Username:</strong> ${credentials.username}</p>
            <p style="margin: 5px 0;"><strong>Password:</strong> ${credentials.password}</p>
            <p style="margin: 10px 0 0 0; font-size: 13px; color: #856404;">
                ⚠️ Please save these credentials securely. You can change your password after logging in.
            </p>
        </div>
    ` : `
        <p>Use your existing Moodle credentials to access the course.</p>
    `;

    const credentialsSectionAr = credentials ? `
        <div style="background: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; border-radius: 4px; margin: 20px 0; direction: rtl;">
            <h4 style="margin: 0 0 10px 0; color: #856404;">🔐 بيانات تسجيل الدخول</h4>
            <p style="margin: 5px 0;"><strong>اسم المستخدم:</strong> ${credentials.username}</p>
            <p style="margin: 5px 0;"><strong>كلمة المرور:</strong> ${credentials.password}</p>
            <p style="margin: 10px 0 0 0; font-size: 13px; color: #856404;">
                ⚠️ يرجى حفظ بيانات الاعتماد هذه بشكل آمن. يمكنك تغيير كلمة المرور بعد تسجيل الدخول.
            </p>
        </div>
    ` : `
        <p>استخدم بيانات Moodle الحالية للوصول إلى الدورة.</p>
    `;

    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>NPHIES Course Enrollment Confirmation</title>
</head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center;">
        <h1 style="margin: 0; font-size: 28px;">🎓 NPHIES Course</h1>
        <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Welcome to Your Learning Journey</p>
    </div>

    <!-- English Content -->
    <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none;">
        <h2 style="color: #667eea; margin-top: 0;">✅ Enrollment Confirmed!</h2>
        
        <p>Dear <strong>${data.student_name}</strong>,</p>
        
        <p>Thank you for enrolling in the <strong>NPHIES Healthcare Insurance Integration Course</strong>. Your payment has been successfully processed and you now have full access to the course materials.</p>
        
        ${credentialsSection}

        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #495057;">📚 Course Access</h3>
            <p style="margin: 10px 0;">
                <strong>Course URL:</strong><br>
                <a href="${courseUrl}" style="color: #667eea; text-decoration: none; font-weight: 500;">${courseUrl}</a>
            </p>
            <a href="${courseUrl}" style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 10px; font-weight: 500;">
                Access Course Now →
            </a>
        </div>

        <div style="background: #e7f3ff; padding: 15px; border-left: 4px solid #2196F3; border-radius: 4px; margin: 20px 0;">
            <h4 style="margin: 0 0 10px 0; color: #1976D2;">💳 Payment Details</h4>
            <table style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="padding: 5px 0;"><strong>Payment ID:</strong></td>
                    <td style="padding: 5px 0;">${data.payment_id}</td>
                </tr>
                <tr>
                    <td style="padding: 5px 0;"><strong>Amount Paid:</strong></td>
                    <td style="padding: 5px 0;">${amountFormatted} ${data.currency.toUpperCase()}</td>
                </tr>
                <tr>
                    <td style="padding: 5px 0;"><strong>Course:</strong></td>
                    <td style="padding: 5px 0;">${data.course_name || 'NPHIES Integration Course'}</td>
                </tr>
            </table>
        </div>

        <p style="color: #666; font-size: 14px; margin-top: 30px;">
            Need help? Contact our support team at 
            <a href="mailto:${supportEmail}" style="color: #667eea;">${supportEmail}</a>
        </p>
    </div>

    <!-- Arabic Content -->
    <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: 2px solid #f0f0f0; direction: rtl; text-align: right;">
        <h2 style="color: #667eea; margin-top: 0;">✅ تم تأكيد التسجيل!</h2>
        
        <p>عزيزي <strong>${data.student_name}</strong>،</p>
        
        <p>شكراً لك على التسجيل في <strong>دورة تكامل التأمين الصحي NPHIES</strong>. تم معالجة دفعتك بنجاح ولديك الآن وصول كامل إلى محتوى الدورة.</p>
        
        ${credentialsSectionAr}

        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #495057;">📚 الوصول للدورة</h3>
            <p style="margin: 10px 0;">
                <strong>رابط الدورة:</strong><br>
                <a href="${courseUrl}" style="color: #667eea; text-decoration: none; font-weight: 500;">${courseUrl}</a>
            </p>
            <a href="${courseUrl}" style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 10px; font-weight: 500;">
                ← الوصول للدورة الآن
            </a>
        </div>

        <div style="background: #e7f3ff; padding: 15px; border-right: 4px solid #2196F3; border-radius: 4px; margin: 20px 0;">
            <h4 style="margin: 0 0 10px 0; color: #1976D2;">💳 تفاصيل الدفع</h4>
            <table style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="padding: 5px 0;">${data.payment_id}</td>
                    <td style="padding: 5px 0;"><strong>:رقم الدفع</strong></td>
                </tr>
                <tr>
                    <td style="padding: 5px 0;">${amountFormatted} ${data.currency.toUpperCase()}</td>
                    <td style="padding: 5px 0;"><strong>:المبلغ المدفوع</strong></td>
                </tr>
                <tr>
                    <td style="padding: 5px 0;">${data.course_name || 'دورة تكامل NPHIES'}</td>
                    <td style="padding: 5px 0;"><strong>:الدورة</strong></td>
                </tr>
            </table>
        </div>

        <p style="color: #666; font-size: 14px; margin-top: 30px;">
            تحتاج مساعدة؟ تواصل مع فريق الدعم على 
            <a href="mailto:${supportEmail}" style="color: #667eea;">${supportEmail}</a>
        </p>
    </div>

    <!-- Footer -->
    <div style="background: #f8f9fa; padding: 20px; border-radius: 0 0 8px 8px; text-align: center; color: #666; font-size: 13px;">
        <p style="margin: 0 0 10px 0;">© ${new Date().getFullYear()} BrainSAIT. All rights reserved.</p>
        <p style="margin: 0;">
            <a href="https://nphies.brainsait.com" style="color: #667eea; text-decoration: none;">Website</a> • 
            <a href="https://lms.brainsait.com" style="color: #667eea; text-decoration: none;">LMS</a> • 
            <a href="mailto:${supportEmail}" style="color: #667eea; text-decoration: none;">Support</a>
        </p>
    </div>

</body>
</html>
    `;
}

/**
 * Send enrollment confirmation email
 * @param {Object} enrollmentData - Payment and enrollment information
 * @param {Object} moodleResult - Moodle enrollment result with credentials
 * @returns {Promise<Object>} Send result
 */
export async function sendConfirmationEmail(enrollmentData, moodleResult = {}) {
    try {
        const html = generateConfirmationEmail(
            enrollmentData,
            moodleResult.credentials
        );

        await sendEmail({
            to: enrollmentData.student_email,
            subject: 'NPHIES Course Enrollment Confirmation - تأكيد التسجيل في دورة NPHIES',
            html
        });

        console.log('✅ Confirmation email sent to:', enrollmentData.student_email);
        return { success: true };
    } catch (error) {
        console.error('❌ Failed to send confirmation email:', error);
        // Don't throw - email failure shouldn't block enrollment
        return { success: false, error: error.message };
    }
}
