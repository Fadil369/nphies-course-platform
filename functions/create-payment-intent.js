// Cloudflare Pages Function: Create Payment Intent
// Migrated from Express.js server.js lines 74-129

export async function onRequestPost(context) {
    const { request, env } = context;
    
    try {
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

        // Initialize Stripe with secret key
        const Stripe = (await import('stripe')).default;
        const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
            apiVersion: '2023-10-16'
        });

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

        return new Response(JSON.stringify({
            client_secret: paymentIntent.client_secret,
            amount: price,
            currency: currency
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Error creating payment intent:', error);
        return new Response(JSON.stringify({
            error: 'Failed to create payment intent'
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}