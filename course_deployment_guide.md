# NPHIES Course Deployment Guide
Note: New tailored AR/EN stakeholder track included. Package moodle/tailored_course into .mbz via Moodle backup tool.

## Complete Implementation Roadmap for academy.lms.brainsait.com

### Executive Summary

This comprehensive NPHIES course package provides a complete educational solution for Saudi healthcare insurance and provider integration training. The course includes:

- **12 structured modules** covering healthcare landscape to advanced integration
- **45+ interactive video lectures** with Arabic/English support
- **Virtual labs and simulators** for hands-on NPHIES experience
- **Real-world case studies** from Saudi healthcare providers
- **Comprehensive assessment framework** with industry-standard rubrics
- **Moodle-compatible deployment** with automated setup scripts

### Course Overview

**Target Audience:** Healthcare administrators, IT professionals, insurance specialists, healthcare providers
**Duration:** 12 weeks (48 hours total)
**Delivery Method:** Blended learning with virtual labs
**Certification:** Professional certificate with CPE credits
**Languages:** English primary, Arabic subtitles and localization

### Implementation Timeline

#### Phase 1: Infrastructure Setup (Weeks 1-2)
```bash
# Week 1: Environment Preparation
- Moodle server configuration and optimization
- CDN setup for multimedia content delivery
- NPHIES sandbox environment deployment
- SSL certificate installation and security hardening

# Week 2: Content Management System
- Course package import and validation
- User role configuration and permissions
- Integration testing with external tools (H5P, SCORM)
- Backup and disaster recovery setup
```

#### Phase 2: Content Deployment (Weeks 3-4)
```bash
# Week 3: Core Content Upload
- Video lecture upload and encoding optimization
- Interactive content (H5P) deployment and testing
- SCORM package integration and validation
- Assessment configuration and grading setup

# Week 4: Quality Assurance
- Cross-browser compatibility testing
- Mobile responsiveness verification
- Accessibility compliance validation (WCAG 2.1 AA)
- Performance optimization and load testing
```

#### Phase 3: Pilot Testing (Weeks 5-6)
```bash
# Week 5: Internal Testing
- Faculty and staff pilot testing
- Content accuracy and technical validation
- User experience evaluation and feedback collection
- Bug fixes and content refinements

# Week 6: Beta Testing
- Limited student cohort beta testing (20-30 participants)
- Learning analytics data collection and analysis
- Assessment calibration and rubric validation
- Final content adjustments based on feedback
```

#### Phase 4: Production Launch (Week 7)
```bash
# Production Deployment Checklist
- Final content review and approval
- Marketing materials and enrollment setup
- Instructor training and support documentation
- Go-live monitoring and support procedures
```

### Technical Requirements

#### Server Specifications
```yaml
Minimum Requirements:
  CPU: 8 cores (Intel Xeon or AMD EPYC)
  RAM: 32 GB DDR4
  Storage: 1 TB SSD (NVMe preferred)
  Network: 1 Gbps dedicated bandwidth
  OS: Ubuntu 20.04 LTS or CentOS 8

Recommended for High Load:
  CPU: 16 cores with hyperthreading
  RAM: 64 GB DDR4
  Storage: 2 TB NVMe SSD + 4 TB HDD for backups
  Network: 10 Gbps with load balancing
  CDN: CloudFlare or AWS CloudFront integration
```

#### Moodle Configuration
```php
// config.php optimizations for NPHIES course
$CFG->wwwroot = 'https://academy.lms.brainsait.com';
$CFG->dataroot = '/var/moodledata';
$CFG->directorypermissions = 0777;

// Performance optimizations
$CFG->cachejs = true;
$CFG->cachecss = true;
$CFG->enablecompletion = true;
$CFG->enableavailability = true;

// Security settings
$CFG->forcelogin = true;
$CFG->forceloginforprofiles = true;
$CFG->opentogoogle = false;

// File upload limits for multimedia content
$CFG->maxbytes = 1073741824; // 1GB
$CFG->userquota = 2147483648; // 2GB per user

// Database connection pooling
$CFG->dboptions = array(
    'dbpersist' => 1,
    'dbsocket' => true,
    'dbport' => '',
    'dbhandlesoptions' => false,
    'dbcollation' => 'utf8mb4_unicode_ci',
);
```

