// Payment Integration and Language Support
class NPHIESCoursePage {
    constructor() {
        this.currentLanguage = 'ar';
        this.coursePrice = 6930; // SAR
        this.stripe = null;
        
        this.initializeStripe();
        this.initializeEventListeners();
    }

    // Initialize Stripe
    initializeStripe() {
        const config = window.NPHIES_CONFIG || {};
        const stripeKey = config.STRIPE_PUBLISHABLE_KEY;
        
        if (!stripeKey || stripeKey.includes('YOUR_STRIPE_PUBLISHABLE_KEY_HERE')) {
            console.warn('Stripe publishable key not configured');
            return;
        }
        
        this.stripe = Stripe(stripeKey);
    }

    // Initialize Event Listeners
    initializeEventListeners() {
        // Stripe payment button
        const stripeButton = document.getElementById('stripe-button');
        if (stripeButton) {
            stripeButton.addEventListener('click', () => {
                this.processStripePayment();
            });
        }

        // PayPal payment button
        const paypalButton = document.getElementById('paypal-button');
        if (paypalButton) {
            paypalButton.addEventListener('click', () => {
                this.processPayPalPayment();
            });
        }

        // Language toggle
        window.toggleLanguage = () => {
            this.toggleLanguage();
        };
    }

    // Process Stripe Payment
    async processStripePayment() {
        if (!this.stripe) {
            this.showError('Stripe not configured. Please contact support.');
            return;
        }

        const button = document.getElementById('stripe-button');
        const originalText = button.innerHTML;
        
        // Show loading state
        button.innerHTML = '<span class="loading"></span> ' + 
            (this.currentLanguage === 'ar' ? 'جاري المعالجة...' : 'Processing...');
        button.disabled = true;

        try {
            // For now, show a placeholder message
            this.showError('Payment processing not yet implemented. Please contact support.');
        } catch (error) {
            this.showError('Payment failed. Please try again.');
        } finally {
            // Reset button
            button.innerHTML = originalText;
            button.disabled = false;
        }
    }

    // Process PayPal Payment
    processPayPalPayment() {
        const config = window.NPHIES_CONFIG || {};
        const paypalUrl = config.PAYPAL_ME_URL || 'https://paypal.me/brainsait';
        window.open(`${paypalUrl}/${this.coursePrice}SAR`, '_blank');
    }

    // Toggle Language
    toggleLanguage() {
        this.currentLanguage = this.currentLanguage === 'ar' ? 'en' : 'ar';
        
        // Update body class
        document.body.classList.toggle('ltr', this.currentLanguage === 'en');
        
        // Update all elements with data attributes
        document.querySelectorAll('[data-ar][data-en]').forEach(element => {
            const text = element.getAttribute(`data-${this.currentLanguage}`);
            if (text) {
                element.textContent = text;
            }
        });
        
        // Update language toggle button
        const langText = document.getElementById('lang-text');
        if (langText) {
            langText.textContent = this.currentLanguage === 'ar' ? 'English' : 'العربية';
        }
        
        // Update HTML lang and dir attributes
        document.documentElement.lang = this.currentLanguage;
        document.documentElement.dir = this.currentLanguage === 'ar' ? 'rtl' : 'ltr';
    }

    // Show Error Message
    showError(message) {
        alert(message); // Simple alert for now, can be improved with modals
    }

    // Show Success Message
    showSuccess(message) {
        alert(message); // Simple alert for now, can be improved with modals
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new NPHIESCoursePage();
});