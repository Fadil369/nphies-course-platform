# Security Policy

## Overview
This document outlines the security policies and best practices for the BrainSAIT LMS Academy - NPHIES Course Platform.

## Reporting Security Vulnerabilities

### Contact Information
- **Security Team**: security@brainsait.com
- **Response Time**: Within 24 hours for critical issues
- **Encryption**: PGP key available upon request

### What to Report
- Authentication or authorization bypass
- SQL injection vulnerabilities
- Cross-site scripting (XSS)
- Cross-site request forgery (CSRF)
- Server-side request forgery (SSRF)
- Remote code execution
- Sensitive data exposure
- Security misconfiguration
- Insecure direct object references

## Security Best Practices

### 1. Authentication & Authorization
- **Multi-Factor Authentication (MFA)**: Enable MFA for all admin accounts
- **Password Policy**: Minimum 12 characters, complexity requirements enforced
- **Session Management**: 
  - Session timeout: 30 minutes of inactivity
  - Secure session cookies (httponly, secure flags)
  - Session regeneration after authentication
- **Role-Based Access Control (RBAC)**: Strictly enforce least privilege principle

### 2. Data Protection
- **Encryption in Transit**: 
  - TLS 1.3 for all communications
  - HSTS enabled with 1-year max-age
- **Encryption at Rest**:
  - Database encryption enabled
  - Encrypted backups
  - File system encryption for sensitive data
- **Personal Data**: GDPR compliance for handling student information
- **Backup Encryption**: All backups encrypted with AES-256

### 3. Database Security
```php
// config.php database security settings
$CFG->dbtype = 'mysqli';
$CFG->dblibrary = 'native';
$CFG->dbhost = 'localhost'; // Use private network
$CFG->dbname = 'brainsait_lms';
$CFG->dbuser = 'lms_user'; // Dedicated user with minimal privileges
$CFG->dbpass = getenv('DB_PASSWORD'); // Use environment variables
$CFG->prefix = 'mdl_';

// Enable database SSL connection
$CFG->dboptions = array(
    'dbpersist' => false,
    'dbsocket' => false,
    'dbport' => '3306',
    'dbhandlesoptions' => false,
    'connecttimeout' => 10,
    'readonly' => [
        'instance' => [],
        'exclude_tables' => []
    ],
    'ssl' => [
        'key' => '/path/to/client-key.pem',
        'cert' => '/path/to/client-cert.pem',
        'ca' => '/path/to/ca-cert.pem',
        'capath' => null,
        'cipher' => null,
    ]
);
```

### 4. File Upload Security
- **File Type Validation**: Whitelist allowed file extensions
- **File Size Limits**: Enforce maximum upload size (configured in config.php)
- **Antivirus Scanning**: ClamAV integration enabled
- **File Storage**: Store uploaded files outside web root
- **Content-Type Validation**: Verify MIME types

### 5. Web Server Security

#### Apache Configuration
```apache
# .htaccess security headers
<IfModule mod_headers.c>
    # Prevent clickjacking
    Header always set X-Frame-Options "SAMEORIGIN"
    
    # XSS Protection
    Header always set X-XSS-Protection "1; mode=block"
    
    # Prevent MIME type sniffing
    Header always set X-Content-Type-Options "nosniff"
    
    # Referrer Policy
    Header always set Referrer-Policy "strict-origin-when-cross-origin"
    
    # Content Security Policy
    Header always set Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline';"
    
    # HTTP Strict Transport Security
    Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
    
    # Permissions Policy
    Header always set Permissions-Policy "geolocation=(), microphone=(), camera=()"
</IfModule>

# Disable directory browsing
Options -Indexes

# Protect sensitive files
<FilesMatch "^(config\.php|\.env|\.git|\.htaccess)">
    Require all denied
</FilesMatch>
```

### 6. PHP Security Configuration

#### php.ini Recommended Settings
```ini
; Disable dangerous functions
disable_functions = exec,passthru,shell_exec,system,proc_open,popen,curl_exec,curl_multi_exec,parse_ini_file,show_source

; Session security
session.cookie_httponly = 1
session.cookie_secure = 1
session.cookie_samesite = "Strict"
session.use_strict_mode = 1
session.use_only_cookies = 1

; File upload
upload_max_filesize = 100M
post_max_size = 100M
file_uploads = On

; Error handling
display_errors = Off
log_errors = On
error_reporting = E_ALL
error_log = /var/log/php/error.log

; General security
expose_php = Off
allow_url_fopen = Off
allow_url_include = Off
```

### 7. Moodle-Specific Security Settings

