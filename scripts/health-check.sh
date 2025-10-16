#!/bin/bash
################################################################################
# Health Check Script for BrainSAIT LMS Academy
# 
# This script checks the health of various system components
# Usage: ./health-check.sh
################################################################################

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
ADMIN_EMAIL="${ADMIN_EMAIL:-admin@brainsait.com}"
SITE_URL="${SITE_URL:-https://lms.brainsait.com}"
DISK_THRESHOLD=90
MEMORY_THRESHOLD=90
CPU_THRESHOLD=90

echo "=================================================="
echo "BrainSAIT LMS Academy - Health Check"
echo "Time: $(date)"
echo "=================================================="
echo ""

# Track overall status
OVERALL_STATUS=0

# Function to print status
print_status() {
    local status=$1
    local message=$2
    
    if [ "$status" -eq 0 ]; then
        echo -e "${GREEN}✓${NC} $message"
    else
        echo -e "${RED}✗${NC} $message"
        OVERALL_STATUS=1
    fi
}

# Function to print warning
print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# 1. Check Apache
echo "1. Checking Apache..."
if systemctl is-active --quiet apache2; then
    print_status 0 "Apache is running"
else
    print_status 1 "Apache is NOT running"
    echo "   Attempting to restart..."
    systemctl restart apache2 2>/dev/null && print_status 0 "Apache restarted successfully" || print_status 1 "Failed to restart Apache"
fi
echo ""

# 2. Check MySQL
echo "2. Checking MySQL..."
if systemctl is-active --quiet mysql; then
    print_status 0 "MySQL is running"
    
    # Check MySQL connection
    if mysql -e "SELECT 1" > /dev/null 2>&1; then
        print_status 0 "MySQL connection successful"
    else
        print_status 1 "MySQL connection failed"
    fi
else
    print_status 1 "MySQL is NOT running"
    echo "   Attempting to restart..."
    systemctl restart mysql 2>/dev/null && print_status 0 "MySQL restarted successfully" || print_status 1 "Failed to restart MySQL"
fi
echo ""

# 3. Check PHP-FPM
echo "3. Checking PHP-FPM..."
if systemctl is-active --quiet php8.3-fpm 2>/dev/null; then
    print_status 0 "PHP-FPM is running"
else
    print_status 1 "PHP-FPM is NOT running"
    echo "   Attempting to restart..."
    systemctl restart php8.3-fpm 2>/dev/null && print_status 0 "PHP-FPM restarted successfully" || print_status 1 "Failed to restart PHP-FPM"
fi
echo ""

# 4. Check Redis
echo "4. Checking Redis..."
if systemctl is-active --quiet redis-server 2>/dev/null; then
    print_status 0 "Redis is running"
    
    # Check Redis connection
    if redis-cli ping > /dev/null 2>&1; then
        print_status 0 "Redis connection successful"
    else
        print_status 1 "Redis connection failed"
    fi
else
    print_warning "Redis is NOT running (optional service)"
fi
echo ""

# 5. Check Disk Space
echo "5. Checking Disk Space..."
DISK_USAGE=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
if [ "$DISK_USAGE" -lt "$DISK_THRESHOLD" ]; then
    print_status 0 "Disk usage: ${DISK_USAGE}%"
else
    print_status 1 "Disk usage: ${DISK_USAGE}% (threshold: ${DISK_THRESHOLD}%)"
    echo "   Consider cleaning up old files or expanding storage"
fi
echo ""

# 6. Check Memory Usage
echo "6. Checking Memory Usage..."
MEMORY_USAGE=$(free | awk '/Mem:/ {printf "%.0f", ($3/$2) * 100}')
if [ "$MEMORY_USAGE" -lt "$MEMORY_THRESHOLD" ]; then
    print_status 0 "Memory usage: ${MEMORY_USAGE}%"
else
    print_status 1 "Memory usage: ${MEMORY_USAGE}% (threshold: ${MEMORY_THRESHOLD}%)"
    echo "   Consider increasing RAM or optimizing applications"
fi
echo ""

# 7. Check CPU Usage
echo "7. Checking CPU Usage..."
CPU_USAGE=$(top -bn1 | grep "Cpu(s)" | sed "s/.*, *\([0-9.]*\)%* id.*/\1/" | awk '{print 100 - $1}')
CPU_USAGE_INT=${CPU_USAGE%.*}
if [ "$CPU_USAGE_INT" -lt "$CPU_THRESHOLD" ]; then
    print_status 0 "CPU usage: ${CPU_USAGE}%"
