#!/bin/bash
################################################################################
# Database Optimization Script for BrainSAIT LMS Academy
# 
# This script optimizes database tables and checks for issues
# Usage: ./optimize-database.sh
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
DB_NAME="${DB_NAME:-brainsait_lms}"
DB_USER="${DB_USER:-lms_user}"
DB_PASS="${DB_PASSWORD:-}"
LOG_FILE="/var/log/brainsait-db-optimization.log"

# Logging function
log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

echo "=================================================="
echo "BrainSAIT LMS Academy - Database Optimization"
echo "Time: $(date)"
echo "Database: $DB_NAME"
echo "=================================================="
log "Database optimization started"

if [ -z "$DB_PASS" ]; then
    echo -e "${RED}ERROR: Database password not set${NC}"
    exit 1
fi

# 1. Check database size
echo -e "\n${BLUE}1. Database Size Analysis${NC}"
log "Checking database size"

mysql -u"$DB_USER" -p"$DB_PASS" -e "
    SELECT 
        table_schema AS 'Database',
        ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS 'Size (MB)'
    FROM information_schema.tables 
    WHERE table_schema = '$DB_NAME'
    GROUP BY table_schema;
" 2>/dev/null

# 2. Find largest tables
echo -e "\n${BLUE}2. Largest Tables (Top 10)${NC}"
log "Identifying largest tables"

mysql -u"$DB_USER" -p"$DB_PASS" -e "
    SELECT 
        table_name AS 'Table',
        ROUND((data_length + index_length) / 1024 / 1024, 2) AS 'Size (MB)',
        table_rows AS 'Rows'
    FROM information_schema.tables 
    WHERE table_schema = '$DB_NAME'
    ORDER BY (data_length + index_length) DESC
    LIMIT 10;
" 2>/dev/null

# 3. Check for tables without primary keys
echo -e "\n${BLUE}3. Tables Without Primary Keys${NC}"
log "Checking for tables without primary keys"

