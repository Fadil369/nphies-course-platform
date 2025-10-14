# Quick Start Guide - NPHIES Course Platform

Get the platform running locally in 10 minutes.

## Prerequisites

```bash
# Check Node.js version (need 16+)
node --version

# Install Wrangler CLI globally
npm install -g wrangler

# Login to Cloudflare
wrangler login
```

## 5-Minute Setup

### Step 1: Clone and Install (2 minutes)

```bash
# Clone repository
git clone https://github.com/Fadil369/nphies-course-platform.git
cd nphies-course-platform

# Install root dependencies
npm install

# Install functions dependencies
cd functions && npm install && cd ..
```

### Step 2: Create Environment File (1 minute)

Create `.dev.vars` in root directory:

```env
# Stripe Test Keys (get from https://dashboard.stripe.com/test/apikeys)
STRIPE_SECRET_KEY=sk_test_YOUR_KEY_HERE
STRIPE_WEBHOOK_SECRET=whsec_YOUR_SECRET_HERE

# Moodle (optional for basic testing)
MOODLE_URL=https://lms.brainsait.com
MOODLE_API_TOKEN=your_token_here
NPHIES_COURSE_ID=1

# Environment
NODE_ENV=development
```

**Note**: For basic frontend testing, you can use placeholder values. Moodle integration only needed for full enrollment testing.

### Step 3: Setup Local Database (1 minute)

```bash
# Create local D1 database
wrangler d1 create nphies-payments-local --local

# Apply schema
wrangler d1 execute nphies-payments-local --file=schema.sql --local

# Verify tables created
wrangler d1 execute nphies-payments-local --command="SELECT name FROM sqlite_master WHERE type='table';" --local
```

Expected output:
```
payments
failed_enrollments
```

### Step 4: Update wrangler.toml (30 seconds)

Add local database binding to `wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "nphies-payments-local"
database_id = "local-test-db"
```

### Step 5: Start Development Server (30 seconds)

```bash
# Start local server
wrangler pages dev public --local --binding DB=nphies-payments-local
```

Server will start on http://localhost:8788

## Quick Test (5 minutes)

### Test 1: Frontend (1 minute)
1. Open http://localhost:8788
2. Click language toggle - verify Arabic/English switch
3. Verify page loads correctly

### Test 2: Customer Info Form (1 minute)
1. Click "Pay with Stripe" button
2. See customer info modal
3. Try submitting without info - see error
4. Fill in test info:
   - Name: `Test Student`
   - Email: `test@example.com`
5. Click "Proceed to Payment"

### Test 3: Payment (2 minutes)
1. Payment modal should appear
2. Use Stripe test card:
   - Card: `4242 4242 4242 4242`
   - CVV: `123`
   - Expiry: `12/25`
3. Click "Pay"
4. Watch console for payment processing

### Test 4: Database (1 minute)
```bash
# Check payment was saved
wrangler d1 execute nphies-payments-local \
  --command="SELECT * FROM payments ORDER BY created_at DESC LIMIT 1;" \
  --local
```

Should show your test payment record.

## Common Issues

### Issue: "stripe is not defined"
**Solution**: Check `public/config.js` has valid Stripe publishable key:
```javascript
STRIPE_PUBLISHABLE_KEY: 'pk_test_YOUR_KEY_HERE'
```

### Issue: "Cannot find module 'stripe'"
**Solution**: Install functions dependencies:
```bash
cd functions && npm install && cd ..
```

### Issue: "Database not found"
**Solution**: Create local database:
```bash
wrangler d1 create nphies-payments-local --local
wrangler d1 execute nphies-payments-local --file=schema.sql --local
```

### Issue: "Webhook signature verification failed"
**Solution**: For local testing, webhook verification can be skipped. For real webhook testing, use Stripe CLI:
```bash
stripe listen --forward-to localhost:8788/webhook
```

## Next Steps

### For Full Testing
1. Read **TESTING_GUIDE.md** for comprehensive test scenarios
2. Test Moodle integration (requires valid Moodle API token)
3. Test email delivery (requires MailChannels configuration)

### For Deployment
1. Read **CLOUDFLARE_DEPLOYMENT.md** for production deployment
2. Create production D1 database
3. Configure production secrets
4. Deploy to Cloudflare Pages

### For Development
1. Read **README_CLOUDFLARE.md** for architecture overview
2. Read **MIGRATION_GUIDE.md** for code structure
3. Check **CLAUDE.md** for development guidelines

## Development Workflow

### Making Changes
```bash
# Edit files in public/ for frontend
# Edit files in functions/ for backend

# Server auto-reloads on file changes
# Refresh browser to see changes
```

### Testing Database Changes
```bash
# Query database
wrangler d1 execute nphies-payments-local \
  --command="YOUR_SQL_QUERY" \
  --local

# Clear test data
wrangler d1 execute nphies-payments-local \
  --command="DELETE FROM payments;" \
  --local
```

### Viewing Logs
```bash
# Wrangler shows logs in terminal
# Or use browser DevTools console
# Check Network tab for API calls
```

## Test Cards

| Card Number | Result |
|-------------|--------|
| 4242 4242 4242 4242 | Success |
| 4000 0025 0000 3155 | Requires authentication |
| 4000 0000 0000 0002 | Card declined |
| 4000 0000 0000 9995 | Insufficient funds |

## Quick Commands

```bash
# Start server
wrangler pages dev public --local --binding DB=nphies-payments-local

# View database
wrangler d1 execute nphies-payments-local --command="SELECT * FROM payments;" --local

# Clear database
wrangler d1 execute nphies-payments-local --command="DELETE FROM payments; DELETE FROM failed_enrollments;" --local

# Check logs
# (shown in terminal where server is running)

# Stop server
# Press Ctrl+C in terminal
```

## File Structure Reference

```
📁 Root Directory
├── public/              ← Frontend files (HTML, CSS, JS)
├── functions/           ← Backend API endpoints
│   └── lib/            ← Service libraries
├── schema.sql          ← Database schema
├── wrangler.toml       ← Cloudflare config
├── .dev.vars           ← Local environment variables (create this)
└── package.json        ← Dependencies

Edit frontend: public/
Edit backend: functions/
```

## URLs

- **Local Server**: http://localhost:8788
- **Stripe Dashboard**: https://dashboard.stripe.com/test
- **Cloudflare Dashboard**: https://dash.cloudflare.com
- **Documentation**: See README_CLOUDFLARE.md

## Getting Help

1. **Check console** for error messages
2. **Check wrangler logs** in terminal
3. **Read TESTING_GUIDE.md** for detailed troubleshooting
4. **Read CLOUDFLARE_DEPLOYMENT.md** for deployment issues

## Success!

If you can:
- ✅ See the landing page
- ✅ Submit customer info
- ✅ See payment modal
- ✅ Process test payment
- ✅ See payment in database

You're ready to explore the platform! 🎉

## What's Next?

1. **Explore the code** in `functions/` and `public/`
2. **Try different test cards** to see error handling
3. **Test language toggle** between Arabic/English
4. **Read full documentation** for deployment

---

**Total Time**: ~10 minutes
**Difficulty**: Easy
**Prerequisites**: Node.js, Wrangler CLI

For questions: support@brainsait.com
