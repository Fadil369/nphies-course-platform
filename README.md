# NPHIES Course Landing Page & Payment Integration
[Tailored AR/EN Stakeholder Course added — see README_TAILORED.md]


Complete bilingual (Arabic/English) landing page with Stripe and PayPal payment integration for the NPHIES Healthcare Insurance Integration course.

## 🚀 Features

- **Bilingual Support**: Full Arabic and English language support with RTL layout
- **Payment Integration**: Stripe and PayPal payment processing
- **Responsive Design**: Mobile-first responsive design
- **Course Integration**: Direct integration with Moodle LMS
- **Special Pricing**: 6,930 SAR (discounted from 9,360 SAR)
- **Automated Enrollment**: Automatic course enrollment after payment

## 📁 Project Structure

```
nphies-course-complete/
├── index.html                 # Main landing page
├── styles.css                 # CSS styles with RTL support
├── script.js                  # Frontend JavaScript
├── server.js                  # Node.js backend server
├── package.json               # Node.js dependencies
├── .env.example              # Environment variables template
├── README.md                 # This file
├── course_deployment_guide.md # Complete deployment guide
├── nphies_course_structure.md # Course structure documentation
├── nphies_module_content.md   # Detailed module content
├── nphies_interactive_assessments.md # Interactive elements
├── moodle_course_package.md   # Moodle package structure
├── multimedia_specifications.md # Media content specs
└── practical_exercises_cases.md # Practical exercises
```

## 🛠️ Setup Instructions

### 1. Install Dependencies

```bash
cd /Users/fadil369/nphies-course-complete
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
# Edit .env with your actual API keys and configuration
```

### 3. Start the Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

### 4. Access the Landing Page

Open your browser and navigate to:
- Local: `http://localhost:3000`
- Production: `https://your-domain.com`

## 💳 Payment Configuration

### Stripe Setup
1. Use the provided test keys for development
2. Configure webhook endpoint: `https://your-domain.com/webhook`
3. Enable payment methods: Cards, Apple Pay, Google Pay

### PayPal Setup
1. Use the provided live API credentials
2. Configure webhook endpoint: `https://your-domain.com/paypal-webhook`
3. Enable instant payment notifications (IPN)

## 🌐 Cloudflare Deployment

### 1. Upload Files to Cloudflare Pages

```bash
# Build and deploy to Cloudflare Pages
wrangler pages publish . --project-name nphies-course
```

### 2. Configure Custom Domain

Point your domain to Cloudflare Pages:
- CNAME: `nphies.brainsait.com` → `nphies-course.pages.dev`

### 3. Set Environment Variables

In Cloudflare Pages dashboard, add:
- `STRIPE_SECRET_KEY`
- `PAYPAL_CLIENT_SECRET`
- `MOODLE_API_TOKEN`

## 🔗 Moodle Integration

### Course Redirect URL
After successful payment, users are redirected to:
```
https://lms.brainsait.com/nphies/courses/integrations
```

### Automatic Enrollment
The system automatically:
1. Creates user account in Moodle
2. Enrolls user in NPHIES course
3. Sends confirmation email
4. Provides course access

## 📱 Mobile Optimization

- Responsive design for all screen sizes
- Touch-friendly payment buttons
- Optimized Arabic font rendering
- Fast loading with CDN integration

## 🔒 Security Features

- HTTPS enforcement
- Payment data encryption
- Webhook signature verification
- CSRF protection
- Input validation and sanitization

## 🌍 Language Support

### Arabic (RTL)
- Right-to-left layout
- Arabic typography (Tajawal font)
- Cultural color schemes
- Localized number formatting

### English (LTR)
- Left-to-right layout
- Standard typography
- International formatting

## 📊 Analytics & Tracking

### Payment Tracking
- Successful payment events
- Failed payment analysis
- Conversion rate monitoring
- Revenue tracking

### User Behavior
- Language preference tracking
- Device and browser analytics
- Course enrollment funnel
- User engagement metrics

## 🚀 Performance Optimization

### Frontend
- Minified CSS and JavaScript
- Optimized images and fonts
- Lazy loading for non-critical content
- CDN integration for static assets

### Backend
- Efficient payment processing
- Database connection pooling
- Caching for static content
- Error handling and logging

## 🔧 Maintenance

### Regular Tasks
- Monitor payment success rates
- Update course pricing
- Review and update content
- Security patches and updates

### Backup Procedures
- Daily database backups
- Configuration file backups
- Payment transaction logs
- User enrollment records

## 📞 Support

### Technical Support
- Email: support@brainsait.com
- Response time: 24 hours
- Languages: Arabic, English

### Payment Issues
- Stripe dashboard monitoring
- PayPal transaction tracking
- Manual enrollment procedures
- Refund processing

## 🔄 Updates and Versioning

### Version 1.0.0 (Current)
- Initial release with full payment integration
- Bilingual support
- Moodle integration
- Mobile optimization

### Planned Updates
- Additional payment methods
- Enhanced analytics
- Advanced course features
- Multi-currency support

## 📈 Success Metrics

### Target KPIs
- Payment conversion rate: >85%
- Course completion rate: >70%
- User satisfaction: >4.5/5
- Technical uptime: >99.9%

### Monitoring Tools
- Google Analytics
- Stripe Dashboard
- PayPal Analytics
- Moodle Reports

---

**Ready for Production Deployment** ✅

This complete package is ready for immediate deployment to your Cloudflare hosting with automatic redirect to the Moodle LMS after successful payment processing.