else
    print_status 1 "CPU usage: ${CPU_USAGE}% (threshold: ${CPU_THRESHOLD}%)"
    echo "   High CPU usage detected, investigate processes"
fi
echo ""

# 8. Check Website Availability
echo "8. Checking Website Availability..."
HTTP_CODE=$(curl -o /dev/null -s -w "%{http_code}" "$SITE_URL" 2>/dev/null || echo "000")
if [ "$HTTP_CODE" = "200" ]; then
    print_status 0 "Website is accessible (HTTP $HTTP_CODE)"
else
    print_status 1 "Website returned HTTP $HTTP_CODE"
fi
echo ""

# 9. Check SSL Certificate
echo "9. Checking SSL Certificate..."
if command -v openssl > /dev/null; then
    CERT_EXPIRY=$(echo | openssl s_client -servername lms.brainsait.com -connect lms.brainsait.com:443 2>/dev/null | openssl x509 -noout -enddate 2>/dev/null | cut -d= -f2)
    if [ -n "$CERT_EXPIRY" ]; then
        EXPIRY_EPOCH=$(date -d "$CERT_EXPIRY" +%s 2>/dev/null || echo 0)
        CURRENT_EPOCH=$(date +%s)
        DAYS_LEFT=$(( ($EXPIRY_EPOCH - $CURRENT_EPOCH) / 86400 ))
        
        if [ "$DAYS_LEFT" -gt 30 ]; then
            print_status 0 "SSL certificate valid ($DAYS_LEFT days remaining)"
        elif [ "$DAYS_LEFT" -gt 0 ]; then
            print_warning "SSL certificate expires in $DAYS_LEFT days"
        else
            print_status 1 "SSL certificate has expired"
        fi
    else
        print_warning "Could not verify SSL certificate"
    fi
else
    print_warning "OpenSSL not installed, skipping SSL check"
fi
echo ""

# 10. Check Moodle Data Directory
echo "10. Checking Moodle Data Directory..."
if [ -d "/var/moodledata" ]; then
    if [ -w "/var/moodledata" ]; then
        print_status 0 "Moodle data directory is writable"
        
        # Check directory size
        DATA_SIZE=$(du -sh /var/moodledata 2>/dev/null | cut -f1)
        echo "   Directory size: $DATA_SIZE"
    else
        print_status 1 "Moodle data directory is NOT writable"
    fi
else
    print_status 1 "Moodle data directory does not exist"
fi
echo ""

# 11. Check Error Logs
echo "11. Checking Recent Error Logs..."
if [ -f "/var/log/apache2/lms.brainsait.com-error.log" ]; then
    ERROR_COUNT=$(grep -c "error" /var/log/apache2/lms.brainsait.com-error.log 2>/dev/null | tail -100 || echo 0)
    if [ "$ERROR_COUNT" -gt 100 ]; then
        print_warning "Found $ERROR_COUNT errors in recent logs"
    else
        print_status 0 "Error log looks clean ($ERROR_COUNT recent errors)"
    fi
else
    print_warning "Apache error log not found"
fi
echo ""

# 12. Check Backup Status
echo "12. Checking Backup Status..."
BACKUP_DIR="/var/backups/brainsait"
if [ -d "$BACKUP_DIR" ]; then
    LATEST_BACKUP=$(ls -t "$BACKUP_DIR"/db_backup_*.sql.gz 2>/dev/null | head -1)
    if [ -n "$LATEST_BACKUP" ]; then
        BACKUP_AGE=$(( ($(date +%s) - $(stat -c %Y "$LATEST_BACKUP")) / 86400 ))
        if [ "$BACKUP_AGE" -le 1 ]; then
            print_status 0 "Latest backup is $BACKUP_AGE day(s) old"
        else
            print_warning "Latest backup is $BACKUP_AGE day(s) old"
        fi
    else
        print_status 1 "No backups found in $BACKUP_DIR"
    fi
else
    print_status 1 "Backup directory not found"
fi
echo ""

# Summary
echo "=================================================="
if [ "$OVERALL_STATUS" -eq 0 ]; then
    echo -e "${GREEN}Health Check: PASSED${NC}"
else
    echo -e "${RED}Health Check: FAILED${NC}"
    echo "Please review the issues above and take appropriate action."
    
    # Send email notification (if mailutils is installed)
    if command -v mail > /dev/null; then
        echo "Health check failed. Please review system status." | mail -s "BrainSAIT LMS Health Check Alert" "$ADMIN_EMAIL"
    fi
fi
echo "=================================================="

exit $OVERALL_STATUS