TABLES_NO_PK=$(mysql -u"$DB_USER" -p"$DB_PASS" -N -e "
    SELECT t.table_name
    FROM information_schema.tables t
    LEFT JOIN information_schema.table_constraints tc 
        ON t.table_schema = tc.table_schema 
        AND t.table_name = tc.table_name 
        AND tc.constraint_type = 'PRIMARY KEY'
    WHERE t.table_schema = '$DB_NAME'
        AND tc.constraint_name IS NULL
        AND t.table_type = 'BASE TABLE';
" 2>/dev/null)

if [ -z "$TABLES_NO_PK" ]; then
    echo -e "${GREEN}✓${NC} All tables have primary keys"
else
    echo -e "${YELLOW}⚠${NC} Tables without primary keys:"
    echo "$TABLES_NO_PK"
fi

# 4. Check for unused indexes
echo -e "\n${BLUE}4. Checking Index Usage${NC}"
log "Checking index usage"

mysql -u"$DB_USER" -p"$DB_PASS" -e "
    SELECT 
        table_name AS 'Table',
        index_name AS 'Index',
        ROUND(stat_value * @@innodb_page_size / 1024 / 1024, 2) AS 'Size (MB)'
    FROM mysql.innodb_index_stats
    WHERE database_name = '$DB_NAME'
        AND stat_name = 'size'
        AND index_name != 'PRIMARY'
    ORDER BY stat_value DESC
    LIMIT 10;
" 2>/dev/null

# 5. Optimize all tables
echo -e "\n${BLUE}5. Optimizing Tables${NC}"
log "Starting table optimization"

# Get list of tables
TABLES=$(mysql -u"$DB_USER" -p"$DB_PASS" -N -e "
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = '$DB_NAME' 
        AND table_type = 'BASE TABLE';
" 2>/dev/null)

TOTAL_TABLES=$(echo "$TABLES" | wc -l)
CURRENT=0

for TABLE in $TABLES; do
    CURRENT=$((CURRENT + 1))
    echo -ne "   Optimizing table $CURRENT/$TOTAL_TABLES: $TABLE..."
    
    if mysql -u"$DB_USER" -p"$DB_PASS" -e "OPTIMIZE TABLE \`$DB_NAME\`.\`$TABLE\`;" > /dev/null 2>&1; then
        echo -e " ${GREEN}✓${NC}"
        log "Optimized table: $TABLE"
    else
        echo -e " ${YELLOW}⚠${NC}"
        log "Warning: Could not optimize table: $TABLE"
    fi
done

# 6. Analyze tables
echo -e "\n${BLUE}6. Analyzing Tables${NC}"
log "Starting table analysis"

for TABLE in $TABLES; do
    mysql -u"$DB_USER" -p"$DB_PASS" -e "ANALYZE TABLE \`$DB_NAME\`.\`$TABLE\`;" > /dev/null 2>&1
done
echo -e "${GREEN}✓${NC} All tables analyzed"
log "Table analysis completed"

# 7. Check for fragmentation
echo -e "\n${BLUE}7. Table Fragmentation${NC}"
log "Checking table fragmentation"

mysql -u"$DB_USER" -p"$DB_PASS" -e "
    SELECT 
        table_name AS 'Table',
        ROUND(data_length / 1024 / 1024, 2) AS 'Data (MB)',
        ROUND(data_free / 1024 / 1024, 2) AS 'Free (MB)',
        ROUND((data_free / data_length) * 100, 2) AS 'Fragmentation %'
    FROM information_schema.tables
    WHERE table_schema = '$DB_NAME'
        AND data_free > 0
    ORDER BY data_free DESC
    LIMIT 10;
" 2>/dev/null

# 8. Check InnoDB status
echo -e "\n${BLUE}8. InnoDB Buffer Pool Status${NC}"
log "Checking InnoDB status"

mysql -u"$DB_USER" -p"$DB_PASS" -e "
    SELECT 
        VARIABLE_NAME,
        VARIABLE_VALUE 
    FROM performance_schema.global_status 
    WHERE VARIABLE_NAME IN (
        'Innodb_buffer_pool_pages_total',
        'Innodb_buffer_pool_pages_free',
        'Innodb_buffer_pool_pages_data',
        'Innodb_buffer_pool_read_requests',
        'Innodb_buffer_pool_reads'
    );
" 2>/dev/null

# 9. Clean up old logs (if log tables exist)
echo -e "\n${BLUE}9. Cleaning Up Old Logs${NC}"
log "Cleaning up old logs"

# Clean logs older than 90 days
mysql -u"$DB_USER" -p"$DB_PASS" "$DB_NAME" -e "
    DELETE FROM mdl_logstore_standard_log 
    WHERE timecreated < UNIX_TIMESTAMP(DATE_SUB(NOW(), INTERVAL 90 DAY));
" 2>/dev/null && echo -e "${GREEN}✓${NC} Cleaned up logs older than 90 days"

# 10. Update statistics
echo -e "\n${BLUE}10. Updating Database Statistics${NC}"
log "Updating database statistics"

mysql -u"$DB_USER" -p"$DB_PASS" -e "
    USE $DB_NAME;
    ANALYZE TABLE mdl_user, mdl_course, mdl_course_modules, mdl_context;
" > /dev/null 2>&1
echo -e "${GREEN}✓${NC} Statistics updated"

# Summary
echo ""
echo "=================================================="
echo -e "${GREEN}Database optimization completed!${NC}"
echo "=================================================="
log "Database optimization completed successfully"

# Show final database size
echo -e "\n${BLUE}Final Database Size:${NC}"
mysql -u"$DB_USER" -p"$DB_PASS" -e "
    SELECT 
        ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS 'Size (MB)'
    FROM information_schema.tables 
    WHERE table_schema = '$DB_NAME';
" 2>/dev/null

exit 0
