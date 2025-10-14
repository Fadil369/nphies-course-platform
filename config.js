// Configuration for NPHIES Course Landing Page
// This file should be updated with actual API keys before deployment

window.NPHIES_CONFIG = {
    // Stripe Configuration (replace with your actual keys)
    STRIPE_PUBLISHABLE_KEY: 'pk_test_YOUR_STRIPE_PUBLISHABLE_KEY_HERE',
    
    // PayPal Configuration (replace with your actual client ID)
    PAYPAL_CLIENT_ID: 'YOUR_PAYPAL_CLIENT_ID_HERE',
    
    // Course Configuration
    COURSE_PRICE_SAR: 6930,
    COURSE_ORIGINAL_PRICE_SAR: 9360,
    
    // URLs
    MOODLE_COURSE_URL: 'https://lms.brainsait.com/nphies/courses/integrations',
    PAYPAL_ME_URL: 'https://paypal.me/brainsait',
    
    // API Endpoints
    API_BASE_URL: window.location.origin,
    PAYMENT_INTENT_ENDPOINT: '/create-payment-intent',
    
    // Environment
    ENVIRONMENT: 'production'
};