### Content Delivery Architecture

#### CDN Configuration
```javascript
// CloudFlare configuration for optimal content delivery
const cdnConfig = {
  zones: {
    videos: {
      subdomain: 'videos.academy.lms.brainsait.com',
      caching: 'aggressive',
      compression: 'gzip, brotli',
      minify: {
        css: true,
        js: true,
        html: true
      }
    },
    interactive: {
      subdomain: 'interactive.academy.lms.brainsait.com',
      caching: 'standard',
      security: 'high',
      waf: 'enabled'
    }
  },
  
  performance: {
    http2: true,
    http3: true,
    earlyHints: true,
    rocketLoader: false, // Disabled for Moodle compatibility
    mirage: true
  },
  
  security: {
    ssl: 'full_strict',
    hsts: true,
    alwaysUseHttps: true,
    opportunisticEncryption: true
  }
};
```

#### Video Streaming Optimization
```bash
# FFmpeg encoding pipeline for adaptive streaming
#!/bin/bash
# encode_videos.sh - Batch video processing for course content

INPUT_DIR="/source/videos"
OUTPUT_DIR="/var/www/html/moodle/videos"
QUALITIES=("1080p" "720p" "480p" "360p")

for video in "$INPUT_DIR"/*.mp4; do
    filename=$(basename "$video" .mp4)
    
    # Create HLS adaptive streaming
    ffmpeg -i "$video" \
        -c:v libx264 -c:a aac \
        -map 0:v:0 -map 0:a:0 \
        -s:v:0 1920x1080 -b:v:0 5000k -maxrate:v:0 5350k -bufsize:v:0 7500k \
        -s:v:1 1280x720 -b:v:1 2800k -maxrate:v:1 2996k -bufsize:v:1 4200k \
        -s:v:2 854x480 -b:v:2 1400k -maxrate:v:2 1498k -bufsize:v:2 2100k \
        -s:v:3 640x360 -b:v:3 800k -maxrate:v:3 856k -bufsize:v:3 1200k \
        -var_stream_map "v:0,a:0 v:1,a:0 v:2,a:0 v:3,a:0" \
        -master_pl_name "${filename}_master.m3u8" \
        -f hls -hls_time 6 -hls_list_size 0 \
        -hls_segment_filename "${OUTPUT_DIR}/${filename}_%v_segment_%03d.ts" \
        "${OUTPUT_DIR}/${filename}_%v.m3u8"
    
    # Generate thumbnails for video preview
    ffmpeg -i "$video" -vf "fps=1/10,scale=320:180" \
        "${OUTPUT_DIR}/${filename}_thumb_%03d.jpg"
done
```

### User Management and Enrollment

