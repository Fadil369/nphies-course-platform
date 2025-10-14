# Migration Guide: Express.js to Cloudflare Pages Functions

This guide documents the migration from Express.js server to Cloudflare Pages Functions.

## Overview

### What Changed?

**Before (Express.js):**
- Single `server.js` file running on Node.js server
- In-memory rate limiting (doesn't scale)
- No persistent database (TODOs in code)
- Manual deployment required
- Server costs for hosting

**After (Cloudflare Pages Functions):**
- Serverless functions in `/functions` directory
- Cloudflare D1 SQL database for persistence
- MailChannels for email delivery
- Automatic deployments via GitHub Actions
- Zero server costs (on Cloudflare free tier for low traffic)

### Architecture Changes

```
OLD:
server.js (Express)
├── POST /create-payment-intent
├── POST /webhook
├── POST /paypal-webhook
└── GET / (serves index.html)

NEW:
public/ (static files)
├── index.html
├── script.js
├── styles.css
└── config.js

functions/ (serverless endpoints)
├── create-payment-intent.js
├── webhook.js
├── paypal-webhook.js
├── verify-enrollment.js
└── lib/
    ├── database.js (D1 service)
    ├── moodle.js (Moodle API)
    └── email.js (MailChannels)
```

## File-by-File Migration

### 1. Static Files → /public

**Migrated files:**
- `index.html` → `public/index.html`
- `script.js` → `public/script.js`
- `styles.css` → `public/styles.css`
- `config.js` → `public/config.js`

**Changes needed in frontend:**
- Update API endpoint URLs (if needed)
- Remove localStorage enrollment hack
- Add customer info form
- Replace alert() with modals

### 2. Payment Intent Endpoint

**Before:** `server.js` lines 74-129
```javascript
app.post('/create-payment-intent', paymentLimiter, async (req, res) => {
    // Express middleware and error handling
});
```

**After:** `functions/create-payment-intent.js`
```javascript
export async function onRequestPost(context) {
    const { request, env } = context;
    // Cloudflare Pages Function handler
}
```

**Key differences:**
- No Express middleware - use Cloudflare's built-in features
- Access environment variables via `env` object
- CORS headers handled in response
- Rate limiting via Cloudflare (TODO: implement with KV)

### 3. Stripe Webhook

**Before:** `server.js` function `handleStripeWebhook()`
**After:** `functions/webhook.js`

**Key changes:**
- Webhook signature verification same logic
- Database operations now use D1 service
- Moodle enrollment uses new MoodleAPI class
- Email sending uses MailChannels

### 4. PayPal Webhook

**Before:** `server.js` function `handlePayPalWebhook()`
**After:** `functions/paypal-webhook.js`

**No significant changes** - structure similar to Stripe webhook

### 5. Database Service (NEW)

**Location:** `functions/lib/database.js`

**Replaces TODOs in old code:**
- `savePaymentRecord()` → `db.savePayment()`
- `updatePaymentStatus()` → `db.updatePaymentStatus()`
- `logFailedEnrollment()` → `db.logFailedEnrollment()`

**Implementation:**
```javascript
const db = new DatabaseService(env.DB);
await db.savePayment(paymentData);
```

### 6. Moodle Service (NEW)

**Location:** `functions/lib/moodle.js`

**Replaces:** `createMoodleEnrollment()` placeholder in `server.js`

**Implementation:**
```javascript
const moodle = new MoodleAPI({
    url: env.MOODLE_URL,
    token: env.MOODLE_API_TOKEN,
    courseId: env.NPHIES_COURSE_ID
});
const result = await moodle.enrollUserComplete(enrollmentData);
```

**Features:**
- Automatic user creation if doesn't exist
- Password generation for new users
- Course enrollment with proper role
- Complete error handling

### 7. Email Service (NEW)

**Location:** `functions/lib/email.js`

**Replaces:** `sendConfirmationEmail()` placeholder in `server.js`

**Implementation:**
```javascript
await sendConfirmationEmail(enrollmentData, moodleResult);
```

**Features:**
- Bilingual HTML email templates
- MailChannels API integration
- Includes login credentials for new users
- Professional design with proper formatting

### 8. Enrollment Verification (NEW)

**Location:** `functions/verify-enrollment.js`

**Purpose:** Replace insecure localStorage enrollment check

**Implementation:**
```javascript
POST /verify-enrollment
{
  "email": "student@example.com",
  "course": "nphies-integration"
}

Response:
{
  "enrolled": true,
  "token": "uuid-token",
  "course_url": "https://lms.brainsait.com/..."
}
```

## Environment Variables Migration

### Express.js (.env file)

```env
STRIPE_SECRET_KEY=sk_...
STRIPE_WEBHOOK_SECRET=whsec_...
MOODLE_API_TOKEN=...
MOODLE_URL=https://lms.brainsait.com
NPHIES_COURSE_ID=1
PORT=3000
```

### Cloudflare Pages (wrangler secrets)

```bash
# Set with wrangler command:
wrangler secret put STRIPE_SECRET_KEY --env production
wrangler secret put STRIPE_WEBHOOK_SECRET --env production
wrangler secret put MOODLE_API_TOKEN --env production

# Public vars in wrangler.toml:
vars = { 
    MOODLE_URL = "https://lms.brainsait.com",
    NPHIES_COURSE_ID = "1",
    NODE_ENV = "production"
}
```

## Database Schema

**New:** `schema.sql`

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

CREATE TABLE failed_enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    payment_id TEXT NOT NULL,
    error_message TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Security Improvements

### 1. CSP (Content Security Policy)

**Before:** CSP with `'unsafe-inline'` in server.js
**After:** 
- Nonce-based CSP (TODO: implement)
- Security headers in `public/_headers` file

### 2. Rate Limiting

**Before:** In-memory rate limiting (doesn't work across servers)
**After:** TODO: Implement with Cloudflare KV

### 3. CORS

**Before:** Configured in Express
**After:** Configured per-function in response headers

### 4. Database Security

**Before:** No database (all in-memory)
**After:** Cloudflare D1 with prepared statements (SQL injection safe)

## Testing Strategy

### Local Testing

```bash
# Test with wrangler dev server
wrangler pages dev public --binding DB=nphies-payments-staging

# Open http://localhost:8788
# Test payment flow with Stripe test cards
```

### Staging Testing

```bash
# Deploy to staging
wrangler pages deploy public --env=staging

# Test on staging URL
# Use Stripe test mode keys
```

### Production Testing

```bash
# Deploy to production
wrangler pages deploy public --env=production

# Test with real (small amount) payment
# Verify all integrations work
```

## Rollback Plan

If issues occur after migration:

### Option 1: Quick Rollback
1. Keep `server.js` in repository
2. Deploy Express app to separate server
3. Update DNS to point to old server

### Option 2: Fix Forward
1. Monitor Cloudflare Pages logs: `wrangler pages deployment tail`
2. Check D1 database: `wrangler d1 execute`
3. Fix issues in functions code
4. Redeploy: `wrangler pages deploy`

## Common Migration Issues

### Issue 1: "stripe is not defined"

**Cause:** Missing import in function
**Fix:** Add `import Stripe from 'stripe';` to function

### Issue 2: "env.DB is undefined"

**Cause:** Database binding not configured
**Fix:** Update wrangler.toml with correct database_id

### Issue 3: "Webhook signature verification failed"

**Cause:** Webhook secret mismatch
**Fix:** 
1. Get signing secret from Stripe dashboard
2. Update with `wrangler secret put STRIPE_WEBHOOK_SECRET`

### Issue 4: "CORS error in browser"

**Cause:** Missing CORS headers
**Fix:** Check function returns proper Access-Control headers

## Performance Comparison

| Metric | Express.js | Cloudflare Pages |
|--------|-----------|------------------|
| Cold start | ~500ms | ~50-100ms |
| Response time | ~200ms | ~50-150ms |
| Max requests/sec | ~1000 (single server) | ~10,000+ (distributed) |
| Cost (low traffic) | ~$5-10/month | $0 (free tier) |
| Scalability | Manual | Automatic |
| Geographic distribution | Single region | Global edge network |

## Monitoring & Observability

### Express.js
- Console logs
- Manual log aggregation
- No built-in metrics

### Cloudflare Pages
- Real-time logs: `wrangler pages deployment tail`
- Analytics dashboard (requests, errors, latency)
- D1 query metrics
- Automatic error tracking

## Next Steps After Migration

1. ✅ Complete migration to Cloudflare Pages Functions
2. ⬜ Implement nonce-based CSP
3. ⬜ Add rate limiting with Cloudflare KV
4. ⬜ Create admin dashboard for database queries
5. ⬜ Set up automated backups for D1 database
6. ⬜ Implement comprehensive monitoring
7. ⬜ Add end-to-end tests
8. ⬜ Document API for future developers

## Resources

- [Cloudflare Pages Functions Docs](https://developers.cloudflare.com/pages/functions/)
- [Cloudflare D1 Database Docs](https://developers.cloudflare.com/d1/)
- [Stripe Webhooks Guide](https://stripe.com/docs/webhooks)
- [Moodle Web Services API](https://docs.moodle.org/dev/Web_services)

## Support

For migration questions or issues:
- Email: support@brainsait.com
- Review: CLOUDFLARE_DEPLOYMENT.md for detailed setup
- Check: functions/lib/*.js for implementation examples
