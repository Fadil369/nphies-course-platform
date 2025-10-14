# NPHIES Course Platform - Cloudflare Pages Edition

Modern, serverless course landing page with integrated payment processing and automated enrollment.

## 🚀 Features

### Payment Processing
- ✅ **Stripe Integration** - Secure card payments with SCA support
- ✅ **PayPal Support** - Alternative payment method via PayPal.me
- ✅ **Server-side Validation** - Prevents price manipulation
- ✅ **Webhook Processing** - Automated payment confirmation

### Enrollment Automation
- ✅ **Moodle Integration** - Automatic user creation and course enrollment
- ✅ **Database Tracking** - Cloudflare D1 for payment records
- ✅ **Email Confirmation** - Bilingual confirmation emails with credentials
- ✅ **Secure Verification** - Server-side enrollment verification (no localStorage hack)

### User Experience
- ✅ **Bilingual** - Full Arabic and English support with RTL/LTR
- ✅ **Customer Info Capture** - Name, email, phone before payment
- ✅ **Professional Notifications** - Color-coded modals instead of alerts
- ✅ **Responsive Design** - Mobile-first Bootstrap 5
- ✅ **WCAG 2.1 AA Compliant** - Accessible to all users

### Security
- ✅ **Security Headers** - X-Frame-Options, CSP, HSTS, etc.
- ✅ **CORS Protection** - Restricted to production domains
- ✅ **Webhook Signatures** - Verified Stripe webhooks
- ✅ **Input Validation** - Email, name, course validation
- ✅ **SQL Injection Safe** - Prepared statements in D1

### Performance
- ✅ **Edge Computing** - Cloudflare's global network
- ✅ **Zero Cold Start** - Pages Functions optimized
- ✅ **CDN Delivery** - Static assets cached globally
- ✅ **Efficient Database** - Cloudflare D1 with indexes

## 📁 Project Structure

```
nphies-course-platform/
├── public/                    # Static files (deployed to Cloudflare Pages)
│   ├── index.html            # Landing page
│   ├── script.js             # Payment logic
│   ├── styles.css            # Styling
│   ├── config.js             # Client config
│   └── _headers              # Security headers
│
├── functions/                 # Serverless Functions (Cloudflare Workers)
│   ├── create-payment-intent.js   # Stripe payment creation
│   ├── webhook.js                 # Stripe webhook handler
│   ├── paypal-webhook.js          # PayPal webhook handler
│   ├── verify-enrollment.js       # Enrollment verification
│   └── lib/
│       ├── database.js            # D1 database service
│       ├── moodle.js              # Moodle API integration
│       └── email.js               # MailChannels email service
│
├── schema.sql                 # D1 database schema
├── wrangler.toml             # Cloudflare configuration
├── package.json              # Dependencies
│
└── docs/
    ├── CLOUDFLARE_DEPLOYMENT.md   # Deployment guide
    ├── MIGRATION_GUIDE.md         # Migration from Express
    ├── TESTING_GUIDE.md           # Testing procedures
    └── CLAUDE.md                  # Developer guide
```

## 🛠️ Technology Stack

### Frontend
- **HTML5** - Semantic, accessible markup
- **CSS3** - Modern styling with CSS Grid/Flexbox
- **Vanilla JavaScript (ES6+)** - No framework overhead
- **Bootstrap 5** - Responsive components
- **Stripe Elements** - Secure payment UI

### Backend
- **Cloudflare Pages Functions** - Serverless endpoints
- **Cloudflare D1** - SQL database (SQLite-based)
- **Cloudflare Workers** - Edge computing
- **Stripe API** - Payment processing
- **Moodle Web Services** - LMS integration
- **MailChannels** - Email delivery

## 🚀 Quick Start

### Prerequisites
```bash
# Install Node.js 16+
node --version

# Install Wrangler CLI
npm install -g wrangler

# Login to Cloudflare
wrangler login
```

### Local Development
```bash
# Clone repository
git clone https://github.com/Fadil369/nphies-course-platform.git
cd nphies-course-platform

# Install dependencies
npm install
cd functions && npm install && cd ..

# Create .dev.vars file
cp .env.example .dev.vars
# Edit .dev.vars with your test keys

# Create local database
wrangler d1 create nphies-payments-local --local
wrangler d1 execute nphies-payments-local --file=schema.sql --local

# Start dev server
wrangler pages dev public --local --binding DB=nphies-payments-local

# Open http://localhost:8788
```

### Testing
```bash
# Test payment with Stripe test card
# Card: 4242 4242 4242 4242
# CVV: Any 3 digits
# Expiry: Any future date

# Check database
wrangler d1 execute nphies-payments-local \
  --command="SELECT * FROM payments;" --local
```

See [TESTING_GUIDE.md](TESTING_GUIDE.md) for comprehensive testing procedures.

### Deployment
```bash
# Deploy to production
wrangler pages deploy public --project-name=nphies-course --env=production

# Configure secrets
wrangler secret put STRIPE_SECRET_KEY --env=production
wrangler secret put MOODLE_API_TOKEN --env=production
```

See [CLOUDFLARE_DEPLOYMENT.md](CLOUDFLARE_DEPLOYMENT.md) for detailed deployment guide.

## 🔑 Environment Variables

### Required Secrets (set with `wrangler secret put`)
- `STRIPE_SECRET_KEY` - Stripe API secret key
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook signing secret
- `MOODLE_API_TOKEN` - Moodle web services token