```php
// config.php security settings
$CFG->wwwroot = 'https://lms.brainsait.com';
$CFG->dataroot = '/var/moodledata'; // Outside web root
$CFG->directorypermissions = 02777;
$CFG->admin = 'admin';

// Force HTTPS
$CFG->httpswwwroot = 'https://lms.brainsait.com';

// Password policy
$CFG->minpasswordlength = 12;
$CFG->minpassworddigits = 2;
$CFG->minpasswordlower = 2;
$CFG->minpasswordupper = 2;
$CFG->minpasswordnonalnum = 2;
$CFG->maxconsecutiveidentchars = 2;

// Security notifications
$CFG->notifyloginfailures = 5;
$CFG->notifyloginthreshold = 10;

// Session security
$CFG->sessiontimeout = 1800; // 30 minutes
$CFG->sessioncookie = 'BrainSAITSession';
$CFG->sessioncookiedomain = '.brainsait.com';
$CFG->sessioncookiepath = '/';

// Cookie security
$CFG->cookiesecure = true;
$CFG->cookiehttponly = true;

// File permissions
$CFG->filepermissions = 0644;
```

### 8. Network Security
- **Firewall Rules**: Only ports 80, 443, and SSH (custom port) open
- **DDoS Protection**: Cloudflare or similar CDN enabled
- **Rate Limiting**: API rate limiting implemented
- **IP Whitelisting**: Admin panel access restricted to specific IPs (optional)

### 9. Monitoring & Logging
```php
// Enable detailed logging
$CFG->debugdisplay = 0;
$CFG->debug = DEBUG_NORMAL; // Use DEBUG_DEVELOPER only for development
$CFG->perfdebug = 0;
$CFG->debugpageinfo = 0;

// Log file location
$CFG->loginhttps = true;
```

#### Log Monitoring
- Monitor `/var/log/apache2/error.log`
- Monitor `/var/log/php/error.log`
- Monitor Moodle logs in Admin > Reports > Logs
- Set up automated alerts for:
  - Failed login attempts (>5 in 10 minutes)
  - File upload errors
  - Database errors
  - Permission denied errors

### 10. Regular Maintenance

#### Daily Tasks
- [ ] Review security logs
- [ ] Check for suspicious activity
- [ ] Verify backup completion

#### Weekly Tasks
- [ ] Review user accounts and permissions
- [ ] Check for outdated plugins
- [ ] Scan for malware/suspicious files
- [ ] Review file upload logs

#### Monthly Tasks
- [ ] Update Moodle core and plugins
- [ ] Security patch review and application
- [ ] Password policy compliance check
- [ ] Security audit

#### Quarterly Tasks
- [ ] Full security audit
- [ ] Penetration testing
- [ ] Disaster recovery drill
- [ ] Review and update security policies

## Security Checklist for Deployment

### Pre-Deployment
- [ ] All passwords stored in environment variables
- [ ] Database user has minimal required privileges
- [ ] SSL/TLS certificates installed and valid
- [ ] Security headers configured
- [ ] File permissions correctly set (755 for directories, 644 for files)
- [ ] Debug mode disabled
- [ ] Error display disabled
- [ ] All sensitive files excluded from version control
- [ ] Backup system tested and operational

### Post-Deployment
- [ ] Default admin password changed
- [ ] Guest access disabled or restricted
- [ ] MFA enabled for admin accounts
- [ ] Security notifications configured
- [ ] Log monitoring active
- [ ] Firewall rules verified
- [ ] Regular backup schedule confirmed
- [ ] SSL Labs test passed (A+ rating)

## Incident Response Plan

### 1. Detection
- Monitor logs continuously
- Set up automated alerts
- User reports

### 2. Containment
- Isolate affected systems
- Block malicious IPs
- Disable compromised accounts
- Take system snapshot for forensics

### 3. Eradication
- Remove malware/backdoors
- Patch vulnerabilities
- Reset compromised credentials
- Update security configurations

### 4. Recovery
- Restore from clean backups
- Verify system integrity
- Monitor for reinfection
- Gradual service restoration

### 5. Post-Incident
- Document incident details
- Update security measures
- Notify affected parties (if required)
- Conduct lessons learned review

## Compliance

### GDPR Compliance
- Data protection by design
- Right to access
- Right to erasure
- Data portability
- Consent management
- Privacy notices
- Data breach notification (72 hours)

### Healthcare Data
- PHI handling procedures (if applicable)
- Access control for sensitive data
- Audit trails for data access
- Secure data transmission

## Security Tools & Resources

### Recommended Tools
- **Moodle Security Notifications**: Enable in Admin > Security > Notifications
- **ClamAV**: Antivirus scanning
- **Fail2Ban**: Brute force protection
- **ModSecurity**: Web application firewall
- **OSSEC**: Host-based intrusion detection
- **Lynis**: Security auditing tool

### Security Testing
```bash
# Run Lynis security audit
sudo lynis audit system

# Check for outdated packages
composer outdated --direct
npm outdated

# Scan for malware
clamscan -r /var/www/html/lms --infected --remove

# Check SSL configuration
nmap --script ssl-cert,ssl-enum-ciphers -p 443 lms.brainsait.com
```

## Contact & Support

- **Security Team**: security@brainsait.com
- **Admin Team**: admin@brainsait.com
- **Emergency Contact**: +XX XXX XXX XXXX (available 24/7)
- **Moodle Security Tracker**: https://tracker.moodle.org/projects/MDL/issues

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-10-16 | Initial security policy document |

---

**Last Updated**: October 16, 2025  
**Next Review**: January 16, 2026
