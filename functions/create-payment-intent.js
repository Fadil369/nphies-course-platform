/**
 * Cloudflare Pages Function: Create Payment Intent
 * 
 * This endpoint creates a Stripe PaymentIntent for course payments.
 * It validates the course selection and uses server-side pricing.
 */

import Stripe from 'stripe';

// Server-side course pricing (NEVER trust client)
const VALID_COURSES = {
    'nphies-integration': {
        price: 693000, // 6930 SAR in fils (smallest unit)
        currency: 'sar',
        name: 'NPHIES Integration Course'
    },
    'nphies-stakeholder': {
        price: 400000, // 4000 SAR in fils
        currency: 'sar',
        name: 'NPHIES Stakeholder Workshop'
    }
};

export async function onRequestPost(context) {
    const { request, env } = context;

    try {
        // Initialize Stripe
        const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
            apiVersion: '2023-10-16',
        });

        // Parse request body
        const body = await request.json();
        const { course, email, name } = body;

        // Validate required fields
        if (!course || !email || !name) {
            return new Response(JSON.stringify({
                error: 'Missing required fields: course, email, and name are required'
            }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return new Response(JSON.stringify({
                error: 'Invalid email format'
            }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // Validate course exists (SERVER-SIDE PRICING)
        if (!VALID_COURSES[course]) {
            return new Response(JSON.stringify({
                error: 'Invalid course selection'
            }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const { price, currency, name: courseName } = VALID_COURSES[course];

        // Create payment intent
        const paymentIntent = await stripe.paymentIntents.create({
            amount: price, // Use server-side price only
            currency: currency,
            receipt_email: email,
            metadata: {
                course: course,
                course_name: courseName,
                student_email: email,
                student_name: name,
                timestamp: new Date().toISOString()
            },
            automatic_payment_methods: {
                enabled: true,
            },
        });

        console.log('✅ Payment intent created:', paymentIntent.id);

        return new Response(JSON.stringify({
            client_secret: paymentIntent.client_secret,
            amount: price,
            currency: currency
        }), {
            status: 200,
            headers: { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': env.NODE_ENV === 'production'
                    ? 'https://nphies.brainsait.com'
                    : '*',
                'Access-Control-Allow-Credentials': 'true'
            }
        });

    } catch (error) {
        console.error('❌ Error creating payment intent:', error);
        
        return new Response(JSON.stringify({
            error: 'Failed to create payment intent',
            message: error.message
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

// Handle OPTIONS request for CORS
export async function onRequestOptions(context) {
    const { env } = context;
    
    return new Response(null, {
        status: 204,
        headers: {
            'Access-Control-Allow-Origin': env.NODE_ENV === 'production'
                ? 'https://nphies.brainsait.com'
                : '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Allow-Credentials': 'true',
            'Access-Control-Max-Age': '86400'
        }
    });
}
