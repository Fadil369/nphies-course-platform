---
name: 🔧 NPHIES Platform - Critical Implementation Tasks
about: Transform the NPHIES course platform from enhanced-but-incomplete to production-ready with full payment-to-enrollment automation on Cloudflare Pages
title: '[CRITICAL] NPHIES Platform: Production-Ready Implementation'
labels: ['critical', 'enhancement', 'deployment', 'cloudflare', 'automation']
assignees: ''
---

# 🔧 NPHIES Platform: Critical Implementation Tasks

**Priority**: 🔴 CRITICAL | **Effort**: 40-50 hours | **Status**: Ready for Assignment

---

## 🎯 Mission

Transform the NPHIES course platform from enhanced-but-incomplete to production-ready with full payment-to-enrollment automation on Cloudflare Pages.

**Current State**: Security enhanced, WCAG compliant, SEO optimized  
**Target State**: Fully automated payment processing with database logging, Moodle enrollment, and email confirmation

---

## 📦 Phase 1: Cloudflare Pages Deployment (BLOCKING - 6 hours)

### 🔴 Task 1.1: Migrate Express to Cloudflare Pages Functions
**Why**: Current Express.js server incompatible with Cloudflare Pages static hosting

**Actions**:
1. Create `/functions` directory structure:
   - `create-payment-intent.js` - Payment endpoint
   - `webhook.js` - Stripe webhook handler
   - `paypal-webhook.js` - PayPal webhook handler
   - `lib/database.js` - Database service
   - `lib/moodle.js` - Moodle API service
   - `lib/email.js` - Email service

2. Move static files to `/public` directory

3. Create `_headers` file for security:
```
/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Strict-Transport-Security: max-age=31536000
```

4. Update `wrangler.toml`:
```toml
[env.production]
routes = [{ pattern = "nphies.brainsait.com/*", custom_domain = true }]
```

5. Test locally: `wrangler pages dev public`

**Deliverable**: Working Cloudflare Pages deployment  
**Acceptance**: All endpoints accessible, payment flow works

---

### 🔴 Task 1.2: Fix CSP Security Conflicts
**Issue**: CSP includes `'unsafe-inline'` which weakens security and may conflict with Cloudflare

**Actions**:
1. Implement nonce-based CSP (generate random nonce per request)
2. Update inline scripts to use nonces: `<script nonce="${nonce}">`
3. Remove `'unsafe-inline'` from CSP directives
4. Test with securityheaders.com (target: A rating)

**Deliverable**: CSP without unsafe-inline  
**Acceptance**: No console CSP violations, A rating on securityheaders.com

---

## 📦 Phase 2: Database Integration (CRITICAL - 8 hours)

### 🔴 Task 2.1: Set Up Cloudflare D1 Database

**Actions**:
```bash
# Create database
wrangler d1 create nphies-payments

# Apply schema
wrangler d1 execute nphies-payments --file=schema.sql
```

**Schema** (create `schema.sql`):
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

CREATE INDEX idx_payment_id ON payments(payment_id);
CREATE INDEX idx_email ON payments(student_email);
```

**Deliverable**: Working D1 database  
**Acceptance**: Tables created, accessible from Workers

---

### 🔴 Task 2.2: Implement Database Service

**Create** `/functions/lib/database.js`:
- `savePayment(data)` - Save payment record
- `updatePaymentStatus(paymentId, status, moodleData)` - Update after enrollment
- `getPaymentByEmail(email)` - Lookup payments
- `logFailedEnrollment(paymentId, error)` - Log failures

**Integrate** with webhook handler to log all payments

**Deliverable**: Database CRUD operations working  
**Acceptance**: Payments logged to database, queryable

---

## 📦 Phase 3: Moodle API Integration (CRITICAL - 8 hours)

### 🔴 Task 3.1: Configure Moodle Web Services

**In Moodle Admin**:
1. Enable web services: Site admin → Advanced features
2. Create API user: `nphies_api`
3. Create service: Add functions:
   - `core_user_create_users`
   - `core_user_get_users_by_field`
   - `enrol_manual_enrol_users`
4. Generate token
5. Store in Cloudflare: `wrangler secret put MOODLE_API_TOKEN`

**Test**:
```bash
curl "https://lms.brainsait.com/webservice/rest/server.php" \
  -d "wstoken=TOKEN" \
  -d "wsfunction=core_webservice_get_site_info" \
  -d "moodlewsrestformat=json"