#### Automated Enrollment System
```python
# enrollment_automation.py - Automated student enrollment and course assignment
import requests
import json
from datetime import datetime, timedelta

class MoodleEnrollmentManager:
    def __init__(self, moodle_url, api_token):
        self.base_url = f"{moodle_url}/webservice/rest/server.php"
        self.token = api_token
    
    def create_user_account(self, user_data):
        """Create new user account with appropriate role assignment"""
        params = {
            'wstoken': self.token,
            'wsfunction': 'core_user_create_users',
            'moodlewsrestformat': 'json',
            'users[0][username]': user_data['username'],
            'users[0][password]': user_data['password'],
            'users[0][firstname]': user_data['firstname'],
            'users[0][lastname]': user_data['lastname'],
            'users[0][email]': user_data['email'],
            'users[0][country]': user_data.get('country', 'SA'),
            'users[0][lang]': user_data.get('language', 'en'),
            'users[0][customfields][0][type]': 'organization',
            'users[0][customfields][0][value]': user_data.get('organization', ''),
            'users[0][customfields][1][type]': 'job_role',
            'users[0][customfields][1][value]': user_data.get('role', 'student')
        }
        
        response = requests.post(self.base_url, data=params)
        return response.json()
    
    def enroll_in_nphies_course(self, user_id, course_id='NPHIES-2025'):
        """Enroll user in NPHIES course with appropriate role"""
        params = {
            'wstoken': self.token,
            'wsfunction': 'enrol_manual_enrol_users',
            'moodlewsrestformat': 'json',
            'enrolments[0][roleid]': 5,  # Student role
            'enrolments[0][userid]': user_id,
            'enrolments[0][courseid]': self.get_course_id(course_id),
            'enrolments[0][timestart]': int(datetime.now().timestamp()),
            'enrolments[0][timeend]': int((datetime.now() + timedelta(days=120)).timestamp())
        }
        
        response = requests.post(self.base_url, data=params)
        return response.json()
    
    def setup_learning_path(self, user_id, experience_level):
        """Configure personalized learning path based on user experience"""
        learning_paths = {
            'beginner': {
                'modules': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
                'pace': 'extended',
                'support': 'high'
            },
            'intermediate': {
                'modules': [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
                'pace': 'standard',
                'support': 'medium'
            },
            'advanced': {
                'modules': [4, 5, 6, 7, 8, 9, 10, 11, 12],
                'pace': 'accelerated',
                'support': 'low'
            }
        }
        
        path_config = learning_paths.get(experience_level, learning_paths['intermediate'])
        # Configure user's course progression and support level
        return self.apply_learning_path_config(user_id, path_config)
```

### Monitoring and Analytics

#### Learning Analytics Dashboard
```sql
-- Key Performance Indicators for NPHIES Course
-- Course completion and engagement metrics

-- Overall course completion rates
SELECT 
    c.fullname as course_name,
    COUNT(DISTINCT ue.userid) as total_enrolled,
    COUNT(DISTINCT cc.userid) as completed_users,
    ROUND((COUNT(DISTINCT cc.userid) * 100.0 / COUNT(DISTINCT ue.userid)), 2) as completion_rate
FROM mdl_course c
JOIN mdl_user_enrolments ue ON c.id = ue.courseid
LEFT JOIN mdl_course_completions cc ON c.id = cc.course AND ue.userid = cc.userid
WHERE c.shortname = 'NPHIES-2025'
GROUP BY c.id, c.fullname;

-- Module-level engagement analysis
SELECT 
    cs.name as module_name,
    COUNT(DISTINCT cm.userid) as students_accessed,
    AVG(cm.timemodified - cm.timecreated) as avg_time_spent,
    COUNT(DISTINCT CASE WHEN cm.completionstate > 0 THEN cm.userid END) as completed_students
FROM mdl_course_sections cs
JOIN mdl_course_modules_completion cm ON cs.course = cm.coursemoduleid
WHERE cs.course = (SELECT id FROM mdl_course WHERE shortname = 'NPHIES-2025')
GROUP BY cs.id, cs.name
ORDER BY cs.section;

-- Assessment performance tracking
SELECT 
    q.name as quiz_name,
    COUNT(DISTINCT qa.userid) as attempts_count,
    AVG(qa.sumgrades) as average_score,
    MIN(qa.sumgrades) as min_score,
    MAX(qa.sumgrades) as max_score,
    STDDEV(qa.sumgrades) as score_deviation
FROM mdl_quiz q
JOIN mdl_quiz_attempts qa ON q.id = qa.quiz
WHERE q.course = (SELECT id FROM mdl_course WHERE shortname = 'NPHIES-2025')
GROUP BY q.id, q.name
ORDER BY q.name;
```

