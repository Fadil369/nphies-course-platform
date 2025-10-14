// Cloudflare Pages Function: PayPal Webhook Handler
// Migrated from Express.js server.js lines 167-206

import { savePayment, updatePaymentStatus, logFailedEnrollment } from './lib/database.js';
import { MoodleAPI } from './lib/moodle.js';
import { sendConfirmationEmail } from './lib/email.js';

export async function onRequestPost(context) {
    const { request, env } = context;
    
    try {
        const body = await request.json();
        
        // TODO: Implement PayPal webhook signature verification
        // See: https://developer.paypal.com/api/rest/webhooks/rest/#verify-webhook-signature
        const webhookId = env.PAYPAL_WEBHOOK_ID;
        
        if (!webhookId) {
            console.error('⚠️  PAYPAL_WEBHOOK_ID not configured - webhook verification disabled!');
            // In production, you should reject unverified webhooks
        }

        console.log('📬 PayPal webhook received:', body.event_type);

        // Process PayPal payment
        if (body.event_type === 'PAYMENT.CAPTURE.COMPLETED') {
            const payment = body.resource;

            // Extract customer info from PayPal data
            const enrollmentData = {
                payment_id: payment.id,
                amount: parseFloat(payment.amount.value),
                currency: payment.amount.currency_code,
                student_email: payment.payer?.email_address || 'unknown@example.com',
                student_name: `${payment.payer?.name?.given_name || 'Unknown'} ${payment.payer?.name?.surname || ''}`.trim(),
                course: payment.custom_id || 'nphies-integration', // Extract from custom_id if provided
                course_name: 'NPHIES Integration Course',
                timestamp: new Date().toISOString(),
                method: 'paypal'
            };

            await enrollUserInCourse(enrollmentData, env);
        }

        return new Response(JSON.stringify({ received: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('❌ Error processing PayPal webhook:', error);
        return new Response(JSON.stringify({ error: 'Webhook processing failed' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

// Function to enroll user in course (PayPal version)
async function enrollUserInCourse(enrollmentData, env) {
    try {
        console.log('👤 Enrolling PayPal user with data:', enrollmentData);

        // Save to database first
        await savePayment(env.DB, enrollmentData);

        // Call Moodle API to create user and enroll in course
        const moodle = new MoodleAPI({
            url: env.MOODLE_URL,
            token: env.MOODLE_API_TOKEN,
            courseId: env.NPHIES_COURSE_ID || 1
        });

        const moodleResult = await moodle.enrollUserComplete(enrollmentData);

        if (moodleResult.success) {
            // Update payment record with Moodle data
            await updatePaymentStatus(env.DB, enrollmentData.payment_id, 'completed', {
                moodle_user_id: moodleResult.user_id,
                enrollment_id: moodleResult.enrollment_id
            });

            // Send confirmation email
            await sendConfirmationEmail(env, enrollmentData);
            console.log('✅ PayPal user enrolled successfully:', enrollmentData.student_email);
        } else {
            console.error('❌ Moodle enrollment failed for PayPal payment:', moodleResult.error);
            
            // Update payment status to failed
            await updatePaymentStatus(env.DB, enrollmentData.payment_id, 'moodle_failed');
            
            // Log failed enrollment for manual review
            await logFailedEnrollment(env.DB, enrollmentData.payment_id, moodleResult.error);
        }

    } catch (error) {
        console.error('❌ Error enrolling PayPal user:', error);
        
        // Log failed enrollment for manual review
        await logFailedEnrollment(env.DB, enrollmentData?.payment_id || 'unknown', error.message);
    }
}