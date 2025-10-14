# Cloudflare Pages Deployment Guide

## 🚀 Automatic Deployment Setup

Your NPHIES course landing page is now ready for automatic deployment to Cloudflare Pages!

### GitHub Repository
✅ **Repository Created**: https://github.com/Fadil369/nphies-course-platform

### 1. Connect to Cloudflare Pages

1. Go to [Cloudflare Pages Dashboard](https://dash.cloudflare.com/pages)
2. Click "Create a project"
3. Select "Connect to Git"
4. Choose your GitHub account and select `nphies-course-platform`
5. Configure build settings:
   - **Project name**: `nphies-course`
   - **Production branch**: `main`
   - **Build command**: `npm run build` (optional)
   - **Build output directory**: `.` (root directory)

### 2. Configure Environment Variables

In Cloudflare Pages dashboard, add these environment variables:

```bash
# Stripe Configuration (replace with your actual keys)
STRIPE_SECRET_KEY=sk_test_YOUR_STRIPE_SECRET_KEY_HERE
STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_STRIPE_PUBLISHABLE_KEY_HERE

# PayPal Configuration (replace with your actual keys)
PAYPAL_CLIENT_ID=YOUR_PAYPAL_CLIENT_ID_HERE
PAYPAL_CLIENT_SECRET=YOUR_PAYPAL_CLIENT_SECRET_HERE

# Course Configuration
COURSE_PRICE_SAR=6930
MOODLE_URL=https://lms.brainsait.com
```

### 3. Set Custom Domain

1. In Cloudflare Pages project settings
2. Go to "Custom domains"
3. Add domain: `nphies.brainsait.com`
4. Cloudflare will automatically configure DNS

### 4. Update Production Config

Before deployment, update `config.production.js` with your actual API keys and copy it to `config.js` in production:

```javascript
// Replace placeholder values in config.js with actual keys
window.NPHIES_CONFIG = {
    STRIPE_PUBLISHABLE_KEY: 'pk_test_YOUR_ACTUAL_STRIPE_KEY_HERE',
    PAYPAL_CLIENT_ID: 'YOUR_ACTUAL_PAYPAL_CLIENT_ID_HERE',
    // ... other config
};
```

### 5. Automatic Deployment

✅ **GitHub Actions Configured**: Every push to `main` branch will automatically deploy to Cloudflare Pages

The workflow will:
- Install dependencies
- Build the project
- Deploy to Cloudflare Pages
- Update the live site at `https://nphies.brainsait.com`

### 6. Payment Flow

After successful deployment:

1. **User visits**: `https://nphies.brainsait.com`
2. **Selects language**: Arabic or English
3. **Reviews course**: 12 modules, special pricing
4. **Makes payment**: Stripe (cards) or PayPal
5. **Gets redirected**: `https://lms.brainsait.com/nphies/courses/integrations`
6. **Automatic enrollment**: User is enrolled in NPHIES course

### 7. Monitoring & Analytics

- **Cloudflare Analytics**: Built-in traffic and performance metrics
- **Payment Tracking**: Stripe and PayPal dashboards
- **Course Analytics**: Moodle LMS reporting
- **Error Monitoring**: Cloudflare logs and alerts

### 8. Security Features

✅ **HTTPS Enforced**: Automatic SSL/TLS certificates
✅ **API Keys Secured**: Environment variables only
✅ **Payment Security**: PCI DSS compliant processing
✅ **CSRF Protection**: Built-in security headers
✅ **Content Security Policy**: XSS protection enabled

### 9. Performance Optimization

- **Global CDN**: Cloudflare's worldwide network
- **Caching**: Optimized for static assets
- **Compression**: Automatic Gzip/Brotli
- **Mobile Optimization**: Responsive design
- **Arabic Font Loading**: Optimized web fonts

### 10. Support & Maintenance

- **Automatic Updates**: Push to GitHub = Live deployment
- **Rollback Capability**: Easy version management
- **Monitoring**: 24/7 uptime monitoring
- **Support**: Email support@brainsait.com

---

## 🎯 Ready for Production!

Your NPHIES course platform is now:
- ✅ Deployed to GitHub
- ✅ Ready for Cloudflare Pages
- ✅ Configured for automatic deployment
- ✅ Secured with environment variables
- ✅ Optimized for performance
- ✅ Mobile and accessibility ready

**Next Step**: Connect the GitHub repository to Cloudflare Pages and your course will be live at `https://nphies.brainsait.com`!