#### Real-time Monitoring Setup
```python
# monitoring_dashboard.py - Real-time course performance monitoring
import psycopg2
import json
from datetime import datetime, timedelta
import matplotlib.pyplot as plt
import seaborn as sns

class NPHIESCourseMonitor:
    def __init__(self, db_config):
        self.db_config = db_config
        self.connection = None
    
    def connect_database(self):
        """Establish database connection to Moodle"""
        try:
            self.connection = psycopg2.connect(**self.db_config)
            return True
        except Exception as e:
            print(f"Database connection failed: {e}")
            return False
    
    def get_real_time_metrics(self):
        """Fetch real-time course performance metrics"""
        metrics = {}
        
        if not self.connection:
            self.connect_database()
        
        cursor = self.connection.cursor()
        
        # Active users in last 24 hours
        cursor.execute("""
            SELECT COUNT(DISTINCT userid) 
            FROM mdl_logstore_standard_log 
            WHERE courseid = (SELECT id FROM mdl_course WHERE shortname = 'NPHIES-2025')
            AND timecreated > %s
        """, (int((datetime.now() - timedelta(days=1)).timestamp()),))
        
        metrics['active_users_24h'] = cursor.fetchone()[0]
        
        # Current module engagement
        cursor.execute("""
            SELECT cs.name, COUNT(DISTINCT l.userid) as active_users
            FROM mdl_course_sections cs
            LEFT JOIN mdl_logstore_standard_log l ON cs.course = l.courseid
            WHERE cs.course = (SELECT id FROM mdl_course WHERE shortname = 'NPHIES-2025')
            AND l.timecreated > %s
            GROUP BY cs.id, cs.name
            ORDER BY active_users DESC
        """, (int((datetime.now() - timedelta(hours=1)).timestamp()),))
        
        metrics['module_engagement'] = dict(cursor.fetchall())
        
        # Assessment completion rates
        cursor.execute("""
            SELECT 
                q.name,
                COUNT(DISTINCT qa.userid) as total_attempts,
                COUNT(DISTINCT CASE WHEN qa.state = 'finished' THEN qa.userid END) as completed
            FROM mdl_quiz q
            LEFT JOIN mdl_quiz_attempts qa ON q.id = qa.quiz
            WHERE q.course = (SELECT id FROM mdl_course WHERE shortname = 'NPHIES-2025')
            GROUP BY q.id, q.name
        """)
        
        metrics['assessment_completion'] = dict(cursor.fetchall())
        
        cursor.close()
        return metrics
    
    def generate_performance_report(self):
        """Generate comprehensive performance report"""
        metrics = self.get_real_time_metrics()
        
        report = {
            'timestamp': datetime.now().isoformat(),
            'course': 'NPHIES Healthcare Insurance Integration',
            'metrics': metrics,
            'recommendations': self.analyze_performance(metrics)
        }
        
        return report
    
    def analyze_performance(self, metrics):
        """Analyze metrics and provide recommendations"""
        recommendations = []
        
        # Check engagement levels
        if metrics['active_users_24h'] < 50:
            recommendations.append({
                'type': 'engagement',
                'priority': 'high',
                'message': 'Low user engagement detected. Consider sending reminder notifications.'
            })
        
        # Check module completion patterns
        module_engagement = metrics.get('module_engagement', {})
        if module_engagement:
            lowest_engagement = min(module_engagement.values())
            if lowest_engagement < 10:
                recommendations.append({
                    'type': 'content',
                    'priority': 'medium',
                    'message': 'Some modules have low engagement. Review content difficulty and accessibility.'
                })
        
        return recommendations
```

### Support and Maintenance

#### Automated Backup System
```bash
#!/bin/bash
# backup_nphies_course.sh - Automated backup system for course data

BACKUP_DIR="/backups/nphies-course"
MOODLE_DATA="/var/moodledata"
DB_NAME="moodle"
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory
mkdir -p "$BACKUP_DIR/$DATE"

# Database backup
echo "Creating database backup..."
pg_dump -h localhost -U moodle_user -d $DB_NAME > "$BACKUP_DIR/$DATE/moodle_db_$DATE.sql"

# Course files backup
echo "Backing up course files..."
tar -czf "$BACKUP_DIR/$DATE/course_files_$DATE.tar.gz" \
    "$MOODLE_DATA/filedir" \
    "$MOODLE_DATA/repository" \
    "$MOODLE_DATA/temp/backup"

# Configuration backup
echo "Backing up configuration..."
cp /var/www/html/moodle/config.php "$BACKUP_DIR/$DATE/"

# Cleanup old backups (keep last 30 days)
find "$BACKUP_DIR" -type d -mtime +30 -exec rm -rf {} \;

echo "Backup completed: $BACKUP_DIR/$DATE"
```

