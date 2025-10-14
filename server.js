const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Serve the landing page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Create payment intent for Stripe
app.post('/create-payment-intent', async (req, res) => {
    try {
        const { amount, currency, course } = req.body;
        
        const paymentIntent = await stripe.paymentIntents.create({
            amount: amount, // Amount in cents
            currency: currency.toLowerCase(),
            metadata: {
                course: course,
                timestamp: new Date().toISOString()
            },
            automatic_payment_methods: {
                enabled: true,
            },
        });

        res.send({
            client_secret: paymentIntent.client_secret,
        });
    } catch (error) {
        console.error('Error creating payment intent:', error);
        res.status(500).send({
            error: 'Failed to create payment intent'
        });
    }
});

// Webhook to handle successful payments
app.post('/webhook', express.raw({type: 'application/json'}), (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
        console.log(`Webhook signature verification failed.`, err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
        case 'payment_intent.succeeded':
            const paymentIntent = event.data.object;
            console.log('Payment succeeded:', paymentIntent.id);
            
            // Here you would typically:
            // 1. Create user account in Moodle
            // 2. Enroll user in NPHIES course
            // 3. Send confirmation email
            enrollUserInCourse(paymentIntent);
            break;
        
        case 'payment_intent.payment_failed':
            const failedPayment = event.data.object;
            console.log('Payment failed:', failedPayment.id);
            break;
        
        default:
            console.log(`Unhandled event type ${event.type}`);
    }

    res.json({received: true});
});

// PayPal webhook handler
app.post('/paypal-webhook', (req, res) => {
    // Verify PayPal webhook signature
    // Handle PayPal payment completion
    console.log('PayPal webhook received:', req.body);
    
    // Process PayPal payment
    if (req.body.event_type === 'PAYMENT.CAPTURE.COMPLETED') {
        const payment = req.body.resource;
        enrollUserInCourse(payment, 'paypal');
    }
    
    res.status(200).send('OK');
});

// Function to enroll user in course
async function enrollUserInCourse(paymentData, method = 'stripe') {
    try {
        // This would integrate with your Moodle API
        const enrollmentData = {
            payment_id: method === 'stripe' ? paymentData.id : paymentData.id,
            amount: method === 'stripe' ? paymentData.amount / 100 : paymentData.amount.value,
            currency: method === 'stripe' ? paymentData.currency : paymentData.amount.currency_code,
            course: 'nphies-integration',
            timestamp: new Date().toISOString(),
            method: method
        };
        
        console.log('Enrolling user with data:', enrollmentData);
        
        // Call Moodle API to create user and enroll in course
        await createMoodleEnrollment(enrollmentData);
        
        // Send confirmation email
        await sendConfirmationEmail(enrollmentData);
        
    } catch (error) {
        console.error('Error enrolling user:', error);
    }
}

// Moodle API integration
async function createMoodleEnrollment(enrollmentData) {
    const moodleConfig = {
        url: 'https://lms.brainsait.com',
        token: process.env.MOODLE_API_TOKEN,
        courseid: process.env.NPHIES_COURSE_ID || 1
    };
    
    // This would make actual API calls to Moodle
    console.log('Creating Moodle enrollment:', enrollmentData);
    
    // Example Moodle API call structure:
    /*
    const response = await fetch(`${moodleConfig.url}/webservice/rest/server.php`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
            wstoken: moodleConfig.token,
            wsfunction: 'enrol_manual_enrol_users',
            moodlewsrestformat: 'json',
            'enrolments[0][roleid]': 5, // Student role
            'enrolments[0][userid]': userId,
            'enrolments[0][courseid]': moodleConfig.courseid
        })
    });
    */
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
