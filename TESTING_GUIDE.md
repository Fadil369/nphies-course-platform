# Testing Guide for NPHIES Course Platform

This guide covers local testing, integration testing, and end-to-end testing for the Cloudflare Pages deployment.

## Prerequisites

- Wrangler CLI installed: `npm install -g wrangler`
- Node.js 16+ installed
- Stripe test account with test keys
- Local D1 database for testing

## Local Development Setup

### 1. Install Dependencies

```bash
# Root dependencies
npm install

# Functions dependencies
cd functions
npm install
cd ..
```

### 2. Create Local Environment File

Create `.dev.vars` in the root directory (DO NOT commit this file):

```env
# Stripe Test Keys
STRIPE_SECRET_KEY=sk_test_YOUR_TEST_KEY
STRIPE_WEBHOOK_SECRET=whsec_YOUR_TEST_WEBHOOK_SECRET

# Moodle Test/Staging
MOODLE_URL=https://lms.brainsait.com
MOODLE_API_TOKEN=your_test_token
NPHIES_COURSE_ID=1

# PayPal Test Keys
PAYPAL_CLIENT_SECRET=your_test_secret
PAYPAL_WEBHOOK_ID=your_webhook_id

# Environment
NODE_ENV=development
```

### 3. Create Local D1 Database

```bash
# Create local test database
wrangler d1 create nphies-payments-local --local

# Apply schema
wrangler d1 execute nphies-payments-local --file=schema.sql --local
```

Update `wrangler.toml` to include local database:

```toml
[[d1_databases]]
binding = "DB"
database_name = "nphies-payments-local"
database_id = "local-test-db"
```

### 4. Start Local Development Server

```bash
# Start with local database
wrangler pages dev public --local --binding DB=nphies-payments-local

# Server will run on http://localhost:8788
```

## Testing Checklist

### Phase 1: Frontend Testing

#### Test 1.1: Language Toggle
- [ ] Open http://localhost:8788
- [ ] Click language toggle button
- [ ] Verify all text switches between Arabic and English
- [ ] Verify RTL layout for Arabic
- [ ] Verify LTR layout for English

#### Test 1.2: Customer Information Form
- [ ] Click "Stripe Payment" button
- [ ] Verify customer info modal appears
- [ ] Test validation:
  - [ ] Try to proceed without name - should show error notification
  - [ ] Try to proceed without email - should show error notification
  - [ ] Try invalid email format - should show error notification
  - [ ] Enter valid info - should proceed to payment modal
- [ ] Verify customer summary appears in payment modal

#### Test 1.3: Notification System
- [ ] Test each notification type:
  - [ ] Success (green gradient)
  - [ ] Error (red gradient)
  - [ ] Warning (orange gradient)
  - [ ] Info (blue gradient)
- [ ] Verify notifications are bilingual
- [ ] Verify proper icons display
- [ ] Verify modal closes properly

### Phase 2: Stripe Payment Testing

#### Test 2.1: Successful Payment
Test with Stripe test cards:

**Card**: `4242 4242 4242 4242`
**CVV**: Any 3 digits
**Expiry**: Any future date

Steps:
1. [ ] Fill customer info with test email
2. [ ] Enter test card details
3. [ ] Submit payment
4. [ ] Verify success notification appears
5. [ ] Check console for payment intent ID
6. [ ] Verify webhook receives event
7. [ ] Check D1 database for payment record:
   ```bash
   wrangler d1 execute nphies-payments-local \
     --command="SELECT * FROM payments ORDER BY created_at DESC LIMIT 1;" \
     --local
   ```
8. [ ] Verify email sent (check MailChannels logs)
9. [ ] Verify Moodle enrollment (check Moodle user)

#### Test 2.2: Failed Payment
Test with card that requires authentication:

**Card**: `4000 0025 0000 3155`

Steps:
1. [ ] Fill customer info
2. [ ] Enter card details
3. [ ] Submit payment
4. [ ] Handle 3D Secure authentication
5. [ ] Verify appropriate error handling

#### Test 2.3: Declined Card
Test with declined card:

**Card**: `4000 0000 0000 0002`

Steps:
1. [ ] Fill customer info
2. [ ] Enter declined card details
3. [ ] Submit payment
4. [ ] Verify error notification appears
5. [ ] Verify payment not recorded in database

### Phase 3: PayPal Payment Testing