```

**Deliverable**: Moodle API access configured  
**Acceptance**: Test API call successful

---

### 🔴 Task 3.2: Implement Moodle API Service

**Create** `/functions/lib/moodle.js`:

```javascript
export class MoodleAPI {
    async getUserByEmail(email) { /* Check if user exists */ }
    async createUser(userData) { /* Create Moodle user */ }
    async enrollUser(userId, courseId) { /* Enroll in course */ }
    async enrollUserComplete(data) { /* Full flow: check → create/get → enroll */ }
}
```

**Integrate** with webhook:
```javascript
const moodle = new MoodleAPI({ url: env.MOODLE_URL, token: env.MOODLE_API_TOKEN });
const result = await moodle.enrollUserComplete(enrollmentData);
```

**Deliverable**: Automated Moodle enrollment  
**Acceptance**: Payment → Moodle user created → enrolled in course

---

## 📦 Phase 4: Email Service (HIGH - 4 hours)

### 🔴 Task 4.1: Implement Email Service

**Option A - MailChannels (Free with Cloudflare)**:
```javascript
export async function sendEmail(env, { to, subject, html }) {
    await fetch('https://api.mailchannels.net/tx/v1/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            personalizations: [{ to: [{ email: to }] }],
            from: { email: 'noreply@brainsait.com' },
            subject, content: [{ type: 'text/html', value: html }]
        })
    });
}
```

**Configure DNS**: SPF, DKIM records for brainsait.com

**Deliverable**: Email sending works  
**Acceptance**: Test email received successfully

---

### 🔴 Task 4.2: Create Bilingual Email Templates

**Create** `/functions/lib/email-templates.js`:
- Arabic template with RTL layout
- English template
- Include: payment details, Moodle credentials (for new users), course link

**Integrate** with webhook to send confirmation after enrollment

**Deliverable**: Professional bilingual emails  
**Acceptance**: Confirmation emails sent in user's language

---

## 📦 Phase 5: Frontend Enhancements (HIGH - 5 hours)

### 🔴 Task 5.1: Add Customer Information Form

**Update** `index.html`:
```html
<div class="customer-info-form">
    <input id="fullName" required>
    <input id="email" type="email" required>
    <input id="phone" type="tel">
</div>
```

**Update** `script.js`:
- Validate before payment
- Pass to `/create-payment-intent` endpoint
- Store in payment metadata

**Deliverable**: Customer info captured before payment  
**Acceptance**: Email/name passed to backend, stored in database

---

### 🔴 Task 5.2: Remove localStorage Enrollment Hack

**Current Issue**: Anyone can fake enrollment with `localStorage.setItem('nphies_enrollment', ...)`

**Fix**:
1. Remove localStorage enrollment check
2. Create `/functions/verify-enrollment.js` endpoint
3. Verify enrollment via database lookup
4. Generate secure token for verified enrollments
5. Redirect to course with token

**Deliverable**: Server-side enrollment verification  
**Acceptance**: Cannot fake enrollment via localStorage

---

### 🔴 Task 5.3: Replace alert() with Proper Modals

**Create notification modal** in `index.html`:
```html
<div class="modal" id="notificationModal">
    <div id="notificationIcon"></div>
    <h4 id="notificationTitle"></h4>
    <p id="notificationMessage"></p>
</div>
```

**Replace all** `alert()` calls with `showNotification(type, title, message)`

**Deliverable**: Professional notification system  
**Acceptance**: No alert() calls remain, UX improved

---

## 📦 Phase 6: Security Fixes (HIGH - 3 hours)

### 🔴 Task 6.1: Fix Nodemailer Vulnerability
```bash
npm install nodemailer@7.0.9
npm audit  # Should show 0 vulnerabilities
```

### 🔴 Task 6.2: Implement Rate Limiting with KV
**Issue**: In-memory rate limiting doesn't work across distributed workers

**Fix**:
```bash
wrangler kv:namespace create RATE_LIMIT_KV
```

Use Cloudflare KV for distributed rate limiting

### 🔴 Task 6.3: Restrict CORS to Production Domains
Already done in `server.js`, ensure it works in Pages Functions

**Deliverable**: All security vulnerabilities resolved  
**Acceptance**: npm audit clean, rate limiting works, CORS restricted

---

## 📦 Phase 7: Testing & QA (MEDIUM - 4 hours)

### 🔴 Task 7.1: End-to-End Testing

**Test Scenarios**:
1. ✅ Stripe payment → user enrolled → email received
2. ✅ PayPal payment → user enrolled → email received
3. ✅ New user → Moodle account created
4. ✅ Existing user → uses existing account
5. ✅ Rate limiting (6 attempts = blocked)
6. ✅ Invalid email rejected
7. ✅ Language toggle works (AR/EN)
8. ✅ Accessibility (screen reader test)

**Deliverable**: Test report with results  
**Acceptance**: All critical tests pass

---

## 📦 Phase 8: Production Deployment (CRITICAL - 3 hours)

### 🔴 Task 8.1: Configure Production Secrets

```bash
wrangler secret put STRIPE_SECRET_KEY --env production
wrangler secret put STRIPE_WEBHOOK_SECRET --env production
wrangler secret put MOODLE_API_TOKEN --env production
wrangler secret put PAYPAL_CLIENT_SECRET --env production
wrangler secret put ADMIN_SECRET_KEY --env production
```

### 🔴 Task 8.2: Deploy to Production

```bash
# Deploy
wrangler pages deploy public --project-name=nphies-course --env=production

