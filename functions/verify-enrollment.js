// Cloudflare Pages Function: Verify Enrollment
// Replaces localStorage enrollment hack with server-side verification

import { verifyEnrollment, getPaymentByEmail } from './lib/database.js';

export async function onRequestPost(context) {
    const { request, env } = context;
    
    try {
        const body = await request.json();
        const { email, course } = body;

        // Validate required fields
        if (!email || !course) {
            return new Response(JSON.stringify({
                error: 'Email and course are required'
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

        // Check if user has valid enrollment
        const hasValidEnrollment = await verifyEnrollment(env.DB, email, course);
        
        if (hasValidEnrollment) {
            // Get payment details for verification
            const payments = await getPaymentByEmail(env.DB, email);
            const validPayment = payments.find(p => p.course === course && p.status === 'completed');
            
            if (validPayment) {
                // Generate secure access token
                const token = await generateAccessToken(env, email, course);
                
                return new Response(JSON.stringify({
                    verified: true,
                    access_token: token,
                    course_url: `${env.MOODLE_URL}/course/view.php?id=${env.NPHIES_COURSE_ID}`,
                    payment_id: validPayment.payment_id,
                    enrollment_date: validPayment.created_at
                }), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' }
                });
            }
        }

        // No valid enrollment found
        return new Response(JSON.stringify({
            verified: false,
            message: 'No valid enrollment found for this email and course'
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('❌ Error verifying enrollment:', error);
        return new Response(JSON.stringify({
            error: 'Failed to verify enrollment'
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

/**
 * Generate secure access token for verified enrollments
 * @param {Object} env - Environment variables
 * @param {string} email - Student email
 * @param {string} course - Course identifier
 * @returns {Promise<string>} Access token
 */
async function generateAccessToken(env, email, course) {
    try {
        // Create token data
        const tokenData = {
            email: email,
            course: course,
            timestamp: Date.now(),
            expires: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
        };

        // Simple token generation (in production, use proper JWT or similar)
        const token = btoa(JSON.stringify(tokenData));
        
        // Store token in database for validation
        const stmt = env.DB.prepare(`
            INSERT INTO enrollment_tokens (token, student_email, course, expires_at)
            VALUES (?, ?, ?, ?)
        `);

        await stmt.bind(
            token,
            email,
            course,
            new Date(tokenData.expires).toISOString()
        ).run();

        return token;

    } catch (error) {
        console.error('❌ Error generating access token:', error);
        throw error;
    }
}

// GET endpoint for token validation
export async function onRequestGet(context) {
    const { request, env } = context;
    const url = new URL(request.url);
    const token = url.searchParams.get('token');

    if (!token) {
        return new Response('Missing token parameter', { status: 400 });
    }

    try {
        // Validate token from database
        const stmt = env.DB.prepare(`
            SELECT * FROM enrollment_tokens 
            WHERE token = ? AND expires_at > datetime('now') AND used_at IS NULL
        `);

        const tokenRecord = await stmt.bind(token).first();

        if (!tokenRecord) {
            return new Response('Invalid or expired token', { status: 401 });
        }

        // Mark token as used
        const updateStmt = env.DB.prepare(`
            UPDATE enrollment_tokens 
            SET used_at = datetime('now') 
            WHERE token = ?
        `);

        await updateStmt.bind(token).run();

        // Redirect to course
        const courseUrl = `${env.MOODLE_URL}/course/view.php?id=${env.NPHIES_COURSE_ID}`;
        
        return Response.redirect(courseUrl, 302);

    } catch (error) {
        console.error('❌ Error validating token:', error);
        return new Response('Token validation failed', { status: 500 });
    }
}