#### Test 3.1: PayPal Flow
1. [ ] Fill customer info with test email
2. [ ] Click PayPal button
3. [ ] Verify info notification appears
4. [ ] Verify PayPal.me link opens in new tab
5. [ ] Complete payment in PayPal sandbox
6. [ ] Verify webhook receives event
7. [ ] Check database for payment record
8. [ ] Verify email sent
9. [ ] Verify Moodle enrollment

### Phase 4: Database Operations Testing

#### Test 4.1: Save Payment
```bash
# Query all payments
wrangler d1 execute nphies-payments-local \
  --command="SELECT * FROM payments;" \
  --local

# Expected fields:
# - payment_id
# - student_email
# - student_name
# - amount
# - currency
# - course
# - payment_method
# - status
# - created_at
```

#### Test 4.2: Update Payment Status
After successful enrollment:
```bash
# Check payment status is updated to 'completed'
wrangler d1 execute nphies-payments-local \
  --command="SELECT payment_id, status, moodle_user_id FROM payments WHERE status='completed';" \
  --local
```

#### Test 4.3: Failed Enrollment Logging
Simulate Moodle failure:
```bash
# Check failed_enrollments table
wrangler d1 execute nphies-payments-local \
  --command="SELECT * FROM failed_enrollments;" \
  --local
```

#### Test 4.4: Verify Enrollment
Test the verify-enrollment endpoint:
```bash
curl -X POST http://localhost:8788/verify-enrollment \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","course":"nphies-integration"}'

# Should return:
# {"enrolled": true/false, "token": "...", "course_url": "..."}
```

### Phase 5: Moodle Integration Testing

#### Test 5.1: User Creation
Prerequisites: Moodle API token configured

1. [ ] Make payment with NEW email (not in Moodle)
2. [ ] Check Moodle admin panel:
   - Site administration → Users → Browse list of users
3. [ ] Verify user created with correct:
   - [ ] Username (email prefix)
   - [ ] Email address
   - [ ] First name
   - [ ] Last name
4. [ ] Check confirmation email contains:
   - [ ] Login credentials
   - [ ] Username
   - [ ] Temporary password

#### Test 5.2: Existing User Enrollment
1. [ ] Make payment with EXISTING Moodle email
2. [ ] Verify user found (not recreated)
3. [ ] Verify enrollment added to course
4. [ ] Verify confirmation email does NOT include credentials

#### Test 5.3: Course Enrollment
1. [ ] After payment, login to Moodle as the student
2. [ ] Verify course appears in "My courses"
3. [ ] Verify student can access course content
4. [ ] Verify student role assigned correctly

### Phase 6: Email Service Testing

#### Test 6.1: Confirmation Email
1. [ ] Complete successful payment
2. [ ] Check email inbox for confirmation
3. [ ] Verify email contains:
   - [ ] Student name
   - [ ] Payment ID
   - [ ] Amount paid
   - [ ] Currency
   - [ ] Course name
   - [ ] Course link
   - [ ] Login credentials (for new users)
   - [ ] Support email
4. [ ] Verify bilingual content (Arabic + English)
5. [ ] Verify proper HTML formatting
6. [ ] Test links work

#### Test 6.2: Email Delivery
If using MailChannels:
1. [ ] Verify DNS records configured:
   - [ ] SPF record
   - [ ] DKIM record
   - [ ] DMARC record
