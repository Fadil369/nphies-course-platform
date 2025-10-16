#!/bin/bash
################################################################################
# Backup Script for BrainSAIT LMS Academy
# 
# This script creates backups of database, Moodle files, and moodledata
# Usage: ./backup.sh [--full|--db-only|--files-only]
################################################################################

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Load environment variables if .env exists
if [ -f "/var/www/lms.brainsait.com/.env" ]; then
    set -a
    source /var/www/lms.brainsait.com/.env
    set +a
fi

# Configuration
BACKUP_DIR="${BACKUP_DIR:-/var/backups/brainsait}"
DB_NAME="${DB_NAME:-brainsait_lms}"
DB_USER="${DB_USER:-lms_user}"
DB_PASS="${DB_PASSWORD:-}"
MOODLE_DIR="${MOODLE_DIR:-/var/www/lms.brainsait.com}"
MOODLE_DATA="${MOODLE_DATA:-/var/moodledata}"
RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-30}"
DATE=$(date +%Y%m%d_%H%M%S)
LOG_FILE="/var/log/brainsait-backup.log"
ADMIN_EMAIL="${ADMIN_EMAIL:-admin@brainsait.com}"

# Parse arguments
BACKUP_TYPE="${1:-full}"

# Logging function
log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

# Error handling
error_exit() {
    echo -e "${RED}ERROR: $1${NC}" | tee -a "$LOG_FILE"
    if command -v mail > /dev/null; then
        echo "Backup failed: $1" | mail -s "BrainSAIT LMS Backup Failed" "$ADMIN_EMAIL"
    fi
    exit 1
}

# Success message
success_msg() {
    echo -e "${GREEN}✓${NC} $1" | tee -a "$LOG_FILE"
}

echo "=================================================="
echo "BrainSAIT LMS Academy - Backup Script"
echo "Time: $(date)"
echo "Type: $BACKUP_TYPE"
echo "=================================================="
log "Backup started: $BACKUP_TYPE"

# Create backup directory if it doesn't exist
if [ ! -d "$BACKUP_DIR" ]; then
    mkdir -p "$BACKUP_DIR" || error_exit "Failed to create backup directory"
    success_msg "Created backup directory: $BACKUP_DIR"
fi

# Check disk space (need at least 10GB free)
AVAILABLE_SPACE=$(df -BG "$BACKUP_DIR" | awk 'NR==2 {print $4}' | sed 's/G//')
if [ "$AVAILABLE_SPACE" -lt 10 ]; then
    error_exit "Insufficient disk space. Available: ${AVAILABLE_SPACE}GB, Required: 10GB"
fi

# Database backup
backup_database() {
    echo -e "\n${BLUE}1. Backing up database...${NC}"
    log "Starting database backup"
    
    if [ -z "$DB_PASS" ]; then
        error_exit "Database password not set. Please set DB_PASSWORD environment variable."
    fi
    
    BACKUP_FILE="$BACKUP_DIR/db_backup_${DATE}.sql"
    
    # Use mysqldump with options for consistency
    if mysqldump \
        --user="$DB_USER" \
        --password="$DB_PASS" \
        --single-transaction \
        --quick \
        --lock-tables=false \
        --routines \
        --triggers \
        --events \
        "$DB_NAME" > "$BACKUP_FILE" 2>>"$LOG_FILE"; then
        
        # Compress the backup
        gzip "$BACKUP_FILE"
        COMPRESSED_FILE="${BACKUP_FILE}.gz"
        
        # Get file size
        SIZE=$(du -h "$COMPRESSED_FILE" | cut -f1)
        success_msg "Database backup completed: $(basename $COMPRESSED_FILE) ($SIZE)"
        log "Database backup: $COMPRESSED_FILE ($SIZE)"
    else
        error_exit "Database backup failed"
    fi
}

# Moodle files backup
backup_files() {
    echo -e "\n${BLUE}2. Backing up Moodle files...${NC}"
    log "Starting Moodle files backup"
    
    if [ ! -d "$MOODLE_DIR" ]; then
        error_exit "Moodle directory not found: $MOODLE_DIR"
    fi
    
    BACKUP_FILE="$BACKUP_DIR/moodle_files_${DATE}.tar.gz"
    
    # Backup Moodle installation (excluding vendor, cache, etc.)
    if tar -czf "$BACKUP_FILE" \
        --exclude="$MOODLE_DIR/vendor" \
        --exclude="$MOODLE_DIR/node_modules" \
        --exclude="$MOODLE_DIR/.git" \
        --exclude="$MOODLE_DIR/cache" \
        --exclude="$MOODLE_DIR/temp" \
        --exclude="$MOODLE_DIR/localcache" \
        -C / "$(basename $MOODLE_DIR)" 2>>"$LOG_FILE"; then
        
        SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
        success_msg "Moodle files backup completed: $(basename $BACKUP_FILE) ($SIZE)"
        log "Moodle files backup: $BACKUP_FILE ($SIZE)"
    else
        error_exit "Moodle files backup failed"
    fi
}

