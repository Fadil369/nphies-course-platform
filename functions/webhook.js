// Cloudflare Pages Function: Stripe Webhook Handler
// Migrated from Express.js server.js lines 132-164

import { savePayment, updatePaymentStatus, logFailedEnrollment } from './lib/database.js';
import { MoodleAPI } from './lib/moodle.js';
import { sendConfirmationEmail } from './lib/email.js';

export async function onRequestPost(context) {
    const { request, env } = context;
    
    try {
        // Get raw body and signature
        const body = await request.text();
        const signature = request.headers.get('stripe-signature');

        if (!signature) {
            return new Response('Missing stripe-signature header', { status: 400 });
        }

        // Initialize Stripe
        const Stripe = (await import('stripe')).default;
        const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
            apiVersion: '2023-10-16'
        });

        // Verify webhook signature
        let event;
        try {
            event = stripe.webhooks.constructEvent(body, signature, env.STRIPE_WEBHOOK_SECRET);
        } catch (err) {
            console.error(`⚠️  Webhook signature verification failed:`, err.message);
            return new Response(`Webhook Error: ${err.message}`, { status: 400 });
        }

        // Handle the event
        switch (event.type) {
            case 'payment_intent.succeeded':
                const paymentIntent = event.data.object;
                console.log('✅ Payment succeeded:', paymentIntent.id);

                // Enroll user in course
                await enrollUserInCourse(paymentIntent, 'stripe', env);
                break;

            case 'payment_intent.payment_failed':
                const failedPayment = event.data.object;
                console.error('❌ Payment failed:', failedPayment.id);
                
                // Log failed payment
                await logFailedEnrollment(env.DB, failedPayment.id, 'Payment failed');
                break;

            default:
                console.log(`ℹ️  Unhandled event type: ${event.type}`);
        }

        return new Response(JSON.stringify({ received: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('❌ Webhook processing error:', error);
        return new Response(JSON.stringify({ error: 'Webhook processing failed' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

// Function to enroll user in course
async function enrollUserInCourse(paymentData, method = 'stripe', env) {
    try {
        let enrollmentData;

        if (method === 'stripe') {
            enrollmentData = {
                payment_id: paymentData.id,
                amount: paymentData.amount / 100, // Convert from fils to SAR
                currency: paymentData.currency.toUpperCase(),
                student_email: paymentData.metadata.student_email || paymentData.receipt_email,
                student_name: paymentData.metadata.student_name || 'NPHIES Student',
                course: paymentData.metadata.course || 'nphies-integration',
                course_name: paymentData.metadata.course_name || 'NPHIES Integration Course',
                timestamp: new Date().toISOString(),
                method: method
            };
        } else {
            // PayPal data structure (already formatted in PayPal webhook handler)
            enrollmentData = paymentData;
        }

        console.log('👤 Enrolling user with data:', enrollmentData);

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
            console.log('✅ User enrolled successfully:', enrollmentData.student_email);
        } else {
            console.error('❌ Moodle enrollment failed:', moodleResult.error);
            
            // Update payment status to failed
            await updatePaymentStatus(env.DB, enrollmentData.payment_id, 'moodle_failed');
            
            // Log failed enrollment for manual review
            await logFailedEnrollment(env.DB, enrollmentData.payment_id, moodleResult.error);
        }

    } catch (error) {
        console.error('❌ Error enrolling user:', error);
        
        // Log failed enrollment for manual review
        await logFailedEnrollment(env.DB, enrollmentData?.payment_id || 'unknown', error.message);
    }
}