### Optional Secrets
- `PAYPAL_CLIENT_SECRET` - PayPal API secret
- `PAYPAL_WEBHOOK_ID` - PayPal webhook ID

### Public Variables (in `wrangler.toml`)
- `MOODLE_URL` - Moodle instance URL
- `NPHIES_COURSE_ID` - Course ID in Moodle
- `NODE_ENV` - Environment (production/staging/development)

## 💳 Payment Flow

### Stripe Payment
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant PaymentAPI
    participant Stripe
    participant Webhook
    participant Database
    participant Moodle
    participant Email

    User->>Frontend: Click "Pay with Stripe"
    Frontend->>Frontend: Show customer info form
    User->>Frontend: Enter name, email
    Frontend->>Frontend: Validate inputs
    Frontend->>PaymentAPI: POST /create-payment-intent
    PaymentAPI->>Stripe: Create PaymentIntent
    Stripe->>PaymentAPI: Return client_secret
    PaymentAPI->>Frontend: Return client_secret
    Frontend->>Frontend: Show card form
    User->>Frontend: Enter card details
    Frontend->>Stripe: Confirm payment
    Stripe->>Webhook: POST /webhook (payment_intent.succeeded)
    Webhook->>Database: Save payment record
    Webhook->>Moodle: Create user & enroll
    Moodle->>Webhook: Return user_id
    Webhook->>Database: Update payment status
    Webhook->>Email: Send confirmation
    Email->>User: Confirmation email with credentials
```

## 📧 Email Templates

Confirmation emails include:
- Bilingual content (Arabic + English)
- Payment details (ID, amount, currency)
- Course access link
- Login credentials (for new users)
- Support contact information

Example:
```
Subject: NPHIES Course Enrollment Confirmation - تأكيد التسجيل في دورة NPHIES

[Professional HTML email with gradients, payment details, and credentials]
```

## 🗄️ Database Schema

### Payments Table
```sql
CREATE TABLE payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    payment_id TEXT UNIQUE NOT NULL,
    student_email TEXT NOT NULL,
    student_name TEXT NOT NULL,
    amount REAL NOT NULL,
    currency TEXT NOT NULL,
    course TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    moodle_user_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Failed Enrollments Table
```sql
CREATE TABLE failed_enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    payment_id TEXT NOT NULL,
    error_message TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 🔒 Security Features

### Headers
- **X-Frame-Options**: DENY
- **X-Content-Type-Options**: nosniff
- **Strict-Transport-Security**: 1 year
- **Referrer-Policy**: strict-origin-when-cross-origin

### Input Validation
- Email format validation
- Required field checks
- Course ID whitelist
- Server-side pricing

### Webhook Security
- Stripe signature verification
- Raw body parsing
- Timestamp validation

## 🌍 Internationalization

### Languages
- **Arabic (ar)** - Primary language with RTL support
- **English (en)** - Secondary language

### Features
- Language toggle button
- Automatic RTL/LTR layout
- Bilingual emails
- Localized currency (SAR)
- Cultural date formatting

## 📊 Monitoring

### Cloudflare Analytics
- Request count
- Error rate
- Response time
- Geographic distribution

### Database Queries
```bash
# Recent payments
wrangler d1 execute nphies-payments-production \
  --command="SELECT * FROM payments ORDER BY created_at DESC LIMIT 10;"

# Failed enrollments
wrangler d1 execute nphies-payments-production \
  --command="SELECT * FROM failed_enrollments;"

# Payment statistics
wrangler d1 execute nphies-payments-production \
  --command="SELECT payment_method, COUNT(*), SUM(amount) FROM payments WHERE status='completed' GROUP BY payment_method;"
```

### Logs
```bash
# Tail logs
wrangler pages deployment tail --project-name=nphies-course --env=production

# Filter errors
wrangler pages deployment tail --project-name=nphies-course --env=production | grep "ERROR"
```

## 🤝 Contributing

1. Fork repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

### Coding Standards
- ES6+ JavaScript
- Async/await for promises
- Descriptive variable names
- Comments for complex logic
- Error handling with try-catch

## 📚 Documentation

- [CLOUDFLARE_DEPLOYMENT.md](CLOUDFLARE_DEPLOYMENT.md) - Complete deployment guide
- [MIGRATION_GUIDE.md](MIGRATION_GUIDE.md) - Express to Cloudflare migration
- [TESTING_GUIDE.md](TESTING_GUIDE.md) - Testing procedures
- [CLAUDE.md](CLAUDE.md) - Developer guide

## 🐛 Known Issues

- PayPal integration requires manual verification (webhook not fully implemented)
- Rate limiting not yet implemented with KV
- CSP still includes 'unsafe-inline' (nonce implementation pending)

See [GitHub Issues](https://github.com/Fadil369/nphies-course-platform/issues) for tracking.

## 📝 License

MIT License - see [LICENSE](LICENSE) file

## 👥 Team

- **BrainSAIT** - Course content and LMS
- **Fadil369** - Platform development

## 📧 Support

- **Email**: support@brainsait.com
- **Course URL**: https://nphies.brainsait.com
- **LMS**: https://lms.brainsait.com

## 🎉 Acknowledgments

- Cloudflare for excellent Pages and Workers platform
- Stripe for robust payment API
- Moodle community for comprehensive LMS
- Bootstrap team for responsive framework

---

**Version**: 2.0.0 (Cloudflare Pages Edition)
**Last Updated**: 2025-10-14
**Status**: Production Ready ✅
