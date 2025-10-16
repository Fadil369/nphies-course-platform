# Performance Optimization Guide

## Overview
This guide provides comprehensive performance optimization strategies for the BrainSAIT LMS Academy platform to ensure optimal user experience and system efficiency.

## Table of Contents
1. [Performance Goals](#performance-goals)
2. [Database Optimization](#database-optimization)
3. [Caching Strategies](#caching-strategies)
4. [PHP Optimization](#php-optimization)
5. [Web Server Optimization](#web-server-optimization)
6. [Frontend Optimization](#frontend-optimization)
7. [Monitoring & Profiling](#monitoring--profiling)
8. [Best Practices](#best-practices)

## Performance Goals

### Target Metrics
- **Page Load Time**: < 3 seconds (First Contentful Paint)
- **Time to Interactive**: < 5 seconds
- **Server Response Time**: < 200ms
- **Database Query Time**: < 100ms (average)
- **API Response Time**: < 500ms
- **Concurrent Users**: 500+
- **Uptime**: 99.9%

### Performance Budget
- **HTML/CSS/JS**: < 500KB (compressed)
- **Images**: < 200KB per page
- **Total Page Weight**: < 2MB
- **HTTP Requests**: < 50 per page
- **Database Queries**: < 20 per page

## Database Optimization

### Query Optimization

#### Use Moodle DML Properly
```php
// ❌ BAD: Multiple queries in loop
foreach ($userids as $userid) {
    $user = $DB->get_record('user', ['id' => $userid]);
    // Process user
}

// ✅ GOOD: Single query with IN clause
$users = $DB->get_records_list('user', 'id', $userids);
foreach ($users as $user) {
    // Process user
}
```

#### Avoid N+1 Queries
```php
// ❌ BAD: N+1 queries
$courses = $DB->get_records('course');
foreach ($courses as $course) {
    $enrollments = $DB->count_records('user_enrolments', ['courseid' => $course->id]);
}

// ✅ GOOD: JOIN query
$sql = "SELECT c.*, COUNT(ue.id) as enrollments
        FROM {course} c
        LEFT JOIN {user_enrolments} ue ON ue.courseid = c.id
        GROUP BY c.id";
$courses = $DB->get_records_sql($sql);
```

### Indexing Strategy

#### Essential Indexes
```sql
-- Add indexes for foreign keys
CREATE INDEX idx_course_id ON mdl_course_modules (course);
CREATE INDEX idx_user_id ON mdl_user_enrolments (userid);

-- Composite indexes for common queries
CREATE INDEX idx_course_visible ON mdl_course (visible, sortorder);
CREATE INDEX idx_user_deleted ON mdl_user (deleted, suspended);

-- Covering indexes for frequently accessed columns
CREATE INDEX idx_course_summary ON mdl_course (id, fullname, shortname, visible);
```

#### Index Monitoring
```sql
-- Check unused indexes
SELECT DISTINCT
    i.name AS index_name,
    s.user_seeks + s.user_scans + s.user_lookups AS total_usage
FROM sys.indexes i
INNER JOIN sys.dm_db_index_usage_stats s
    ON i.object_id = s.object_id
    AND i.index_id = s.index_id
WHERE s.database_id = DB_ID()
    AND total_usage = 0
ORDER BY total_usage ASC;
```

### Query Caching

#### Moodle Query Cache
```php
// config.php
$CFG->dbquerycache = true;
$CFG->dbquerycachetime = 120; // seconds
```

### Connection Pooling
```php
// config.php - Database options
$CFG->dboptions = array(
    'dbpersist' => false,
    'dbsocket' => false,
    'dbport' => '3306',
    'connecttimeout' => 10,
    'readonly' => [
        'instance' => [
            [
                'dbhost' => 'replica1.example.com',
                'dbport' => '3306',
            ],
            [
                'dbhost' => 'replica2.example.com',
                'dbport' => '3306',
            ],
        ],
    ],
);
```

## Caching Strategies

### Application-Level Caching (Redis)

#### Configuration
```php
// config.php
$CFG->session_handler_class = '\core\session\redis';
$CFG->session_redis_host = '127.0.0.1';
$CFG->session_redis_port = 6379;
$CFG->session_redis_database = 0;
$CFG->session_redis_prefix = 'brainsait_';
$CFG->session_redis_acquire_lock_timeout = 120;
$CFG->session_redis_lock_expire = 7200;

// MUC (Moodle Universal Cache) with Redis
$CFG->alternative_cache_factory_class = 'cache_factory';
```

#### Cache Stores Configuration
Create `cache/stores.php`:
```php
$stores = [
    'redis_application' => [
        'name' => 'redis_application',
        'plugin' => 'redis',
        'configuration' => [
            'server' => '127.0.0.1:6379',
            'prefix' => 'app_',
            'serializer' => Redis::SERIALIZER_PHP,
        ],
        'features' => 0,
        'modes' => cache_store::MODE_APPLICATION,
        'default' => true,
    ],
    'redis_session' => [
        'name' => 'redis_session',
        'plugin' => 'redis',
        'configuration' => [
            'server' => '127.0.0.1:6379',
            'prefix' => 'sess_',
            'serializer' => Redis::SERIALIZER_PHP,
        ],
        'features' => 0,
        'modes' => cache_store::MODE_SESSION,
        'default' => true,
    ],
];
```

### Page Caching

#### Static Content Caching
```apache
# .htaccess
<IfModule mod_expires.c>
    ExpiresActive On
    
    # Images
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/gif "access plus 1 year"
    ExpiresByType image/webp "access plus 1 year"
    
    # CSS and JavaScript
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
    
    # Fonts
    ExpiresByType font/woff2 "access plus 1 year"
    ExpiresByType font/woff "access plus 1 year"
    
    # Default
    ExpiresDefault "access plus 1 week"
</IfModule>

# Cache-Control headers
<IfModule mod_headers.c>
    <FilesMatch "\.(jpg|jpeg|png|gif|webp)$">
        Header set Cache-Control "max-age=31536000, public"
    </FilesMatch>
    <FilesMatch "\.(css|js)$">
        Header set Cache-Control "max-age=2592000, public"
    </FilesMatch>
</IfModule>
```

### CDN Configuration
```php
// config.php
$CFG->themedir = '/var/www/themes';
$CFG->localcachedir = '/var/cache/moodle';

// Enable CSS and JS optimization
$CFG->yuicomboloading = true;
$CFG->cachejs = true;
```

## PHP Optimization

### OPcache Configuration
```ini
; php.ini
[opcache]
opcache.enable=1
opcache.enable_cli=0
opcache.memory_consumption=256
opcache.interned_strings_buffer=16
opcache.max_accelerated_files=10000
opcache.validate_timestamps=0
opcache.save_comments=1
opcache.fast_shutdown=1
opcache.revalidate_freq=0

; Disable for development
; opcache.validate_timestamps=1
; opcache.revalidate_freq=2
```

### PHP-FPM Configuration
```ini
; /etc/php/8.3/fpm/pool.d/www.conf
[www]
user = www-data
group = www-data
listen = /run/php/php8.3-fpm.sock
listen.owner = www-data
listen.group = www-data

pm = dynamic
pm.max_children = 50
pm.start_servers = 5
pm.min_spare_servers = 5
pm.max_spare_servers = 35
pm.max_requests = 500

; Performance tuning
php_admin_value[memory_limit] = 256M
php_admin_value[max_execution_time] = 300
php_admin_value[upload_max_filesize] = 100M
php_admin_value[post_max_size] = 100M

; Enable slow log
slowlog = /var/log/php-fpm/www-slow.log
request_slowlog_timeout = 10s
```

### Code Optimization Tips
```php
// Use type declarations
function process_data(int $id, string $name): bool {
    // Implementation
}

// Lazy loading
$users = null;
function get_users() {
    global $DB, $users;
    if ($users === null) {
        $users = $DB->get_records('user');
    }
    return $users;
}

// Early returns
function validate_user($user) {
    if (!$user) {
        return false;
    }
    if ($user->deleted) {
        return false;
    }
    return true;
}

// Use array_column for extraction
$userids = array_column($users, 'id');

// Batch operations
$DB->insert_records('table', $records); // Instead of loop with insert_record
```

## Web Server Optimization

### Apache Configuration
```apache
# /etc/apache2/apache2.conf

# MPM Event (recommended)
<IfModule mpm_event_module>
    StartServers             2
    MinSpareThreads          25
    MaxSpareThreads          75
    ThreadLimit              64
    ThreadsPerChild          25
    MaxRequestWorkers        150
    MaxConnectionsPerChild   3000
</IfModule>

# Compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/xml
    AddOutputFilterByType DEFLATE text/css text/javascript
    AddOutputFilterByType DEFLATE application/javascript application/json
    AddOutputFilterByType DEFLATE application/xml application/xhtml+xml
    AddOutputFilterByType DEFLATE image/svg+xml
</IfModule>

# Keep-Alive
KeepAlive On
MaxKeepAliveRequests 100
KeepAliveTimeout 5

# Disable ETags
FileETag None
```

### HTTP/2 Configuration
```apache
# Enable HTTP/2
<VirtualHost *:443>
    Protocols h2 http/1.1
    
    # HTTP/2 push
    <Location />
        Header add Link "</css/main.css>; rel=preload; as=style"
        Header add Link "</js/main.js>; rel=preload; as=script"
    </Location>
</VirtualHost>
```

## Frontend Optimization

### JavaScript Optimization
```javascript
// Defer non-critical JavaScript
<script src="script.js" defer></script>

// Use async for independent scripts
<script src="analytics.js" async></script>

// Minimize DOM manipulation
const fragment = document.createDocumentFragment();
for (let item of items) {
    const li = document.createElement('li');
    li.textContent = item;
    fragment.appendChild(li);
}
list.appendChild(fragment);

// Debounce expensive operations
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Lazy load images
<img src="placeholder.jpg" data-src="actual-image.jpg" loading="lazy">
```

### CSS Optimization
```css
/* Critical CSS inline in <head> */
/* Above-the-fold styles only */

/* Use efficient selectors */
.class {} /* Good */
#id {}    /* Good */
div.class {} /* Avoid */
div div div {} /* Avoid */

/* Minimize reflows */
.element {
    transform: translateX(10px); /* Better than left: 10px */
    will-change: transform; /* For animations */
}

/* Use CSS containment */
.card {
    contain: layout style paint;
}
```

### Image Optimization
```bash
# Optimize images
sudo apt install jpegoptim optipng

# JPEG optimization
jpegoptim --max=85 --strip-all *.jpg

# PNG optimization
optipng -o7 *.png

# Convert to WebP
for img in *.jpg; do
    cwebp -q 85 "$img" -o "${img%.jpg}.webp"
done
```

### Resource Hints
```html
<!-- DNS prefetch -->
<link rel="dns-prefetch" href="//cdn.example.com">

<!-- Preconnect -->
<link rel="preconnect" href="https://nphies.sa">

<!-- Preload critical resources -->
<link rel="preload" href="/css/critical.css" as="style">
<link rel="preload" href="/js/main.js" as="script">

<!-- Prefetch next page -->
<link rel="prefetch" href="/next-page.html">
```

## Monitoring & Profiling

### Performance Monitoring Tools

#### New Relic APM
```php
// config.php
if (extension_loaded('newrelic')) {
    newrelic_set_appname('BrainSAIT LMS');
}
```

#### Query Profiling
```php
// Enable query debugging (development only)
$CFG->debug = DEBUG_DEVELOPER;
$CFG->debugdisplay = 1;
$CFG->perfdebug = 15;
$CFG->debugpageinfo = 1;
```

#### Slow Query Log
```sql
-- MySQL configuration
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;
SET GLOBAL slow_query_log_file = '/var/log/mysql/slow-query.log';
```

### Performance Testing

#### Load Testing with Apache Bench
```bash
# Test homepage
ab -n 1000 -c 10 https://lms.brainsait.com/

# Test with authentication
ab -n 100 -c 5 -C "MoodleSession=xxxxx" https://lms.brainsait.com/my/
```

#### Stress Testing with siege
```bash
# Install siege
sudo apt install siege

# Run stress test
siege -c 50 -t 60S https://lms.brainsait.com/

# Test specific URLs
siege -c 25 -r 100 -f urls.txt
```

## Best Practices

### Development
1. Profile code during development
2. Use XDebug for profiling (development only)
3. Test with production-like data volumes
4. Monitor slow queries
5. Use browser developer tools

### Code Review
1. Check for N+1 queries
2. Verify caching is used
3. Review database indexes
4. Check for memory leaks
5. Validate resource cleanup

### Deployment
1. Clear all caches after deployment
2. Warm up OPcache
3. Test performance in production
4. Monitor error rates
5. Check resource utilization

### Maintenance
1. Regular database optimization
2. Review slow query logs weekly
3. Monitor cache hit rates
4. Update indexes based on query patterns
5. Archive old data

### Quick Wins
```bash
# Enable OPcache
sudo phpenmod opcache

# Restart services
sudo systemctl restart php8.3-fpm apache2

# Clear Moodle caches
sudo -u www-data php admin/cli/purge_caches.php

# Optimize database tables
mysqlcheck -u root -p --optimize brainsait_lms

# Clear Redis cache
redis-cli FLUSHDB

# Check Redis stats
redis-cli INFO stats
```

## Performance Checklist

### Infrastructure
- [ ] OPcache enabled and configured
- [ ] Redis/Memcached for sessions
- [ ] Database query cache enabled
- [ ] HTTP/2 enabled
- [ ] Gzip/Brotli compression enabled
- [ ] CDN configured for static assets
- [ ] Keep-Alive enabled

### Database
- [ ] Indexes on foreign keys
- [ ] Composite indexes for common queries
- [ ] Query cache enabled
- [ ] Connection pooling configured
- [ ] Slow query log monitored
- [ ] Regular ANALYZE TABLE

### Application
- [ ] Moodle caching enabled
- [ ] JavaScript minified and combined
- [ ] CSS minified and combined
- [ ] Images optimized
- [ ] Lazy loading implemented
- [ ] Critical CSS inline
- [ ] Defer non-critical JavaScript

### Monitoring
- [ ] APM tool configured
- [ ] Slow query alerts
- [ ] Error rate monitoring
- [ ] Resource utilization tracking
- [ ] User experience metrics
- [ ] Regular performance audits

## Troubleshooting

### High CPU Usage
```bash
# Check Apache processes
top -c -u www-data

# Check PHP-FPM status
sudo systemctl status php8.3-fpm

# Restart services if needed
sudo systemctl restart apache2 php8.3-fpm
```

### High Memory Usage
```bash
# Check memory usage
free -h

# Check for memory leaks
valgrind --leak-check=full php script.php

# Optimize PHP-FPM pool
nano /etc/php/8.3/fpm/pool.d/www.conf
```

### Slow Database Queries
```sql
-- Show running queries
SHOW PROCESSLIST;

-- Kill slow query
KILL QUERY 12345;

-- Analyze slow queries
mysqldumpslow -s t -t 10 /var/log/mysql/slow-query.log
```

## Resources
- [Moodle Performance Docs](https://docs.moodle.org/en/Performance)
- [PHP Performance Tips](https://www.php.net/manual/en/performance.php)
- [MySQL Performance](https://dev.mysql.com/doc/refman/8.0/en/optimization.html)
- [WebPageTest](https://www.webpagetest.org/)
- [Google PageSpeed Insights](https://pagespeed.web.dev/)

---

**Last Updated**: October 16, 2025  
**Version**: 1.0
