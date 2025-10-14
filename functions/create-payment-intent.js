// Cloudflare Pages Function: Create Payment Intent
// Basic implementation for deployment compatibility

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

        // For now, return a placeholder response
        // TODO: Implement actual Stripe integration
        return new Response(JSON.stringify({
            message: 'Payment intent creation not yet implemented',
            course,
            email,
            name
        }), {
            status: 501,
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