# Deployment Guide - BrainSAIT LMS Academy

## Overview
This guide provides comprehensive instructions for deploying the NPHIES Course Platform to production.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Server Setup](#server-setup)
3. [Database Setup](#database-setup)
4. [Application Installation](#application-installation)
5. [Configuration](#configuration)
6. [Web Server Configuration](#web-server-configuration)
7. [Security Hardening](#security-hardening)
8. [Performance Optimization](#performance-optimization)
9. [Backup Configuration](#backup-configuration)
10. [Monitoring Setup](#monitoring-setup)
11. [Post-Deployment Checklist](#post-deployment-checklist)

## Prerequisites

### System Requirements
- **OS**: Ubuntu 22.04 LTS or later
- **CPU**: Minimum 4 cores (8+ recommended for production)
- **RAM**: Minimum 8GB (16GB+ recommended)
- **Storage**: Minimum 100GB SSD
- **Network**: Static IP address, firewall access

### Software Requirements
- PHP 8.3 or later
- MySQL 8.0 or MariaDB 10.6+
- Apache 2.4 or Nginx
- Git
- Composer
- Node.js 22.11.0 or later
- SSL Certificate

## Server Setup

### 1. Update System Packages
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y software-properties-common
```

### 2. Install PHP 8.3
```bash
sudo add-apt-repository ppa:ondrej/php -y
sudo apt update
sudo apt install -y php8.3 php8.3-cli php8.3-fpm php8.3-common \
    php8.3-mysql php8.3-zip php8.3-gd php8.3-mbstring php8.3-curl \
    php8.3-xml php8.3-bcmath php8.3-soap php8.3-intl php8.3-readline \
    php8.3-ldap php8.3-msgpack php8.3-igbinary php8.3-redis \
    php8.3-memcached php8.3-pcov php8.3-xdebug
```

### 3. Install MySQL 8.0
```bash
sudo apt install -y mysql-server mysql-client
sudo mysql_secure_installation
```

### 4. Install Apache
```bash
sudo apt install -y apache2
sudo a2enmod rewrite headers ssl
```

### 5. Install Additional Tools
```bash
# Git
sudo apt install -y git

# Composer
curl -sS https://getcomposer.org/installer | sudo php -- --install-dir=/usr/local/bin --filename=composer

# Node.js & NPM
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# ClamAV (Antivirus)
sudo apt install -y clamav clamav-daemon
sudo freshclam
sudo systemctl start clamav-daemon
```

## Database Setup

### 1. Create Database and User
```bash
sudo mysql -u root -p
```

```sql
-- Create database
CREATE DATABASE brainsait_lms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create user with strong password
CREATE USER 'lms_user'@'localhost' IDENTIFIED BY 'SECURE_PASSWORD_HERE';

-- Grant privileges
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, DROP, INDEX, ALTER, 
      CREATE TEMPORARY TABLES, LOCK TABLES 
      ON brainsait_lms.* TO 'lms_user'@'localhost';

-- Apply changes
FLUSH PRIVILEGES;
EXIT;
```

### 2. Configure MySQL
Edit `/etc/mysql/mysql.conf.d/mysqld.cnf`:
```ini
[mysqld]
# Performance
innodb_buffer_pool_size = 2G
innodb_log_file_size = 512M
innodb_flush_log_at_trx_commit = 2
innodb_flush_method = O_DIRECT
max_connections = 200

# Character set
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci

# Security
bind-address = 127.0.0.1
local-infile = 0
```

Restart MySQL:
```bash
sudo systemctl restart mysql
```

## Application Installation

### 1. Create Directory Structure
```bash
# Create web root
sudo mkdir -p /var/www/lms.brainsait.com

# Create data directory (outside web root)
sudo mkdir -p /var/moodledata

# Set ownership
sudo chown -R www-data:www-data /var/www/lms.brainsait.com
sudo chown -R www-data:www-data /var/moodledata

# Set permissions
sudo chmod -R 755 /var/www/lms.brainsait.com
sudo chmod -R 770 /var/moodledata
```

### 2. Clone Repository
```bash
cd /var/www/lms.brainsait.com
sudo -u www-data git clone https://github.com/Fadil369/nphies-course-platform.git .
```

### 3. Install Dependencies
```bash
# Composer dependencies
sudo -u www-data composer install --no-dev --optimize-autoloader

# NPM dependencies (if needed for custom themes)
sudo -u www-data npm ci --production
```

## Configuration

### 1. Create config.php
```bash
sudo -u www-data cp config-dist.php config.php
sudo -u www-data nano config.php
```

### 2. Configure config.php
```php
<?php
unset($CFG);
global $CFG;
$CFG = new stdClass();

// Database configuration
$CFG->dbtype    = 'mysqli';
$CFG->dblibrary = 'native';
$CFG->dbhost    = 'localhost';
$CFG->dbname    = 'brainsait_lms';
$CFG->dbuser    = 'lms_user';
$CFG->dbpass    = getenv('DB_PASSWORD'); // Use environment variable
$CFG->prefix    = 'mdl_';
$CFG->dboptions = array(
    'dbpersist' => false,
    'dbsocket'  => false,
    'dbport'    => '3306',
    'connecttimeout' => 10,
);

// Site configuration
$CFG->wwwroot   = 'https://lms.brainsait.com';
$CFG->dataroot  = '/var/moodledata';
$CFG->directorypermissions = 02777;
$CFG->admin = 'admin';

// Force HTTPS
$CFG->httpswwwroot = 'https://lms.brainsait.com';

// Performance
$CFG->cachedir = '/var/cache/moodle';

// Session configuration
$CFG->sessiontimeout = 1800; // 30 minutes
$CFG->sessioncookie = 'BrainSAITSession';
$CFG->sessioncookiepath = '/';

// Security settings
$CFG->cookiesecure = true;
$CFG->cookiehttponly = true;

// Password policy
$CFG->minpasswordlength = 12;
$CFG->minpassworddigits = 2;
$CFG->minpasswordlower = 2;
$CFG->minpasswordupper = 2;
$CFG->minpasswordnonalnum = 2;

// Debugging (production settings)
$CFG->debug = 0;
$CFG->debugdisplay = 0;
$CFG->debugpageinfo = 0;
$CFG->perfdebug = 0;
$CFG->debugstringids = 0;

require_once(__DIR__ . '/lib/setup.php');
```

### 3. Set Environment Variables
Create `/etc/environment`:
```bash
# Database credentials
DB_PASSWORD="your_secure_password_here"

# Admin credentials
ADMIN_PASSWORD="admin_secure_password_here"
```

Apply environment variables:
```bash
source /etc/environment
```

## Web Server Configuration

### Apache Configuration

#### 1. Create Virtual Host
Create `/etc/apache2/sites-available/lms.brainsait.com.conf`:
```apache
<VirtualHost *:80>
    ServerName lms.brainsait.com
    ServerAlias www.lms.brainsait.com
    
    # Redirect all HTTP to HTTPS
    Redirect permanent / https://lms.brainsait.com/
</VirtualHost>

<VirtualHost *:443>
    ServerName lms.brainsait.com
    ServerAlias www.lms.brainsait.com
    ServerAdmin admin@brainsait.com
    
    DocumentRoot /var/www/lms.brainsait.com
    
    # SSL Configuration
    SSLEngine on
    SSLCertificateFile /etc/ssl/certs/lms.brainsait.com.crt
    SSLCertificateKeyFile /etc/ssl/private/lms.brainsait.com.key
    SSLCertificateChainFile /etc/ssl/certs/ca-bundle.crt
    
    # SSL Security
    SSLProtocol all -SSLv2 -SSLv3 -TLSv1 -TLSv1.1
    SSLCipherSuite ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384
    SSLHonorCipherOrder on
    SSLCompression off
    
    # Security Headers
    <IfModule mod_headers.c>
        Header always set X-Frame-Options "SAMEORIGIN"
        Header always set X-Content-Type-Options "nosniff"
        Header always set X-XSS-Protection "1; mode=block"
        Header always set Referrer-Policy "strict-origin-when-cross-origin"
        Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
        Header always set Permissions-Policy "geolocation=(), microphone=(), camera=()"
    </IfModule>
    
    # Directory Configuration
    <Directory /var/www/lms.brainsait.com>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
        
        # PHP Configuration
        php_value upload_max_filesize 100M
        php_value post_max_size 100M
        php_value max_execution_time 300
        php_value memory_limit 256M
    </Directory>
    
    # Logging
    ErrorLog ${APACHE_LOG_DIR}/lms.brainsait.com-error.log
    CustomLog ${APACHE_LOG_DIR}/lms.brainsait.com-access.log combined
    
    # Compression
    <IfModule mod_deflate.c>
        AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript
    </IfModule>
</VirtualHost>
```

#### 2. Enable Site and Restart Apache
```bash
sudo a2ensite lms.brainsait.com.conf
sudo a2dissite 000-default.conf
sudo apache2ctl configtest
sudo systemctl restart apache2
```

### PHP Configuration

Edit `/etc/php/8.3/apache2/php.ini`:
```ini
; Performance
memory_limit = 256M
max_execution_time = 300
max_input_time = 300
max_input_vars = 5000

; File uploads
upload_max_filesize = 100M
post_max_size = 100M
file_uploads = On

; Security
expose_php = Off
allow_url_fopen = On
allow_url_include = Off
display_errors = Off
display_startup_errors = Off
log_errors = On
error_log = /var/log/php/error.log

; Session
session.cookie_httponly = 1
session.cookie_secure = 1
session.cookie_samesite = "Strict"
session.use_strict_mode = 1
session.use_only_cookies = 1

; OPcache
opcache.enable = 1
opcache.memory_consumption = 256
opcache.interned_strings_buffer = 16
opcache.max_accelerated_files = 10000
opcache.validate_timestamps = 0
opcache.save_comments = 1
opcache.fast_shutdown = 1
```

Restart Apache:
```bash
sudo systemctl restart apache2
```

## Security Hardening

### 1. Configure Firewall
```bash
# Install UFW
sudo apt install -y ufw

# Default policies
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Allow SSH (change 22 to your custom port if configured)
sudo ufw allow 22/tcp

# Allow HTTP/HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable
sudo ufw status
```

### 2. Install Fail2Ban
```bash
sudo apt install -y fail2ban

# Create local configuration
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
sudo nano /etc/fail2ban/jail.local
```

Configure `/etc/fail2ban/jail.local`:
```ini
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5
destemail = admin@brainsait.com
sendername = Fail2Ban

[sshd]
enabled = true
port = ssh
logpath = /var/log/auth.log

[apache-auth]
enabled = true
port = http,https
logpath = /var/log/apache2/*error.log

[apache-badbots]
enabled = true
port = http,https
logpath = /var/log/apache2/*access.log
```

Start Fail2Ban:
```bash
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 3. Install ModSecurity (WAF)
```bash
sudo apt install -y libapache2-mod-security2
sudo a2enmod security2
sudo cp /etc/modsecurity/modsecurity.conf-recommended /etc/modsecurity/modsecurity.conf
sudo nano /etc/modsecurity/modsecurity.conf
```

Enable ModSecurity:
```
SecRuleEngine On
```

Restart Apache:
```bash
sudo systemctl restart apache2
```

## Performance Optimization

### 1. Configure Caching
Create `/var/cache/moodle`:
```bash
sudo mkdir -p /var/cache/moodle
sudo chown -R www-data:www-data /var/cache/moodle
sudo chmod -R 755 /var/cache/moodle
```

### 2. Install Redis
```bash
sudo apt install -y redis-server
sudo systemctl enable redis-server
sudo systemctl start redis-server
```

Add to config.php:
```php
// Cache configuration
$CFG->session_handler_class = '\core\session\redis';
$CFG->session_redis_host = '127.0.0.1';
$CFG->session_redis_port = 6379;
$CFG->session_redis_database = 0;
$CFG->session_redis_prefix = 'brainsait_';
```

### 3. Configure Memcached (Optional)
```bash
sudo apt install -y memcached
sudo systemctl enable memcached
sudo systemctl start memcached
```

## Backup Configuration

### 1. Create Backup Script
Create `/usr/local/bin/backup-lms.sh`:
```bash
#!/bin/bash

# Configuration
BACKUP_DIR="/var/backups/brainsait"
DB_NAME="brainsait_lms"
DB_USER="lms_user"
DB_PASS="$DB_PASSWORD"
MOODLE_DIR="/var/www/lms.brainsait.com"
MOODLE_DATA="/var/moodledata"
RETENTION_DAYS=30

# Create backup directory
mkdir -p $BACKUP_DIR
cd $BACKUP_DIR

# Date stamp
DATE=$(date +%Y%m%d_%H%M%S)

# Database backup
echo "Backing up database..."
mysqldump -u$DB_USER -p$DB_PASS $DB_NAME | gzip > db_backup_$DATE.sql.gz

# Files backup
echo "Backing up Moodle files..."
tar -czf moodle_files_$DATE.tar.gz $MOODLE_DIR

# Data backup
echo "Backing up Moodle data..."
tar -czf moodle_data_$DATE.tar.gz $MOODLE_DATA

# Remove old backups
echo "Removing old backups..."
find $BACKUP_DIR -name "*.gz" -mtime +$RETENTION_DAYS -delete

echo "Backup completed: $DATE"
```

Make executable:
```bash
sudo chmod +x /usr/local/bin/backup-lms.sh
```

### 2. Schedule Automated Backups
```bash
sudo crontab -e
```

Add:
```
# Daily backup at 2 AM
0 2 * * * /usr/local/bin/backup-lms.sh >> /var/log/lms-backup.log 2>&1
```

## Monitoring Setup

### 1. Install Monitoring Tools
```bash
sudo apt install -y htop iotop nethogs
```

### 2. Configure Log Rotation
Create `/etc/logrotate.d/moodle`:
```
/var/log/apache2/lms.brainsait.com*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data adm
    sharedscripts
    postrotate
        systemctl reload apache2 > /dev/null 2>&1 || true
    endscript
}
```

### 3. Set Up Health Monitoring
Create health check script `/usr/local/bin/health-check.sh`:
```bash
#!/bin/bash

# Check Apache
if ! systemctl is-active --quiet apache2; then
    echo "Apache is down!" | mail -s "Alert: Apache Down" admin@brainsait.com
    systemctl restart apache2
fi

# Check MySQL
if ! systemctl is-active --quiet mysql; then
    echo "MySQL is down!" | mail -s "Alert: MySQL Down" admin@brainsait.com
    systemctl restart mysql
fi

# Check disk space
DISK_USAGE=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
if [ $DISK_USAGE -gt 90 ]; then
    echo "Disk usage is at ${DISK_USAGE}%" | mail -s "Alert: High Disk Usage" admin@brainsait.com
fi
```

Schedule health checks:
```bash
sudo chmod +x /usr/local/bin/health-check.sh
sudo crontab -e
```

Add:
```
# Health check every 5 minutes
*/5 * * * * /usr/local/bin/health-check.sh
```

## Post-Deployment Checklist

### Initial Setup
- [ ] Access https://lms.brainsait.com and complete Moodle installation wizard
- [ ] Change default admin password
- [ ] Configure site settings (timezone, language, etc.)
- [ ] Enable MFA for admin account
- [ ] Set up email configuration (SMTP)
- [ ] Configure cron job for Moodle
- [ ] Test file uploads
- [ ] Test course creation
- [ ] Configure backup settings in Moodle admin panel

### Security Verification
- [ ] SSL certificate valid and A+ rating on SSL Labs
- [ ] Security headers present (check with securityheaders.com)
- [ ] Firewall rules active
- [ ] Fail2Ban running and monitoring
- [ ] ModSecurity enabled
- [ ] File permissions correct (755/644)
- [ ] Database user has minimal privileges
- [ ] Debug mode disabled
- [ ] Error display disabled
- [ ] All passwords in environment variables

### Performance Testing
- [ ] Page load time < 3 seconds
- [ ] Database query optimization verified
- [ ] OPcache working
- [ ] Redis/Memcached working
- [ ] Static file compression enabled
- [ ] Browser caching configured

### Monitoring & Backup
- [ ] Automated backups running
- [ ] Backup restoration tested
- [ ] Log rotation configured
- [ ] Health checks active
- [ ] Email notifications working
- [ ] Monitoring dashboard accessible

### Moodle Configuration
```bash
# Add Moodle cron job
sudo crontab -e -u www-data
```

Add:
```
*/1 * * * * /usr/bin/php /var/www/lms.brainsait.com/admin/cli/cron.php > /dev/null 2>&1
```

## Troubleshooting

### Common Issues

#### 1. Permission Errors
```bash
sudo chown -R www-data:www-data /var/www/lms.brainsait.com
sudo chown -R www-data:www-data /var/moodledata
sudo chmod -R 755 /var/www/lms.brainsait.com
sudo chmod -R 770 /var/moodledata
```

#### 2. Database Connection Issues
```bash
# Test database connection
mysql -u lms_user -p brainsait_lms
```

#### 3. PHP Memory Issues
Edit php.ini and increase:
```ini
memory_limit = 512M
```

#### 4. Slow Performance
```bash
# Clear Moodle cache
sudo -u www-data php /var/www/lms.brainsait.com/admin/cli/purge_caches.php

# Restart services
sudo systemctl restart apache2 mysql redis-server
```

## Rollback Procedure

### 1. Restore Database
```bash
gunzip < /var/backups/brainsait/db_backup_TIMESTAMP.sql.gz | mysql -u lms_user -p brainsait_lms
```

### 2. Restore Files
```bash
cd /var/www
tar -xzf /var/backups/brainsait/moodle_files_TIMESTAMP.tar.gz
tar -xzf /var/backups/brainsait/moodle_data_TIMESTAMP.tar.gz
```

### 3. Fix Permissions
```bash
sudo chown -R www-data:www-data /var/www/lms.brainsait.com
sudo chown -R www-data:www-data /var/moodledata
```

## Support & Maintenance

- **Deployment Support**: admin@brainsait.com
- **Security Issues**: security@brainsait.com
- **Documentation**: https://github.com/Fadil369/nphies-course-platform
- **Moodle Docs**: https://docs.moodle.org/

---

**Last Updated**: October 16, 2025  
**Version**: 1.0  
**Maintained by**: BrainSAIT IT Team
