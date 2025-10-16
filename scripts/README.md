# BrainSAIT LMS Academy - Utility Scripts

This directory contains utility scripts for managing, monitoring, and maintaining the BrainSAIT LMS Academy platform.

## Available Scripts

### 1. health-check.sh
Comprehensive health check script that monitors system components.

**Usage:**
```bash
sudo ./health-check.sh
```

**Checks:**
- Apache web server status
- MySQL database status
- PHP-FPM status
- Redis cache status
- Disk space usage
- Memory usage
- CPU usage
- Website availability
- SSL certificate validity
- Moodle data directory
- Error logs
- Backup status

**Exit Codes:**
- `0` - All checks passed
- `1` - One or more checks failed

**Scheduling:**
Add to crontab for automated monitoring:
```bash
# Run health check every 5 minutes
*/5 * * * * /var/www/lms.brainsait.com/scripts/health-check.sh
```

---

### 2. backup.sh
Automated backup script for database, Moodle files, and data.

**Usage:**
```bash
# Full backup (default)
sudo ./backup.sh

# Database only
sudo ./backup.sh --db-only

# Files only
sudo ./backup.sh --files-only
```

**Features:**
- Database backup with compression
- Moodle files backup (excluding vendor, node_modules)
- Moodle data backup (excluding cache, temp)
- Automatic cleanup of old backups
- Backup manifest generation
- Email notifications

**Configuration:**
Set environment variables in `.env`:
```bash
BACKUP_DIR=/var/backups/brainsait
DB_NAME=brainsait_lms
DB_USER=lms_user
DB_PASSWORD=your_password
BACKUP_RETENTION_DAYS=30
```

**Scheduling:**
Add to crontab for daily backups:
```bash
# Daily backup at 2 AM
0 2 * * * /var/www/lms.brainsait.com/scripts/backup.sh --full
```

**Backup Location:**
Default: `/var/backups/brainsait/`

**File Naming:**
- `db_backup_YYYYMMDD_HHMMSS.sql.gz`
- `moodle_files_YYYYMMDD_HHMMSS.tar.gz`
- `moodle_data_YYYYMMDD_HHMMSS.tar.gz`
- `manifest_YYYYMMDD_HHMMSS.txt`

---

### 3. optimize-database.sh
Database optimization and maintenance script.

**Usage:**
```bash
sudo ./optimize-database.sh
```

**Features:**
- Database size analysis
- Identify largest tables
- Check for tables without primary keys
- Index usage analysis
- Table optimization
- Table analysis
- Fragmentation detection
- InnoDB buffer pool status
- Old log cleanup (90+ days)
- Statistics update

**When to Run:**
- Weekly for routine maintenance
- After large data imports
- When experiencing slow performance
- Before major system updates

**Scheduling:**
Add to crontab for weekly optimization:
```bash
# Weekly optimization on Sunday at 3 AM
0 3 * * 0 /var/www/lms.brainsait.com/scripts/optimize-database.sh
```

---

## Installation

### 1. Set Environment Variables
Copy `.env.example` to `.env` and configure:
```bash
cd /var/www/lms.brainsait.com
cp .env.example .env
nano .env
```

### 2. Make Scripts Executable
```bash
chmod +x scripts/*.sh
```

### 3. Test Scripts
```bash
# Test health check
sudo ./scripts/health-check.sh

# Test backup (without scheduling)
sudo ./scripts/backup.sh --db-only

# Test database optimization
sudo ./scripts/optimize-database.sh
```

### 4. Set Up Cron Jobs
```bash
# Edit crontab as root
sudo crontab -e

# Add the following lines:
# Health check every 5 minutes
*/5 * * * * /var/www/lms.brainsait.com/scripts/health-check.sh >> /var/log/brainsait-health.log 2>&1

# Daily backup at 2 AM
0 2 * * * /var/www/lms.brainsait.com/scripts/backup.sh --full >> /var/log/brainsait-backup.log 2>&1

# Weekly database optimization on Sunday at 3 AM
0 3 * * 0 /var/www/lms.brainsait.com/scripts/optimize-database.sh >> /var/log/brainsait-db-optimization.log 2>&1
```

## Log Files

Scripts write to the following log files:
- `/var/log/brainsait-health.log` - Health check logs
- `/var/log/brainsait-backup.log` - Backup operation logs
- `/var/log/brainsait-db-optimization.log` - Database optimization logs

### View Logs
```bash
# Health check logs
tail -f /var/log/brainsait-health.log

# Backup logs
tail -f /var/log/brainsait-backup.log

# Database optimization logs
tail -f /var/log/brainsait-db-optimization.log
```

## Email Notifications

To enable email notifications, install mailutils:
```bash
sudo apt install mailutils
```

Configure mail server in `/etc/postfix/main.cf` or use an external SMTP server.

## Troubleshooting

### Permission Denied
```bash
# Ensure scripts are executable
chmod +x scripts/*.sh

# Run with sudo
sudo ./scripts/script-name.sh
```

### Database Connection Failed
```bash
# Verify database credentials in .env
cat .env | grep DB_

# Test MySQL connection
mysql -u lms_user -p brainsait_lms
```

### Backup Directory Not Found
```bash
# Create backup directory
sudo mkdir -p /var/backups/brainsait
sudo chown www-data:www-data /var/backups/brainsait
```

### Disk Space Issues
```bash
# Check disk space
df -h

# Clean up old backups manually
find /var/backups/brainsait -name "*.gz" -mtime +30 -delete
```

## Best Practices

1. **Test in Development First**
   - Always test scripts in a development environment
   - Verify backup restoration process

2. **Monitor Execution**
   - Check log files regularly
   - Set up alerts for failures
   - Monitor backup completion

3. **Secure Credentials**
   - Never hardcode passwords in scripts
   - Use environment variables
   - Restrict file permissions (600 for .env)

4. **Regular Review**
   - Review backup retention policy
   - Check disk space trends
   - Update scripts as needed

5. **Documentation**
   - Document any custom modifications
   - Keep runbooks updated
   - Train team members

## Support

For issues or questions:
- **Technical Support**: admin@brainsait.com
- **Documentation**: See main repository README
- **Issue Tracker**: GitHub Issues

---

**Last Updated**: October 16, 2025  
**Version**: 1.0
