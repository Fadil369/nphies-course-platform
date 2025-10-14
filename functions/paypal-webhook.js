/**
 * Cloudflare Pages Function: PayPal Webhook Handler
 * 
 * This endpoint handles PayPal IPN (Instant Payment Notification) webhooks.
 * Note: Currently handles manual PayPal payments via PayPal.me link.
 * For production, implement full PayPal webhook signature verification.
 */

import { DatabaseService } from './lib/database.js';
import { MoodleAPI } from './lib/moodle.js';
import { sendConfirmationEmail } from './lib/email.js';

export async function onRequestPost(context) {
    const { request, env } = context;

    try {
        const body = await request.json();
        
        console.log('📬 PayPal webhook received:', body.event_type);

        // TODO: Implement PayPal webhook signature verification
        // See: https://developer.paypal.com/api/rest/webhooks/rest/#verify-webhook-signature
        // For now, we log a warning
        if (!env.PAYPAL_WEBHOOK_ID) {
            console.warn('⚠️  PAYPAL_WEBHOOK_ID not configured - webhook verification disabled!');
        }

        // Process PayPal payment
        if (body.event_type === 'PAYMENT.CAPTURE.COMPLETED') {
            await handlePayPalPayment(body.resource, env);
        } else if (body.event_type === 'PAYMENT.CAPTURE.DENIED') {
            await handlePayPalFailed(body.resource, env);
        } else {
            console.log(`ℹ️  Unhandled PayPal event: ${body.event_type}`);
        }

        return new Response(JSON.stringify({ received: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('❌ Error processing PayPal webhook:', error);
        
        return new Response(JSON.stringify({
            error: 'Webhook processing failed',
            message: error.message
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

/**
 * Handle successful PayPal payment
 */
async function handlePayPalPayment(payment, env) {
    console.log('✅ PayPal payment completed:', payment.id);

    // Extract enrollment data from PayPal data
    const enrollmentData = {
        payment_id: payment.id,
        amount: parseFloat(payment.amount.value),
        currency: payment.amount.currency_code,
        student_email: payment.payer?.email_address || 'unknown@example.com',
        student_name: payment.payer?.name 
            ? `${payment.payer.name.given_name || ''} ${payment.payer.name.surname || ''}`.trim()
            : 'Unknown Student',
        course: payment.custom_id || 'nphies-integration', // Extract from custom_id if provided
        course_name: 'NPHIES Integration Course',
        payment_method: 'paypal',
        timestamp: new Date().toISOString()
    };

    try {
        // Initialize services
        const db = new DatabaseService(env.DB);
        const moodle = new MoodleAPI({
            url: env.MOODLE_URL,
            token: env.MOODLE_API_TOKEN,
            courseId: env.NPHIES_COURSE_ID
        });

        // Step 1: Save payment to database
        await db.savePayment({
            payment_id: enrollmentData.payment_id,
            student_email: enrollmentData.student_email,
            student_name: enrollmentData.student_name,
            amount: enrollmentData.amount,
            currency: enrollmentData.currency,
            course: enrollmentData.course,
            payment_method: 'paypal',
            status: 'pending'
        });

        console.log('💾 PayPal payment saved to database');

        // Step 2: Enroll user in Moodle
        const moodleResult = await moodle.enrollUserComplete(enrollmentData);

        if (moodleResult.success) {
            // Update payment status to completed
            await db.updatePaymentStatus(
                enrollmentData.payment_id,
                'completed',
                { user_id: moodleResult.user_id }
            );

            // Step 3: Send confirmation email
            await sendConfirmationEmail(enrollmentData, moodleResult);

            console.log('✅ User enrolled successfully (PayPal):', enrollmentData.student_email);
        } else {
            // Log failed enrollment
            await db.logFailedEnrollment(
                enrollmentData.payment_id,
                moodleResult.error || 'Moodle enrollment failed'
            );

            console.error('❌ Moodle enrollment failed (PayPal):', moodleResult.error);
        }

    } catch (error) {
        console.error('❌ Error processing PayPal enrollment:', error);
        
        // Try to log the failure
        try {
            const db = new DatabaseService(env.DB);
            await db.logFailedEnrollment(enrollmentData.payment_id, error.message);
        } catch (dbError) {
            console.error('❌ Failed to log enrollment error:', dbError);
        }
    }
}

/**
 * Handle failed PayPal payment
 */
async function handlePayPalFailed(payment, env) {
    console.error('❌ PayPal payment failed:', payment.id);
    
    try {
        const db = new DatabaseService(env.DB);
        
        // Save failed payment for record
        await db.savePayment({
            payment_id: payment.id,
            student_email: payment.payer?.email_address || 'unknown@example.com',
            student_name: payment.payer?.name 
                ? `${payment.payer.name.given_name || ''} ${payment.payer.name.surname || ''}`.trim()
                : 'Unknown Student',
            amount: parseFloat(payment.amount.value),
            currency: payment.amount.currency_code,
            course: payment.custom_id || 'nphies-integration',
            payment_method: 'paypal',
            status: 'failed'
        });

    } catch (error) {
        console.error('❌ Error logging failed PayPal payment:', error);
    }
}
