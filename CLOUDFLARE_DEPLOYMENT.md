# Cloudflare Pages Deployment Guide

This guide covers the complete deployment process for the NPHIES Course Platform to Cloudflare Pages.

## Prerequisites

1. Cloudflare account with Pages access
2. Wrangler CLI installed: `npm install -g wrangler`
3. Domain configured in Cloudflare (nphies.brainsait.com)
4. Stripe account with API keys
5. Moodle instance with Web Services enabled

## Phase 1: Database Setup

### Step 1.1: Create D1 Database

```bash
# Create production database
wrangler d1 create nphies-payments-production

# Create staging database
wrangler d1 create nphies-payments-staging
```

The command will output database IDs like:
```
[[d1_databases]]
binding = "DB"
database_name = "nphies-payments-production"
database_id = "abc123-def456-ghi789"
```

### Step 1.2: Update wrangler.toml

Replace the `database_id` placeholders in `wrangler.toml` with your actual database IDs.

### Step 1.3: Apply Database Schema

```bash
# Apply schema to production database
wrangler d1 execute nphies-payments-production --file=schema.sql --env production

# Apply schema to staging database
wrangler d1 execute nphies-payments-staging --file=schema.sql --env staging
```

### Step 1.4: Verify Database

```bash
# List tables
wrangler d1 execute nphies-payments-production --command="SELECT name FROM sqlite_master WHERE type='table';" --env production

# Should show: payments, failed_enrollments
```

## Phase 2: Configure Secrets

### Step 2.1: Set Production Secrets

```bash
# Stripe secrets
wrangler secret put STRIPE_SECRET_KEY --env production
# Enter your Stripe secret key when prompted

wrangler secret put STRIPE_WEBHOOK_SECRET --env production
# Enter your Stripe webhook secret when prompted

# Moodle API token
wrangler secret put MOODLE_API_TOKEN --env production
# Enter your Moodle API token when prompted

# PayPal secrets (optional for manual PayPal payments)
wrangler secret put PAYPAL_CLIENT_SECRET --env production
wrangler secret put PAYPAL_WEBHOOK_ID --env production
```

### Step 2.2: Set Staging Secrets

```bash
# Repeat the above commands with --env staging
wrangler secret put STRIPE_SECRET_KEY --env staging
wrangler secret put STRIPE_WEBHOOK_SECRET --env staging
wrangler secret put MOODLE_API_TOKEN --env staging
```

## Phase 3: Moodle Configuration

### Step 3.1: Enable Web Services in Moodle

1. Log in to Moodle as admin
2. Go to **Site administration → Advanced features**
3. Enable **Enable web services**: ✓
4. Enable **Enable REST protocol**: ✓
5. Save changes

### Step 3.2: Create API User

1. Go to **Site administration → Users → Accounts → Add a new user**
2. Create user:
   - Username: `nphies_api`
   - Email: `api@brainsait.com`
   - First name: `NPHIES`
   - Last name: `API Service`
   - Authentication method: Manual accounts

### Step 3.3: Create Web Service

1. Go to **Site administration → Server → Web services → External services**
2. Click **Add**
3. Configure:
   - Name: `NPHIES Enrollment Service`
   - Short name: `nphies_enrollment`
   - Enabled: ✓
4. Click **Add functions** and add:
   - `core_user_get_users_by_field`
   - `core_user_create_users`
   - `enrol_manual_enrol_users`

### Step 3.4: Authorize User

1. Go to **Site administration → Server → Web services → External services**
2. Click **Authorised users** for your service
3. Add the `nphies_api` user

### Step 3.5: Generate Token

1. Go to **Site administration → Server → Web services → Manage tokens**
2. Click **Add**
3. Select:
   - User: `nphies_api`
   - Service: `NPHIES Enrollment Service`
4. Save changes
5. Copy the generated token - this is your `MOODLE_API_TOKEN`

### Step 3.6: Test Moodle API

```bash
# Test API connection
curl "https://lms.brainsait.com/webservice/rest/server.php" \
  -d "wstoken=YOUR_TOKEN" \
  -d "wsfunction=core_webservice_get_site_info" \
  -d "moodlewsrestformat=json"

# Should return site information JSON
```

## Phase 4: Stripe Configuration

### Step 4.1: Get Stripe Keys

1. Log in to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Navigate to **Developers → API keys**
3. Copy:
   - **Publishable key** (starts with `pk_`) - for frontend
   - **Secret key** (starts with `sk_`) - for backend

### Step 4.2: Configure Webhook

1. Go to **Developers → Webhooks** in Stripe Dashboard
2. Click **Add endpoint**
3. Endpoint URL: `https://nphies.brainsait.com/webhook`
4. Events to send:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
5. Copy the **Signing secret** (starts with `whsec_`)
6. This is your `STRIPE_WEBHOOK_SECRET`

### Step 4.3: Update Frontend Config

Update `public/config.js`:
```javascript
STRIPE_PUBLISHABLE_KEY: 'pk_live_YOUR_ACTUAL_KEY_HERE',
```

## Phase 5: Deploy to Cloudflare Pages

### Step 5.1: Local Testing

```bash
# Test locally with wrangler
wrangler pages dev public --binding DB=nphies-payments-staging

# Open browser to http://localhost:8788
# Test payment flow
```

### Step 5.2: Deploy Staging

```bash
# Deploy to staging
wrangler pages deploy public --project-name=nphies-course --env=staging

# Note the deployment URL (e.g., https://xyz.nphies-course.pages.dev)
```

