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
            const response = await fetch('/create-payment-intent', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    amount: this.coursePrice * 100, // Convert to cents
                    currency: 'sar',
                    course: 'nphies-integration'
                }),
            });

            const { client_secret } = await response.json();

            // Confirm payment
            const result = await this.stripe.confirmCardPayment(client_secret, {
                payment_method: {
                    card: this.cardElement,
                    billing_details: {
                        name: 'NPHIES Course Student',
                    },
                }
            });

            if (result.error) {
                this.showError(result.error.message);
            } else {
                this.showSuccess();
                setTimeout(() => {
                    this.redirectToCourse();
                }, 3000);
            }
        } catch (error) {
            this.showError(this.currentLanguage === 'ar' ? 
                'حدث خطأ في معالجة الدفع' : 'Payment processing error');
        } finally {
            submitButton.innerHTML = originalText;
            submitButton.disabled = false;
        }
    }

    // Initialize PayPal
    initializePayPal() {
        // PayPal SDK will be loaded dynamically when needed
        if (!window.paypal) {
            const config = window.NPHIES_CONFIG || {};
            const paypalClientId = config.PAYPAL_CLIENT_ID;

            if (!paypalClientId) {
                console.error('PayPal client ID not found in configuration');
                return;
            }

            const script = document.createElement('script');
            script.src = `https://www.paypal.com/sdk/js?client-id=${paypalClientId}&currency=USD`;
            script.onload = () => {
                console.log('PayPal SDK loaded');
            };
            document.head.appendChild(script);
        }
    }

    // Process PayPal Payment
    processPayPalPayment() {
        // Convert SAR to USD (approximate rate)
        const usdAmount = (this.coursePrice / 3.75).toFixed(2);
        
        // Redirect to PayPal
        const paypalUrl = `https://paypal.me/brainsait/${usdAmount}USD`;
        
        // Store payment info for verification
        localStorage.setItem('nphies_payment_pending', JSON.stringify({
            method: 'paypal',
            amount: this.coursePrice,
            timestamp: Date.now()
        }));
        
        window.open(paypalUrl, '_blank');
        
        // Show payment verification message
        this.showPayPalInstructions();
    }

    // Show PayPal Instructions
    showPayPalInstructions() {
        const message = this.currentLanguage === 'ar' ? 
            'سيتم توجيهك إلى PayPal لإتمام الدفع. بعد الدفع، ستحصل على رابط الدورة عبر البريد الإلكتروني.' :
            'You will be redirected to PayPal to complete payment. After payment, you will receive the course link via email.';
            
        alert(message);
    }

    // Toggle Language
    toggleLanguage() {
        this.currentLanguage = this.currentLanguage === 'ar' ? 'en' : 'ar';
        
        // Update HTML attributes
        document.documentElement.lang = this.currentLanguage;
        document.documentElement.dir = this.currentLanguage === 'ar' ? 'rtl' : 'ltr';
        
        // Update body class for CSS
        document.body.classList.toggle('ltr', this.currentLanguage === 'en');
        
        // Update all translatable elements
        const elements = document.querySelectorAll('[data-ar][data-en]');
        elements.forEach(element => {
            const text = this.currentLanguage === 'ar' ? 
                element.getAttribute('data-ar') : 
                element.getAttribute('data-en');
            element.textContent = text;
        });
        
        // Update language toggle button
        document.getElementById('lang-text').textContent = 
            this.currentLanguage === 'ar' ? 'English' : 'العربية';
    }

    // Show Success Message
    showSuccess() {
        const modal = bootstrap.Modal.getInstance(document.getElementById('paymentModal'));
        modal.hide();
        
        const successHtml = `
            <div class="alert alert-success text-center" style="position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 9999; min-width: 300px;">
                <svg class="success-checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                    <circle class="success-checkmark__circle" cx="26" cy="26" r="25" fill="none"/>
                    <path class="success-checkmark__check" fill="none" d="m14.1 27.2l7.1 7.2 16.7-16.8"/>
                </svg>
                <h4>${this.currentLanguage === 'ar' ? 'تم الدفع بنجاح!' : 'Payment Successful!'}</h4>
                <p>${this.currentLanguage === 'ar' ? 
                    'سيتم توجيهك إلى الدورة خلال ثوانٍ...' : 
                    'Redirecting to course in a few seconds...'}</p>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', successHtml);
    }

    // Show Error Message
    showError(message) {
        const errorDiv = document.getElementById('card-errors');
        errorDiv.textContent = message;
        
        setTimeout(() => {
            errorDiv.textContent = '';
        }, 5000);
    }

    // Redirect to Course
    redirectToCourse() {
        // Store enrollment info
        localStorage.setItem('nphies_enrollment', JSON.stringify({
            enrolled: true,
            timestamp: Date.now(),
            paymentMethod: 'stripe'
        }));
        
        // Redirect to Moodle course
        window.location.href = 'https://lms.brainsait.com/nphies/courses/integrations';
    }
}

// Initialize the page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new NPHIESCoursePage();
});

// Utility Functions
function formatPrice(amount, currency = 'SAR') {
    return new Intl.NumberFormat('ar-SA', {
        style: 'currency',
        currency: currency === 'SAR' ? 'SAR' : 'USD'
    }).format(amount);
}

// Check for returning PayPal users
window.addEventListener('load', () => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('paypal') === 'success') {
        // Handle PayPal return
        const pendingPayment = localStorage.getItem('nphies_payment_pending');
        if (pendingPayment) {
            localStorage.removeItem('nphies_payment_pending');
            localStorage.setItem('nphies_enrollment', JSON.stringify({
                enrolled: true,
                timestamp: Date.now(),
                paymentMethod: 'paypal'
            }));
            
            alert('Payment confirmed! Redirecting to course...');
            setTimeout(() => {
                window.location.href = 'https://lms.brainsait.com/nphies/courses/integrations';
            }, 2000);
        }
    }
});