2. [ ] Test email deliverability with [mail-tester.com](https://www.mail-tester.com/)
3. [ ] Check spam score (target: > 8/10)

### Phase 7: Error Handling Testing

#### Test 7.1: Network Errors
Simulate network failures:
1. [ ] Disconnect network during payment
2. [ ] Verify proper error notification
3. [ ] Verify payment state reset
4. [ ] Verify user can retry

#### Test 7.2: Invalid Data
Test with invalid inputs:
1. [ ] Invalid email format
2. [ ] Missing required fields
3. [ ] Invalid course ID
4. [ ] Invalid amount
- Verify all show appropriate error notifications

#### Test 7.3: Webhook Failures
1. [ ] Stop local server during webhook delivery
2. [ ] Verify Stripe retries webhook
3. [ ] Restart server
4. [ ] Verify webhook processes on retry

### Phase 8: Security Testing

#### Test 8.1: CORS
```bash
# Test from different origin
curl -H "Origin: https://malicious.com" \
  -H "Content-Type: application/json" \
  -X POST http://localhost:8788/create-payment-intent \
  -d '{"course":"nphies-integration","email":"test@example.com","name":"Test"}'

# Should be blocked in production
```

#### Test 8.2: Webhook Signature Verification
```bash
# Test webhook without valid signature
curl -X POST http://localhost:8788/webhook \
  -H "Content-Type: application/json" \
  -d '{"type":"payment_intent.succeeded"}'

# Should return 400 error
```

#### Test 8.3: SQL Injection
Test with malicious input:
```bash
curl -X POST http://localhost:8788/verify-enrollment \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com OR 1=1--","course":"nphies-integration"}'

# Should be safely handled by prepared statements
```

#### Test 8.4: XSS Prevention
1. [ ] Enter HTML/JS in customer name field
2. [ ] Submit payment
3. [ ] Verify content is escaped/sanitized
4. [ ] Check email for proper escaping

### Phase 9: Performance Testing

#### Test 9.1: Cold Start
1. [ ] Stop local server
2. [ ] Wait 1 minute
3. [ ] Start server
4. [ ] Make payment immediately
5. [ ] Measure response time
6. [ ] Target: < 500ms

#### Test 9.2: Concurrent Requests
Use tool like Apache Bench:
```bash
# Test 10 concurrent payment intents
ab -n 10 -c 10 -p test-payload.json -T application/json \
  http://localhost:8788/create-payment-intent
```

#### Test 9.3: Database Query Performance
```bash
# Check query execution time
wrangler d1 execute nphies-payments-local \
  --command="SELECT * FROM payments WHERE student_email='test@example.com';" \
  --local

# Should be < 50ms
```

## Test Data

### Stripe Test Cards

| Card Number | Description |
|-------------|-------------|
| 4242 4242 4242 4242 | Success |
| 4000 0025 0000 3155 | Requires authentication |
| 4000 0000 0000 0002 | Card declined |
| 4000 0000 0000 9995 | Insufficient funds |

### Test Emails
Use plus addressing for testing:
- `yourname+test1@gmail.com`
- `yourname+test2@gmail.com`
- Each creates unique Moodle users but delivers to same inbox

## Automated Testing (Future)

### Unit Tests
```bash
# Run unit tests (when implemented)
npm test
```

### Integration Tests
```bash
# Run integration tests (when implemented)
npm run test:integration
```

### E2E Tests
```bash
# Run E2E tests with Playwright (when implemented)
npm run test:e2e
```

## Troubleshooting

### Issue: Payment Intent Not Created
**Check:**
1. Stripe API key is correct in `.dev.vars`
2. Network connection is active
3. Console logs for detailed error

### Issue: Webhook Not Received
**Check:**
1. Webhook endpoint URL is correct in Stripe dashboard
2. Webhook secret matches in `.dev.vars`
3. Local server is running
4. Firewall allows incoming connections

### Issue: Database Error
**Check:**
1. Local D1 database created
2. Schema applied
3. Database binding in wrangler.toml
4. Check wrangler logs

### Issue: Moodle Enrollment Fails
**Check:**
1. Moodle API token is valid
2. Web services enabled in Moodle
3. Functions added to service
4. User authorized
5. Course ID is correct

### Issue: Email Not Sent
**Check:**
1. MailChannels API is accessible
2. DNS records configured
3. Sender domain verified
4. Check console logs for API errors

## Reporting Issues

When reporting issues, include:
1. Steps to reproduce
2. Expected behavior
3. Actual behavior
4. Console logs
5. Network logs (from browser DevTools)
6. Wrangler logs
7. Database state (query results)

## Test Reports

Document test results:

```markdown
## Test Run: [Date]

### Environment
- Wrangler version: X.X.X
- Node version: X.X.X
- Browser: Chrome XX

### Results
- Total tests: XX
- Passed: XX
- Failed: XX
- Skipped: XX

### Failed Tests
1. Test Name
   - Error: [error message]
   - Expected: [expected result]
   - Actual: [actual result]
   
### Notes
[Any additional observations]
```

## Success Criteria

All tests must pass before production deployment:

- [ ] All frontend tests passing
- [ ] All payment flows working (Stripe + PayPal)
- [ ] Database operations verified
- [ ] Moodle integration working
- [ ] Emails being sent and received
- [ ] No security vulnerabilities
- [ ] Performance within targets
- [ ] Error handling robust
- [ ] Bilingual content correct

When all criteria met, proceed to production deployment following CLOUDFLARE_DEPLOYMENT.md.
