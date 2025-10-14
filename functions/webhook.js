/**
 * Cloudflare Pages Function: Stripe Webhook Handler
 * 
 * This endpoint handles Stripe webhook events, specifically payment confirmations.
 * It verifies webhook signatures and processes successful payments by:
 * 1. Saving payment to database
 * 2. Enrolling user in Moodle
 * 3. Sending confirmation email
 */

import Stripe from 'stripe';
import { DatabaseService } from './lib/database.js';
import { MoodleAPI } from './lib/moodle.js';
import { sendConfirmationEmail } from './lib/email.js';

export async function onRequestPost(context) {
    const { request, env } = context;

    try {
        // Initialize Stripe
        const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
            apiVersion: '2023-10-16',
        });

        // Get raw body and signature
        const body = await request.text();
        const sig = request.headers.get('stripe-signature');

        if (!sig) {
            console.error('⚠️  Missing Stripe signature');
            return new Response('Missing signature', { status: 400 });
        }

        // Verify webhook signature
        let event;
        try {
            event = stripe.webhooks.constructEvent(
                body,
                sig,
                env.STRIPE_WEBHOOK_SECRET
            );
        } catch (err) {
            console.error('⚠️  Webhook signature verification failed:', err.message);
            return new Response(`Webhook Error: ${err.message}`, { status: 400 });
        }

        console.log('📬 Webhook event received:', event.type);

        // Handle the event
        switch (event.type) {
            case 'payment_intent.succeeded':
                await handlePaymentSuccess(event.data.object, env);
                break;

            case 'payment_intent.payment_failed':
                await handlePaymentFailed(event.data.object, env);
                break;

            default:
                console.log(`ℹ️  Unhandled event type: ${event.type}`);
        }

        return new Response(JSON.stringify({ received: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('❌ Error processing webhook:', error);
        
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
 * Handle successful payment
 */
async function handlePaymentSuccess(paymentIntent, env) {
    console.log('✅ Payment succeeded:', paymentIntent.id);

    // Extract enrollment data from payment intent
    const enrollmentData = {
        payment_id: paymentIntent.id,
        amount: paymentIntent.amount / 100, // Convert from fils to SAR
        currency: paymentIntent.currency.toUpperCase(),
        student_email: paymentIntent.metadata.student_email || paymentIntent.receipt_email,
        student_name: paymentIntent.metadata.student_name || 'NPHIES Student',
        course: paymentIntent.metadata.course || 'nphies-integration',
        course_name: paymentIntent.metadata.course_name || 'NPHIES Integration Course',
        payment_method: 'stripe',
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
            payment_method: 'stripe',
            status: 'pending'
        });

        console.log('💾 Payment saved to database');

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

            console.log('✅ User enrolled successfully:', enrollmentData.student_email);
        } else {
            // Log failed enrollment
            await db.logFailedEnrollment(
                enrollmentData.payment_id,
                moodleResult.error || 'Moodle enrollment failed'
            );

            console.error('❌ Moodle enrollment failed:', moodleResult.error);
        }

    } catch (error) {
        console.error('❌ Error processing enrollment:', error);
        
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
 * Handle failed payment
 */
async function handlePaymentFailed(paymentIntent, env) {
    console.error('❌ Payment failed:', paymentIntent.id);
    
    try {
        const db = new DatabaseService(env.DB);
        
        // Save failed payment for record
        await db.savePayment({
            payment_id: paymentIntent.id,
            student_email: paymentIntent.metadata.student_email || paymentIntent.receipt_email || 'unknown',
            student_name: paymentIntent.metadata.student_name || 'Unknown',
            amount: paymentIntent.amount / 100,
            currency: paymentIntent.currency.toUpperCase(),
            course: paymentIntent.metadata.course || 'nphies-integration',
            payment_method: 'stripe',
            status: 'failed'
        });

        // TODO: Send failure notification email to user
        
    } catch (error) {
        console.error('❌ Error logging failed payment:', error);
    }
}
