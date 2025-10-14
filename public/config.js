// Configuration for NPHIES Course Landing Page
// This file should be updated with actual API keys before deployment

window.NPHIES_CONFIG = {
    // Stripe Configuration (replace with your actual keys)
    STRIPE_PUBLISHABLE_KEY: 'pk_test_YOUR_STRIPE_PUBLISHABLE_KEY_HERE',

    // PayPal Configuration (replace with your actual client ID)
    // IMPORTANT: Get this from environment variables in production
    PAYPAL_CLIENT_ID: 'AQ1c1oOA3PUAUesaL7C5czjb8y2AuibCFk4RL59mSYvpJEu_2dDXxuvWfR0UYLZI7z7_71F0KBYpdA6X',

    // Course Configuration
    COURSE_PRICE_SAR: 6930,
    COURSE_ORIGINAL_PRICE_SAR: 9360,

    // URLs
    MOODLE_COURSE_URL: 'https://lms.brainsait.com/nphies/courses/integrations',
    PAYPAL_ME_URL: 'https://paypal.me/brainsait',

    // API Endpoints (updated for Cloudflare Pages Functions)
    API_BASE_URL: window.location.origin,
    PAYMENT_INTENT_ENDPOINT: '/functions/create-payment-intent',
    VERIFY_ENROLLMENT_ENDPOINT: '/functions/verify-enrollment',

    // Environment
    ENVIRONMENT: 'development' // Change to 'production' when deploying
};