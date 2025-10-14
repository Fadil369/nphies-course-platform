/**
 * Cloudflare Pages Function: Verify Enrollment
 * 
 * This endpoint verifies if a user is enrolled in a course by checking the database.
 * This replaces the insecure localStorage-based enrollment check.
 */

import { DatabaseService } from './lib/database.js';

export async function onRequestPost(context) {
    const { request, env } = context;

    try {
        const body = await request.json();
        const { email, course } = body;

        // Validate required fields
        if (!email || !course) {
            return new Response(JSON.stringify({
                error: 'Missing required fields: email and course'
            }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // Initialize database service
        const db = new DatabaseService(env.DB);

        // Check enrollment
        const isEnrolled = await db.verifyEnrollment(email, course);

        if (isEnrolled) {
            // Generate a secure token for this session
            // In production, you might want to use JWT or similar
            const token = crypto.randomUUID();

            return new Response(JSON.stringify({
                enrolled: true,
                token: token,
                course_url: 'https://lms.brainsait.com/nphies/courses/integrations'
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
        }

        return new Response(JSON.stringify({
            enrolled: false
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
        console.error('❌ Error verifying enrollment:', error);
        
        return new Response(JSON.stringify({
            error: 'Failed to verify enrollment',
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
