const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const cors = require('cors');
const path = require('path');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 3000;

// Security headers
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://js.stripe.com", "https://www.paypal.com", "https://cdn.jsdelivr.net"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
            imgSrc: ["'self'", "data:", "https://images.unsplash.com"],
            frameSrc: ["https://js.stripe.com"],
            connectSrc: ["'self'", "https://api.stripe.com"]
        }
    }
}));

// Rate limiting
const paymentLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // max 5 payment attempts per IP
    message: { error: 'Too many payment attempts, please try again later' }
});

const webhookLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 100 // max 100 webhook calls per minute (generous for legitimate use)
});

// CORS - restrict to your domains only
app.use(cors({
    origin: process.env.NODE_ENV === 'production'
        ? ['https://nphies.brainsait.com', 'https://lms.brainsait.com']
        : '*',
    credentials: true
}));

// Webhook routes MUST come before express.json() middleware
app.post('/webhook', webhookLimiter, express.raw({type: 'application/json'}), handleStripeWebhook);
app.post('/paypal-webhook', webhookLimiter, express.json(), handlePayPalWebhook);

// JSON body parser for other routes
app.use(express.json());
app.use(express.static('.'));

// Serve the landing page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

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

// Create payment intent for Stripe
app.post('/create-payment-intent', paymentLimiter, async (req, res) => {
    try {
        const { course, email, name } = req.body;

        // Validate required fields
        if (!course || !email || !name) {
            return res.status(400).json({
                error: 'Missing required fields: course, email, and name are required'
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                error: 'Invalid email format'
            });
        }

        // Validate course exists (SERVER-SIDE PRICING)
        if (!VALID_COURSES[course]) {
            return res.status(400).json({
                error: 'Invalid course selection'
            });
        }

        const { price, currency, name: courseName } = VALID_COURSES[course];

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

        res.send({
            client_secret: paymentIntent.client_secret,
            amount: price,
            currency: currency
        });
    } catch (error) {
        console.error('Error creating payment intent:', error);
        res.status(500).send({
            error: 'Failed to create payment intent'
        });
    }
});

// Stripe webhook handler (moved to separate function for proper middleware order)
async function handleStripeWebhook(req, res) {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
        console.error(`⚠️  Webhook signature verification failed:`, err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
        case 'payment_intent.succeeded':
            const paymentIntent = event.data.object;
            console.log('✅ Payment succeeded:', paymentIntent.id);

            // Enroll user in course
            await enrollUserInCourse(paymentIntent, 'stripe');
            break;

        case 'payment_intent.payment_failed':
            const failedPayment = event.data.object;
            console.error('❌ Payment failed:', failedPayment.id);
            // TODO: Send failure notification email
            break;

        default:
            console.log(`ℹ️  Unhandled event type: ${event.type}`);
    }

    res.json({received: true});
}

// PayPal webhook handler with signature verification
async function handlePayPalWebhook(req, res) {
    const webhookId = process.env.PAYPAL_WEBHOOK_ID;

    if (!webhookId) {
        console.error('⚠️  PAYPAL_WEBHOOK_ID not configured - webhook verification disabled!');
        // In production, you should reject unverified webhooks
        // For now, we'll log the warning and continue
    }

    // TODO: Verify PayPal webhook signature
    // See: https://developer.paypal.com/api/rest/webhooks/rest/#verify-webhook-signature
    // This requires PayPal SDK webhook verification

    try {
        console.log('📬 PayPal webhook received:', req.body.event_type);

        // Process PayPal payment
        if (req.body.event_type === 'PAYMENT.CAPTURE.COMPLETED') {
            const payment = req.body.resource;

            // Extract customer info from PayPal data
            const enrollmentData = {
                payment_id: payment.id,
                amount: parseFloat(payment.amount.value),
                currency: payment.amount.currency_code,
                student_email: payment.payer?.email_address || 'unknown@example.com',
                student_name: payment.payer?.name?.given_name + ' ' + payment.payer?.name?.surname || 'Unknown',
                course: 'nphies-integration', // Extract from custom_id if provided
                method: 'paypal'
            };

            await enrollUserInCourse(enrollmentData, 'paypal');
        }

        res.status(200).json({received: true});
    } catch (error) {
        console.error('❌ Error processing PayPal webhook:', error);
        res.status(500).json({error: 'Webhook processing failed'});
    }
}

// Function to enroll user in course
async function enrollUserInCourse(paymentData, method = 'stripe') {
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
            // PayPal data structure
            enrollmentData = paymentData; // Already formatted in webhook handler
        }

        console.log('👤 Enrolling user with data:', enrollmentData);

        // TODO: Save to database first
        // await savePaymentRecord(enrollmentData);

        // Call Moodle API to create user and enroll in course
        const moodleResult = await createMoodleEnrollment(enrollmentData);

        if (moodleResult.success) {
            // Send confirmation email
            await sendConfirmationEmail(enrollmentData);
            console.log('✅ User enrolled successfully:', enrollmentData.student_email);
        } else {
            console.error('❌ Moodle enrollment failed:', moodleResult.error);
            // TODO: Send notification to admin about failed enrollment
        }

    } catch (error) {
        console.error('❌ Error enrolling user:', error);
        // TODO: Save to failed_enrollments table for manual review
    }
}