#### Health Check Monitoring
```python
# health_check.py - Automated system health monitoring
import requests
import psutil
import subprocess
from datetime import datetime

class SystemHealthMonitor:
    def __init__(self, moodle_url, alert_email):
        self.moodle_url = moodle_url
        self.alert_email = alert_email
        self.thresholds = {
            'cpu_usage': 80,
            'memory_usage': 85,
            'disk_usage': 90,
            'response_time': 5000  # milliseconds
        }
    
    def check_system_resources(self):
        """Monitor system resource usage"""
        status = {
            'cpu_usage': psutil.cpu_percent(interval=1),
            'memory_usage': psutil.virtual_memory().percent,
            'disk_usage': psutil.disk_usage('/').percent,
            'timestamp': datetime.now().isoformat()
        }
        
        # Check for threshold violations
        alerts = []
        for metric, value in status.items():
            if metric in self.thresholds and value > self.thresholds[metric]:
                alerts.append(f"{metric} is at {value}% (threshold: {self.thresholds[metric]}%)")
        
        status['alerts'] = alerts
        return status
    
    def check_moodle_availability(self):
        """Test Moodle site availability and response time"""
        try:
            start_time = datetime.now()
            response = requests.get(f"{self.moodle_url}/login/index.php", timeout=10)
            end_time = datetime.now()
            
            response_time = (end_time - start_time).total_seconds() * 1000
            
            return {
                'available': response.status_code == 200,
                'response_time': response_time,
                'status_code': response.status_code
            }
        except Exception as e:
            return {
                'available': False,
                'error': str(e),
                'response_time': None
            }
    
    def run_health_check(self):
        """Execute complete health check"""
        health_report = {
            'timestamp': datetime.now().isoformat(),
            'system_resources': self.check_system_resources(),
            'moodle_availability': self.check_moodle_availability()
        }
        
        # Send alerts if necessary
        if health_report['system_resources']['alerts'] or not health_report['moodle_availability']['available']:
            self.send_alert(health_report)
        
        return health_report
```

### Launch Checklist

#### Pre-Launch Verification
- [ ] **Infrastructure Ready**
  - [ ] Server provisioned and configured
  - [ ] SSL certificates installed and validated
  - [ ] CDN configured and tested
  - [ ] Backup systems operational

- [ ] **Content Deployment**
  - [ ] All course modules uploaded and validated
  - [ ] Video content encoded and streaming tested
  - [ ] Interactive elements (H5P, SCORM) functional
  - [ ] Assessment tools configured and calibrated

- [ ] **User Management**
  - [ ] Role-based access control configured
  - [ ] Enrollment processes tested
  - [ ] User authentication systems operational
  - [ ] Support documentation available

- [ ] **Quality Assurance**
  - [ ] Cross-browser compatibility verified
  - [ ] Mobile responsiveness confirmed
  - [ ] Accessibility compliance validated
  - [ ] Performance benchmarks met

- [ ] **Monitoring and Support**
  - [ ] Analytics dashboard operational
  - [ ] Health monitoring systems active
  - [ ] Support ticket system configured
  - [ ] Escalation procedures documented

#### Go-Live Support Plan
- **Week 1:** 24/7 monitoring with immediate response team
- **Week 2-4:** Extended support hours (6 AM - 10 PM KSA)
- **Month 2-3:** Standard support hours with priority escalation
- **Ongoing:** Regular maintenance windows and updates

This comprehensive deployment guide ensures successful implementation of the NPHIES course on your Moodle LMS platform with professional-grade quality, performance, and support standards.