### Step 5.3: Test Staging

1. Visit staging URL
2. Complete test payment with Stripe test card: `4242 4242 4242 4242`
3. Verify:
   - Payment processed
   - User enrolled in Moodle
   - Email sent (check MailChannels logs)
   - Database record created

### Step 5.4: Deploy Production

```bash
# Deploy to production
wrangler pages deploy public --project-name=nphies-course --env=production

# Configure custom domain in Cloudflare dashboard
```

## Phase 6: DNS Configuration

### Step 6.1: Configure Custom Domain

1. Go to Cloudflare Pages dashboard
2. Select your project: `nphies-course`
3. Go to **Custom domains**
4. Add domain: `nphies.brainsait.com`
5. Cloudflare will automatically configure DNS

### Step 6.2: Configure Email DNS (for MailChannels)

Add these DNS records in Cloudflare:

**SPF Record:**
```
Type: TXT
Name: @
Content: v=spf1 include:_spf.mx.cloudflare.net ~all
```

**DKIM Record:**
```
Type: TXT
Name: mailchannels._domainkey
Content: (Get this from MailChannels setup)
```

**DMARC Record:**
```
Type: TXT
Name: _dmarc
Content: v=DMARC1; p=quarantine; rua=mailto:support@brainsait.com
```

## Phase 7: Post-Deployment Verification

### Step 7.1: Health Checks

```bash
# Check site is live
curl -I https://nphies.brainsait.com

# Should return 200 OK
```

### Step 7.2: Test Payment Flow

1. Visit https://nphies.brainsait.com
2. Fill in customer information
3. Complete Stripe payment with real card
4. Verify:
   - [ ] Payment succeeds
   - [ ] Redirect to success page
   - [ ] Email received
   - [ ] User enrolled in Moodle
   - [ ] Database record created

### Step 7.3: Check Database

```bash
# Query recent payments
wrangler d1 execute nphies-payments-production \
  --command="SELECT * FROM payments ORDER BY created_at DESC LIMIT 10;" \
  --env production

# Check for failed enrollments
wrangler d1 execute nphies-payments-production \
  --command="SELECT * FROM failed_enrollments;" \
  --env production
```

### Step 7.4: Monitor Logs

```bash
# View real-time logs
wrangler pages deployment tail --project-name=nphies-course --env production
```

## Phase 8: Monitoring & Maintenance

### Step 8.1: Set Up Monitoring

1. **Cloudflare Analytics**: Check in Pages dashboard
2. **Error Tracking**: Monitor logs with `wrangler pages deployment tail`
3. **Database Queries**: Regular checks of failed_enrollments table

### Step 8.2: Regular Maintenance Tasks

**Daily:**
- Check failed_enrollments table
- Review payment logs

**Weekly:**
- Verify email delivery rates
- Check Moodle enrollment success rate
- Review Stripe dashboard for failed payments

**Monthly:**
- Database cleanup (archive old records)
- Review and update pricing if needed
- Security audit

### Step 8.3: Backup Strategy

```bash
# Export database backup
wrangler d1 execute nphies-payments-production \
  --command=".dump" \
  --env production > backup-$(date +%Y%m%d).sql
```

## Troubleshooting

### Issue: Webhook Signature Verification Failed

**Solution:**
1. Verify `STRIPE_WEBHOOK_SECRET` is correct
2. Check webhook endpoint URL in Stripe dashboard
3. Ensure endpoint URL matches exactly (https://nphies.brainsait.com/webhook)

### Issue: Moodle Enrollment Fails

**Solution:**
1. Test Moodle API token with curl
2. Verify web service functions are enabled
3. Check Moodle logs: Site administration → Reports → Logs
4. Check failed_enrollments table for error messages

### Issue: Email Not Sent

**Solution:**
1. Verify DNS records are configured (SPF, DKIM, DMARC)
2. Check MailChannels API response in logs
3. Verify sender domain is verified in Cloudflare
4. Check spam folder

### Issue: Database Connection Error

**Solution:**
1. Verify database binding in wrangler.toml
2. Check database exists: `wrangler d1 list`
3. Verify database ID matches wrangler.toml
4. Re-apply schema if needed

## Security Notes

1. **Never commit secrets** to version control
2. **Rotate API keys** every 90 days
3. **Monitor webhook endpoints** for unusual activity
4. **Use HTTPS only** - HTTP is disabled
5. **Keep dependencies updated**: `npm audit fix`

## Support

For issues or questions:
- Technical Support: support@brainsait.com
- Cloudflare Docs: https://developers.cloudflare.com/pages/
- Moodle Docs: https://docs.moodle.org/

## Rollback Procedure

If deployment fails:

```bash
# List deployments
wrangler pages deployment list --project-name=nphies-course

# Rollback to previous deployment
wrangler pages deployment promote <DEPLOYMENT_ID> --env production
```

## Success Checklist

- [ ] D1 database created and schema applied
- [ ] All secrets configured
- [ ] Moodle Web Services configured and tested
- [ ] Stripe webhook configured and tested
- [ ] DNS records configured (A, CNAME, TXT)
- [ ] Email DNS configured (SPF, DKIM, DMARC)
- [ ] Custom domain connected
- [ ] SSL certificate active
- [ ] Test payment completed successfully
- [ ] User enrolled in Moodle
- [ ] Confirmation email received
- [ ] Database record created
- [ ] Monitoring configured
- [ ] Documentation updated
