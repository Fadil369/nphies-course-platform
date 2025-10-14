// Payment Integration and Language Support
class NPHIESCoursePage {
    constructor() {
        this.currentLanguage = 'ar';
        this.coursePrice = 6930; // SAR
        this.stripe = null;
        this.cardElement = null;
        this.customerInfo = {
            name: '',
            email: '',
            phone: ''
        };
        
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
        // Stripe payment button - show customer info modal first
        document.getElementById('stripe-button').addEventListener('click', () => {
            this.showCustomerInfoModal('stripe');
        });

        // PayPal payment button - show customer info modal first
        document.getElementById('paypal-button').addEventListener('click', () => {
            this.showCustomerInfoModal('paypal');
        });

        // Proceed to payment button in customer info modal
        document.getElementById('proceed-to-payment').addEventListener('click', () => {
            this.validateAndProceed();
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

    // Show Customer Info Modal
    showCustomerInfoModal(paymentMethod) {
        this.selectedPaymentMethod = paymentMethod;
        const modal = new bootstrap.Modal(document.getElementById('customerInfoModal'));
        modal.show();
    }

    // Validate customer info and proceed to payment
    validateAndProceed() {
        const name = document.getElementById('fullName').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();

        // Validate required fields
        if (!name || !email) {
            this.showNotification('error', 
                this.currentLanguage === 'ar' ? 'خطأ' : 'Error',
                this.currentLanguage === 'ar' ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please fill in all required fields'
            );
            return;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            this.showNotification('error',
                this.currentLanguage === 'ar' ? 'خطأ' : 'Error',
                this.currentLanguage === 'ar' ? 'البريد الإلكتروني غير صحيح' : 'Invalid email format'
            );
            return;
        }

        // Store customer info
        this.customerInfo = { name, email, phone };

        // Close customer info modal
        const customerModal = bootstrap.Modal.getInstance(document.getElementById('customerInfoModal'));
        customerModal.hide();

        // Proceed based on payment method
        if (this.selectedPaymentMethod === 'stripe') {
            this.showStripeModal();
        } else if (this.selectedPaymentMethod === 'paypal') {
            this.processPayPalPayment();
        }
    }

    // Show Stripe Payment Modal
    showStripeModal() {
        // Update customer summary in payment modal
        document.getElementById('summary-name').textContent = this.customerInfo.name;
        document.getElementById('summary-email').textContent = this.customerInfo.email;

        const modal = new bootstrap.Modal(document.getElementById('paymentModal'));
        modal.show();
    }

    // Show Notification Modal (replaces alert())
    showNotification(type, title, message) {
        const modal = new bootstrap.Modal(document.getElementById('notificationModal'));
        const header = document.getElementById('notification-header');
        const icon = document.getElementById('notificationIcon');
        const titleEl = document.getElementById('notificationTitle');
        const messageEl = document.getElementById('notificationMessage');

        // Reset classes
        header.className = 'modal-header ' + type;

        // Set icon based on type
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-times-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        icon.className = icons[type] || icons.info;

        // Set content
        titleEl.textContent = title;
        messageEl.textContent = message;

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
            // Create payment intent with customer info
            const response = await fetch('/create-payment-intent', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    course: 'nphies-integration',
                    email: this.customerInfo.email,
                    name: this.customerInfo.name
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to create payment intent');
            }

            const { client_secret } = await response.json();

            // Confirm payment
            const result = await this.stripe.confirmCardPayment(client_secret, {
                payment_method: {
                    card: this.cardElement,
                    billing_details: {
                        name: this.customerInfo.name,
                        email: this.customerInfo.email
                    },
                }
            });

            if (result.error) {
                // Show error notification
                this.showNotification('error',
                    this.currentLanguage === 'ar' ? 'فشل الدفع' : 'Payment Failed',
                    result.error.message
                );
            } else {
                // Payment successful
                this.showNotification('success',
                    this.currentLanguage === 'ar' ? 'نجح الدفع!' : 'Payment Successful!',
                    this.currentLanguage === 'ar' ? 
                        'تم معالجة دفعتك بنجاح. ستتلقى رسالة تأكيد عبر البريد الإلكتروني مع تفاصيل الوصول للدورة.' :
                        'Your payment has been processed successfully. You will receive a confirmation email with course access details.'
                );
                
                // Close payment modal
                const paymentModal = bootstrap.Modal.getInstance(document.getElementById('paymentModal'));
                paymentModal.hide();
                
                // Redirect to course after delay
                setTimeout(() => {
                    this.redirectToCourse();
                }, 3000);
            }
        } catch (error) {
            console.error('Payment error:', error);
            this.showNotification('error',
                this.currentLanguage === 'ar' ? 'خطأ في الدفع' : 'Payment Error',
                this.currentLanguage === 'ar' ? 
                    'حدث خطأ في معالجة الدفع. يرجى المحاولة مرة أخرى.' : 
                    'An error occurred processing your payment. Please try again.'
            );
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
        
        // Show instructions before redirecting
        this.showNotification('info',
            this.currentLanguage === 'ar' ? 'الدفع عبر PayPal' : 'PayPal Payment',
            this.currentLanguage === 'ar' ? 
                `سيتم توجيهك إلى PayPal لإتمام الدفع بمبلغ ${usdAmount} دولار (${this.coursePrice} ريال). يرجى استخدام البريد الإلكتروني: ${this.customerInfo.email} عند الدفع. ستحصل على رابط الدورة عبر البريد الإلكتروني بعد التحقق من الدفع.` :
                `You will be redirected to PayPal to complete payment of $${usdAmount} (${this.coursePrice} SAR). Please use email: ${this.customerInfo.email} when paying. You will receive the course link via email after payment verification.`
        );
        
        // Open PayPal in new tab
        setTimeout(() => {
            window.open(paypalUrl, '_blank');
        }, 3000);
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

    // Redirect to Course (no localStorage - server-side verification only)
    redirectToCourse() {
        // Redirect to Moodle course - user will receive login details via email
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

// Note: PayPal payments are processed via webhook
// Users will receive enrollment confirmation via email after payment verification