# Moodle data backup
backup_moodledata() {
    echo -e "\n${BLUE}3. Backing up Moodle data...${NC}"
    log "Starting Moodle data backup"
    
    if [ ! -d "$MOODLE_DATA" ]; then
        error_exit "Moodle data directory not found: $MOODLE_DATA"
    fi
    
    BACKUP_FILE="$BACKUP_DIR/moodle_data_${DATE}.tar.gz"
    
    # Backup moodledata (excluding cache and temp)
    if tar -czf "$BACKUP_FILE" \
        --exclude="$MOODLE_DATA/cache" \
        --exclude="$MOODLE_DATA/temp" \
        --exclude="$MOODLE_DATA/trashdir" \
        --exclude="$MOODLE_DATA/sessions" \
        -C / "$(basename $MOODLE_DATA)" 2>>"$LOG_FILE"; then
        
        SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
        success_msg "Moodle data backup completed: $(basename $BACKUP_FILE) ($SIZE)"
        log "Moodle data backup: $BACKUP_FILE ($SIZE)"
    else
        error_exit "Moodle data backup failed"
    fi
}

# Cleanup old backups
cleanup_old_backups() {
    echo -e "\n${BLUE}4. Cleaning up old backups...${NC}"
    log "Starting cleanup of backups older than $RETENTION_DAYS days"
    
    # Count files before deletion
    OLD_COUNT=$(find "$BACKUP_DIR" -name "*.gz" -type f -mtime +$RETENTION_DAYS | wc -l)
    
    if [ "$OLD_COUNT" -gt 0 ]; then
        # Delete old backups
        find "$BACKUP_DIR" -name "*.gz" -type f -mtime +$RETENTION_DAYS -delete
        success_msg "Removed $OLD_COUNT old backup(s)"
        log "Cleaned up $OLD_COUNT old backups"
    else
        success_msg "No old backups to clean up"
        log "No old backups found"
    fi
    
    # Show current backup count and total size
    CURRENT_COUNT=$(find "$BACKUP_DIR" -name "*.gz" -type f | wc -l)
    TOTAL_SIZE=$(du -sh "$BACKUP_DIR" | cut -f1)
    echo "   Current backups: $CURRENT_COUNT files ($TOTAL_SIZE total)"
    log "Current backups: $CURRENT_COUNT files ($TOTAL_SIZE)"
}

# Create backup manifest
create_manifest() {
    echo -e "\n${BLUE}5. Creating backup manifest...${NC}"
    
    MANIFEST_FILE="$BACKUP_DIR/manifest_${DATE}.txt"
    
    cat > "$MANIFEST_FILE" << EOF
BrainSAIT LMS Academy - Backup Manifest
========================================
Backup Date: $(date)
Backup Type: $BACKUP_TYPE
Moodle Version: $(cat $MOODLE_DIR/version.php | grep '$release' | head -1)
PHP Version: $(php -v | head -1)
Database: $DB_NAME

Files in this backup:
EOF
    
    # List all backup files from this session
    find "$BACKUP_DIR" -name "*${DATE}*" -type f -exec ls -lh {} \; >> "$MANIFEST_FILE"
    
    success_msg "Backup manifest created: $(basename $MANIFEST_FILE)"
}

# Execute backup based on type
case "$BACKUP_TYPE" in
    --db-only)
        backup_database
        ;;
    --files-only)
        backup_files
        backup_moodledata
        ;;
    --full|*)
        backup_database
        backup_files
        backup_moodledata
        ;;
esac

# Always cleanup and create manifest
cleanup_old_backups
create_manifest

# Summary
echo ""
echo "=================================================="
echo -e "${GREEN}Backup completed successfully!${NC}"
echo "Backup location: $BACKUP_DIR"
echo "=================================================="
log "Backup completed successfully"

# Send success notification
if command -v mail > /dev/null; then
    echo "Backup completed successfully at $(date). Files stored in $BACKUP_DIR" | \
        mail -s "BrainSAIT LMS Backup Success" "$ADMIN_EMAIL"
fi

exit 0