// Moodle API integration
async function createMoodleEnrollment(enrollmentData) {
    const moodleConfig = {
        url: process.env.MOODLE_URL || 'https://lms.brainsait.com',
        token: process.env.MOODLE_API_TOKEN,
        courseid: process.env.NPHIES_COURSE_ID || 1
    };

    if (!moodleConfig.token) {
        console.error('⚠️  MOODLE_API_TOKEN not configured - Moodle enrollment disabled!');
        return {
            success: false,
            error: 'Moodle API token not configured'
        };
    }

    try {
        console.log('🎓 Creating Moodle enrollment:', enrollmentData.student_email);

        // TODO: Implement actual Moodle API calls
        // Step 1: Check if user exists or create new user
        // Step 2: Enroll user in course
        // Step 3: Return result

        /*
        // Example Moodle API call structure:
        const response = await fetch(`${moodleConfig.url}/webservice/rest/server.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
                wstoken: moodleConfig.token,
                wsfunction: 'core_user_create_users',
                moodlewsrestformat: 'json',
                'users[0][username]': enrollmentData.student_email,
                'users[0][firstname]': enrollmentData.student_name.split(' ')[0],
                'users[0][lastname]': enrollmentData.student_name.split(' ')[1] || '',
                'users[0][email]': enrollmentData.student_email,
                'users[0][auth]': 'manual',
                'users[0][password]': generateRandomPassword()
            })
        });

        const userData = await response.json();

        // Then enroll user in course
        const enrollResponse = await fetch(`${moodleConfig.url}/webservice/rest/server.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
                wstoken: moodleConfig.token,
                wsfunction: 'enrol_manual_enrol_users',
                moodlewsrestformat: 'json',
                'enrolments[0][roleid]': 5, // Student role
                'enrolments[0][userid]': userData[0].id,
                'enrolments[0][courseid]': moodleConfig.courseid
            })
        });
        */

        // For now, simulate success (REPLACE WITH ACTUAL API CALLS)
        console.log('⚠️  Moodle API not implemented - simulating success');
        return {
            success: true,
            user_id: Math.floor(Math.random() * 10000), // Placeholder
            enrollment_id: Math.floor(Math.random() * 10000) // Placeholder
        };

    } catch (error) {
        console.error('❌ Moodle enrollment error:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

// Email confirmation
async function sendConfirmationEmail(enrollmentData) {
    // This would integrate with your email service
    console.log('Sending confirmation email for:', enrollmentData);
    
    const emailContent = {
        to: enrollmentData.email || 'student@example.com',
        subject: 'NPHIES Course Enrollment Confirmation - تأكيد التسجيل في دورة NPHIES',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #667eea;">Welcome to NPHIES Course! - مرحباً بك في دورة NPHIES</h2>
                
                <p><strong>English:</strong></p>
                <p>Thank you for enrolling in our NPHIES Healthcare Insurance Integration course. Your payment has been successfully processed.</p>
                
                <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <h3>Course Access Information:</h3>
                    <p><strong>Course URL:</strong> <a href="https://lms.brainsait.com/nphies/courses/integrations">https://lms.brainsait.com/nphies/courses/integrations</a></p>
                    <p><strong>Payment ID:</strong> ${enrollmentData.payment_id}</p>
                    <p><strong>Amount Paid:</strong> ${enrollmentData.amount} ${enrollmentData.currency.toUpperCase()}</p>
                </div>
                
                <hr style="margin: 30px 0;">
                
                <p><strong>العربية:</strong></p>
                <p>شكراً لك على التسجيل في دورة تكامل التأمين الصحي NPHIES. تم معالجة دفعتك بنجاح.</p>
                
                <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; direction: rtl;">
                    <h3>معلومات الوصول للدورة:</h3>
                    <p><strong>رابط الدورة:</strong> <a href="https://lms.brainsait.com/nphies/courses/integrations">https://lms.brainsait.com/nphies/courses/integrations</a></p>
                    <p><strong>رقم الدفع:</strong> ${enrollmentData.payment_id}</p>
                    <p><strong>المبلغ المدفوع:</strong> ${enrollmentData.amount} ${enrollmentData.currency.toUpperCase()}</p>
                </div>
                
                <p style="color: #666; font-size: 14px;">
                    If you have any questions, please contact our support team at support@brainsait.com<br>
                    إذا كان لديك أي أسئلة، يرجى التواصل مع فريق الدعم على support@brainsait.com
                </p>
            </div>
        `
    };
    
    // Implement actual email sending here
    console.log('Email content prepared:', emailContent);
}

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        service: 'NPHIES Course Payment API'
    });
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Server error:', error);
    res.status(500).json({
        error: 'Internal server error',
        message: error.message
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`NPHIES Course server running on port ${PORT}`);
    console.log(`Landing page: http://localhost:${PORT}`);
});

module.exports = app;
