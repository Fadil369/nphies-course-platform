// Payment Integration and Language Support
class NPHIESCoursePage {
    constructor() {
        this.currentLanguage = 'ar';
        this.coursePrice = 6930; // SAR
        this.stripe = null;
        this.cardElement = null;
        
        this.initializeStripe();
        this.initializeEventListeners();
        this.initializePayPal();
    }

    // Initialize Stripe
    initializeStripe() {
        const config = window.NPHIES_CONFIG || {};
        const stripeKey = config.STRIPE_PUBLISHABLE_KEY;
        
        if (!stripeKey) {
            console.error('Stripe publishable key not found in configuration');
            return;
        }
        
        this.stripe = Stripe(stripeKey);
        
        const elements = this.stripe.elements({
            locale: this.currentLanguage === 'ar' ? 'ar' : 'en'
        });
        
        this.cardElement = elements.create('card', {
            style: {
                base: {
                    fontSize: '16px',
                    color: '#424770',
                    '::placeholder': {
                        color: '#aab7c4',
                    },
                },
            },
        });
    }

    // Initialize Event Listeners
    initializeEventListeners() {
        // Stripe payment button
        document.getElementById('stripe-button').addEventListener('click', () => {
            this.showStripeModal();
        });

        // PayPal payment button
        document.getElementById('paypal-button').addEventListener('click', () => {
            this.processPayPalPayment();
        });

        // Language toggle
        window.toggleLanguage = () => {
            this.toggleLanguage();
        };

        // Modal events
        const paymentModal = document.getElementById('paymentModal');
        paymentModal.addEventListener('shown.bs.modal', () => {
            this.cardElement.mount('#card-element');
        });

        paymentModal.addEventListener('hidden.bs.modal', () => {
            this.cardElement.unmount();
        });

        // Submit payment
        document.getElementById('submit-payment').addEventListener('click', () => {
            this.processStripePayment();
        });
    }

    // Show Stripe Payment Modal
    showStripeModal() {
        const modal = new bootstrap.Modal(document.getElementById('paymentModal'));
        modal.show();
    }

    // Process Stripe Payment
    async processStripePayment() {
        const submitButton = document.getElementById('submit-payment');
        const originalText = submitButton.innerHTML;
        
        // Show loading state
        submitButton.innerHTML = '<span class="loading"></span> ' + 
            (this.currentLanguage === 'ar' ? 'جاري المعالجة...' : 'Processing...');
        submitButton.disabled = true;

        try {
            // Create payment intent
            const response = await fetch('/functions/create-payment-intent', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    course: 'nphies-integration',
                    email: 'student@example.com', // This should come from a form
                    name: 'Student Name' // This should come from a form
                }),
            });

            const { client_secret } = await response.json();

            // Confirm payment
            const { error } = await this.stripe.confirmCardPayment(client_secret, {
                payment_method: {
                    card: this.cardElement,
                }
            });

            if (error) {
                this.showError(error.message);
            } else {
                this.showSuccess();
                // Close modal
                bootstrap.Modal.getInstance(document.getElementById('paymentModal')).hide();
            }
        } catch (error) {
            this.showError('Payment failed. Please try again.');
        } finally {
            // Reset button
            submitButton.innerHTML = originalText;
            submitButton.disabled = false;
        }
    }

    // Process PayPal Payment
    processPayPalPayment() {
        const config = window.NPHIES_CONFIG || {};
        const paypalUrl = config.PAYPAL_ME_URL || 'https://paypal.me/brainsait';
        window.open(`${paypalUrl}/${this.coursePrice}SAR`, '_blank');
    }

    // Initialize PayPal (placeholder for future SDK integration)
    initializePayPal() {
        // PayPal SDK integration would go here
        console.log('PayPal integration ready');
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
        langText.textContent = this.currentLanguage === 'ar' ? 'English' : 'العربية';
        
        // Update HTML lang and dir attributes
        document.documentElement.lang = this.currentLanguage;
        document.documentElement.dir = this.currentLanguage === 'ar' ? 'rtl' : 'ltr';
    }

    // Show Success Message
    showSuccess() {
        const message = this.currentLanguage === 'ar' 
            ? 'تم الدفع بنجاح! سيتم إرسال تفاصيل الدورة إلى بريدك الإلكتروني.'
            : 'Payment successful! Course details will be sent to your email.';
        
        this.showNotification('success', message);
    }

    // Show Error Message
    showError(message) {
        const errorMessage = this.currentLanguage === 'ar'
            ? `خطأ في الدفع: ${message}`
            : `Payment error: ${message}`;
        
        this.showNotification('error', errorMessage);
    }

    // Show Notification
    showNotification(type, message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `alert alert-${type === 'success' ? 'success' : 'danger'} position-fixed`;
        notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; max-width: 400px;';
        notification.textContent = message;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Remove after 5 seconds
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new NPHIESCoursePage();
});