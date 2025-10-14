# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

NPHIES (National Platform for Health Insurance Exchange Services) course landing page with integrated payment processing (Stripe & PayPal) and Moodle LMS enrollment. This is a bilingual (Arabic/English) platform with full RTL support for selling and enrolling students in the NPHIES Healthcare Insurance Integration course.

**Key Technologies**: Node.js, Express, Stripe, PayPal, vanilla JavaScript (ES6), Bootstrap 5, Cloudflare Pages

## Development Commands

### Local Development
```bash
# Install dependencies
npm install

# Start development server (with auto-reload)
npm run dev

# Start production server
npm start
```

The server runs on port 3000 by default. Access at `http://localhost:3000`.

### Deployment
```bash
# Deploy to Cloudflare Pages (manual)
wrangler pages publish . --project-name nphies-course

# Automatic deployment: Push to main branch triggers GitHub Actions workflow
git push origin main
```

## Architecture

### Frontend Structure
- **index.html**: Main bilingual landing page with language toggle
- **styles.css**: Complete styling with RTL/LTR support and Arabic (Tajawal) font
- **script.js**: Payment integration logic (Stripe Elements, PayPal SDK)
- **config.js**: Client-side configuration (API keys placeholders)
- **config.production.js**: Production configuration template

### Backend Architecture (server.js)
**Express server with three main responsibilities:**

1. **Payment Processing**
   - POST `/create-payment-intent` - Creates Stripe PaymentIntent
   - POST `/webhook` - Stripe webhook handler (signature verification required)
   - POST `/paypal-webhook` - PayPal IPN webhook handler

2. **Course Enrollment Pipeline** (enrollUserInCourse function)
   - Processes successful payments from both Stripe and PayPal
   - Calls Moodle API via `createMoodleEnrollment()`
   - Sends bilingual confirmation emails via `sendConfirmationEmail()`
   - Note: Moodle integration is placeholder code - needs actual API implementation

3. **Static Asset Serving**
   - Serves all frontend files from root directory
   - GET `/health` - Health check endpoint

### Payment Flow
1. User selects payment method (Stripe or PayPal)
2. Frontend creates payment intent via `/create-payment-intent`
3. User completes payment
4. Webhook receives confirmation (Stripe: `payment_intent.succeeded` event)
5. Backend enrolls user via `enrollUserInCourse()`
6. User redirected to Moodle course: `https://lms.brainsait.com/nphies/courses/integrations`

### Language System
- Language toggle switches between Arabic (ar) and English (en)
- RTL layout automatically applied for Arabic
- Stripe Elements locale changes based on language
- All UI text, emails, and error messages are bilingual

## Environment Variables

Required in `.env` file (copy from `.env.example`):

**Critical for functionality:**
- `STRIPE_SECRET_KEY` - Stripe API secret key
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook signature verification
- `PAYPAL_CLIENT_SECRET` - PayPal API credentials
- `MOODLE_API_TOKEN` - Moodle web service token for enrollment

**Configuration:**
- `COURSE_PRICE_SAR` - Course price (default: 6930)
- `NPHIES_COURSE_ID` - Moodle course ID
- `PORT` - Server port (default: 3000)

See `.env.example` for complete list.

## Cloudflare Pages Configuration

### wrangler.toml
Defines two environments:
- `production`: Live environment with production variables
- `staging`: Testing environment

Both include course pricing and Moodle URL configuration.

### GitHub Actions Workflow
`.github/workflows/deploy.yml` handles automatic deployment:
- Triggers on push to main branch
- Installs dependencies via `npm ci`
- Deploys to Cloudflare Pages using `cloudflare/pages-action@v1`

**Required GitHub Secrets:**
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

## Important Implementation Notes

### Webhook Security
- Stripe webhooks MUST verify signatures using `stripe.webhooks.constructEvent()`
- PayPal webhooks should verify signatures (currently not implemented - TODO)
- Webhooks receive raw body: use `express.raw({type: 'application/json'})` middleware

### Moodle Integration
The `createMoodleEnrollment()` function contains commented example code for Moodle Web Services API:
- Endpoint: `${MOODLE_URL}/webservice/rest/server.php`
- Function: `enrol_manual_enrol_users`
- Requires student role ID (typically 5) and course ID

**This needs to be implemented with actual API calls before production use.**

### Email Service
`sendConfirmationEmail()` prepares bilingual HTML email content but does not actually send emails. Integrate with nodemailer (already in dependencies) or another email service.

### Price Configuration
Course pricing is SAR 6,930 (discounted from SAR 9,360). Prices are defined in multiple places:
- Frontend: `script.js` (coursePrice: 6930)
- Backend: `wrangler.toml` (COURSE_PRICE_SAR)
- Environment: `.env` (COURSE_PRICE_SAR)

**Keep these synchronized when updating pricing.**

## Documentation Files

**Course Content & Structure:**
- `nphies_course_structure.md` - 12 modules structure
- `nphies_module_content.md` - Detailed module content
- `nphies_interactive_assessments.md` - Quizzes and assessments
- `practical_exercises_cases.md` - Hands-on exercises
- `tailored_course_outline.md` - Customized stakeholder course

**Deployment & Operations:**
- `DEPLOYMENT.md` - Cloudflare Pages deployment guide
- `course_deployment_guide.md` - Complete deployment instructions
- `moodle_course_package.md` - Moodle package structure
- `FINAL_DELIVERABLES.md` - Project deliverables checklist

## Key Patterns & Conventions

### Error Handling
- Frontend: Show user-friendly bilingual error messages
- Backend: Console.error for logging, return 500 with error object
- Payment errors: Gracefully handle and reset UI state

### Code Organization
- Single-page application (SPA) pattern with vanilla JavaScript
- Class-based organization: `NPHIESCoursePage` class manages state
- Event delegation for modal and button interactions
- Async/await for all API calls

### Testing Approach
No automated tests currently exist. Manual testing checklist:
1. Test both payment methods (Stripe cards + PayPal)
2. Verify language toggle switches all text
3. Test RTL layout in Arabic mode
4. Verify webhook signature validation
5. Test mobile responsive design
6. Confirm redirect to Moodle after payment

## Important URLs
- **Production Landing Page**: `https://nphies.brainsait.com`
- **Moodle Course**: `https://lms.brainsait.com/nphies/courses/integrations`
- **GitHub Repository**: `https://github.com/Fadil369/nphies-course-platform`
- **Support Email**: `support@brainsait.com`