# Verify
curl -I https://nphies.brainsait.com  # Should return 200
```

### 🔴 Task 8.3: Post-Deployment Verification

**Test in Production**:
- [ ] Payment flow works
- [ ] Enrollment automated
- [ ] Emails sent
- [ ] Database logging works
- [ ] Security headers present
- [ ] HTTPS working

**Deliverable**: Live production site  
**Acceptance**: Real payment → enrollment → email works

---

## 📊 Success Criteria

**This issue is COMPLETE when**:

- [ ] Platform deployed to Cloudflare Pages at https://nphies.brainsait.com
- [ ] Stripe payment → database log → Moodle enrollment → email confirmation (automated)
- [ ] PayPal integration working (or documented as manual process)
- [ ] All security vulnerabilities fixed (npm audit clean)
- [ ] Customer info captured before payment
- [ ] No localStorage enrollment hack
- [ ] Professional error handling (no alert())
- [ ] End-to-end tests passing
- [ ] Production monitoring configured
- [ ] Documentation updated

---

## 🚫 Known Limitations (Document Only)

These are acceptable for v1.0 launch:

- **PayPal**: Using PayPal.me link (not full SDK) - requires manual verification
- **Database**: No admin dashboard UI yet (use curl/wrangler for queries)
- **Monitoring**: Basic error logging (not full APM)
- **Testing**: Manual + basic unit tests (no full E2E automation)

These can be improved post-launch.

---

## 📚 Resources

**Documentation**:
- `/AUDIT_REPORT.md` - Detailed audit (65+ issues)
- `/SECURITY_IMPROVEMENTS.md` - Already implemented fixes
- `/CLAUDE.md` - Developer guide

**Key Files**:
- `server.js` - Current Express server (to be migrated)
- `index.html` - Landing page
- `script.js` - Payment logic
- `wrangler.toml` - Cloudflare config

**External Docs**:
- [Cloudflare Pages Functions](https://developers.cloudflare.com/pages/functions/)
- [Cloudflare D1](https://developers.cloudflare.com/d1/)
- [Stripe API](https://stripe.com/docs/api)
- [Moodle Web Services](https://docs.moodle.org/dev/Web_services)

---

## ⏱️ Time Estimates

| Phase | Tasks | Hours | Priority |
|-------|-------|-------|----------|
| 1. Cloudflare Deployment | 2 | 6 | 🔴 BLOCKING |
| 2. Database | 2 | 8 | 🔴 CRITICAL |
| 3. Moodle API | 2 | 8 | 🔴 CRITICAL |
| 4. Email Service | 2 | 4 | 🟡 HIGH |
| 5. Frontend | 3 | 5 | 🟡 HIGH |
| 6. Security | 3 | 3 | 🟡 HIGH |
| 7. Testing | 1 | 4 | 🟢 MEDIUM |
| 8. Production | 3 | 3 | 🔴 CRITICAL |
| **TOTAL** | **18 tasks** | **41 hours** | - |

**Recommended Order**: Phase 1 → 2 → 3 → 4 → 6 → 5 → 7 → 8

---

## 📞 Support

**Questions?** Review:
1. `/AUDIT_REPORT.md` - Full context and explanations
2. `/CLAUDE.md` - Architecture guide
3. Existing code - Many TODOs marked with helpful comments

**Blockers?** Document in pull request for review.

---

**Created**: October 14, 2025  
**Last Updated**: October 14, 2025  
**Estimated Completion**: 1-2 weeks (full-time) | 2-3 weeks (part-time)
