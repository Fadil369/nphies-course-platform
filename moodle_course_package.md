# Moodle Course Package Structure
# Tailored Stakeholder Track (AR/EN) — 8–16h

This adds a concise AR/EN stakeholder course with BRAINSAIT برينسايت quizzes and a Moodle skeleton ready to export as .mbz.

Files:
- tailored_course_outline.md
- quizzes_tailored_brainsait.xml
- moodle/tailored_course/ (course.xml, sections, activities, backup manifest)

---

## NPHIES Course Deployment for academy.lms.brainsait.com

### Course Package Structure

```
nphies-course-package/
├── course/
│   ├── course.xml                 # Course metadata and structure
│   ├── moodle_backup.xml         # Moodle backup format
│   └── sections/                 # Course sections
│       ├── section_0.xml         # Course introduction
│       ├── section_1.xml         # Module 1: Saudi Healthcare
│       └── ...
├── activities/
│   ├── quiz/                     # Quiz activities
│   ├── assign/                   # Assignment activities
│   ├── forum/                    # Discussion forums
│   ├── scorm/                    # SCORM packages
│   └── h5p/                      # H5P interactive content
├── files/
│   ├── videos/                   # Video lectures
│   ├── documents/                # PDF resources
│   ├── images/                   # Course images
│   └── interactive/              # Interactive content files
└── roles/
    ├── student.xml               # Student role permissions
    ├── instructor.xml            # Instructor role permissions
    └── admin.xml                 # Administrator permissions
```

### Course Configuration (course.xml)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<course id="1" contextid="2">
  <shortname>NPHIES-2025</shortname>
  <fullname>Saudi Healthcare Insurance &amp; NPHIES Integration</fullname>
  <idnumber>NPHIES-COURSE-001</idnumber>
  <summary>Comprehensive course on Saudi healthcare insurance market and NPHIES provider integration</summary>
  <summaryformat>1</summaryformat>
  <format>topics</format>
  <showgrades>1</showgrades>
  <newsitems>5</newsitems>
  <startdate>1697270400</startdate>
  <enddate>1704067200</enddate>
  <numsections>12</numsections>
  <maxbytes>104857600</maxbytes>
  <showreports>1</showreports>
  <visible>1</visible>
  <groupmode>1</groupmode>
  <groupmodeforce>0</groupmodeforce>
  <defaultgroupingid>0</defaultgroupingid>
  <lang>en</lang>
  <theme></theme>
  <timecreated>1697270400</timecreated>
  <timemodified>1697270400</timemodified>
  <requested>0</requested>
  <enablecompletion>1</enablecompletion>
  <completionnotify>1</completionnotify>
  
  <category id="1">
    <name>Healthcare Technology</name>
    <description>Advanced healthcare technology and integration courses</description>
  </category>
  
  <tags>
    <tag>
      <name>NPHIES</name>
      <rawname>NPHIES</rawname>
    </tag>
    <tag>
      <name>Healthcare</name>
      <rawname>Healthcare</rawname>
    </tag>
    <tag>
      <name>Saudi Arabia</name>
      <rawname>Saudi Arabia</rawname>
    </tag>
    <tag>
      <name>FHIR</name>
      <rawname>FHIR</rawname>
    </tag>
  </tags>
</course>
```

### Section Structure (section_1.xml)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<section id="1">
  <number>1</number>
  <name>Module 1: Saudi Healthcare Insurance Landscape</name>
  <summary>Understanding the Saudi healthcare system structure and insurance market dynamics</summary>
  <summaryformat>1</summaryformat>
  <sequence>1,2,3,4,5</sequence>
  <visible>1</visible>
  <availabilityjson>{"op":"&amp;","c":[{"type":"date","d":">=","t":1697270400}],"showc":[true]}</availabilityjson>
  
  <activities>
    <activity id="1" moduleid="1" modulename="page">
      <name>Module 1 Introduction</name>
      <intro>Welcome to Module 1: Saudi Healthcare Insurance Landscape</intro>
      <content><![CDATA[
        <h2>Learning Objectives</h2>
        <ul>
          <li>Understand Saudi healthcare system structure</li>
          <li>Identify key stakeholders and regulatory bodies</li>
          <li>Analyze insurance market dynamics</li>
        </ul>
        
        <h2>Module Overview</h2>
        <p>This module provides a comprehensive overview of the Saudi healthcare insurance landscape, including the regulatory framework, market dynamics, and key stakeholders.</p>
        
        <div class="alert alert-info">
          <strong>Estimated Time:</strong> 4 hours
        </div>
      ]]></content>
    </activity>
    
    <activity id="2" moduleid="2" modulename="scorm">
      <name>Interactive Healthcare System Map</name>
      <intro>Explore the Saudi healthcare system through an interactive map</intro>
      <reference>healthcare_system_map.zip</reference>
    </activity>
    
    <activity id="3" moduleid="3" modulename="h5p">
      <name>Stakeholder Relationship Diagram</name>
      <intro>Interactive diagram showing relationships between healthcare stakeholders</intro>
      <pathnamehash>stakeholder_diagram_h5p</pathnamehash>
    </activity>
    
    <activity id="4" moduleid="4" modulename="forum">
      <name>Discussion: Healthcare Transformation Challenges</name>
      <intro>Discuss the challenges and opportunities in Saudi healthcare transformation</intro>
      <type>general</type>
    </activity>
    
    <activity id="5" moduleid="5" modulename="quiz">
      <name>Module 1 Assessment</name>
      <intro>Test your understanding of the Saudi healthcare insurance landscape</intro>
      <timeopen>0</timeopen>
      <timeclose>0</timeclose>
      <timelimit>1800</timelimit>
      <attempts>3</attempts>
      <grademethod>1</grademethod>
    </activity>
  </activities>
</section>
```

### SCORM Package Configuration

```xml
<!-- SCORM Package Manifest -->
<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="NPHIES_Module1_SCORM" version="1.0"
          xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
          xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2">
  
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
    <adlcp:location>metadata.xml</adlcp:location>
  </metadata>
  
  <organizations default="NPHIES_ORG">
    <organization identifier="NPHIES_ORG">
      <title>NPHIES Healthcare System Overview</title>
      <item identifier="ITEM_001" identifierref="RES_001">
        <title>Healthcare System Architecture</title>
        <adlcp:prerequisites type="aicc_script"></adlcp:prerequisites>
        <adlcp:maxtimeallowed>PT30M</adlcp:maxtimeallowed>
        <adlcp:timelimitaction>continue,no message</adlcp:timelimitaction>
        <adlcp:datafromlms></adlcp:datafromlms>
        <adlcp:masteryscore>80</adlcp:masteryscore>
      </item>
    </organization>
  </organizations>
  
  <resources>
    <resource identifier="RES_001" type="webcontent" 
              adlcp:scormtype="sco" href="index.html">
      <file href="index.html"/>
      <file href="js/scorm-api.js"/>
      <file href="css/styles.css"/>
      <file href="assets/healthcare-map.svg"/>
    </resource>
  </resources>
</manifest>
```

### H5P Content Configuration

```json
{
  "title": "NPHIES Architecture Explorer",
  "language": "en",
  "mainLibrary": "H5P.InteractiveVideo",
  "embedTypes": ["div"],
  "license": "U",
  "defaultLanguage": "en",
  "preloadedDependencies": [
    {
      "machineName": "H5P.InteractiveVideo",
      "majorVersion": 1,
      "minorVersion": 22
    }
  ],
  "content": {
    "interactiveVideo": {
      "video": {
        "startScreenOptions": {
          "title": "NPHIES Platform Architecture",
          "hideStartTitle": false
        },
        "textTracks": {
          "videoTrack": [
            {
              "label": "English Subtitles",
              "kind": "subtitles",
              "srcLang": "en"
            },
            {
              "label": "Arabic Subtitles", 
              "kind": "subtitles",
              "srcLang": "ar"
            }
          ]
        }
      },
      "assets": {
        "interactions": [
          {
            "x": 30,
            "y": 25,
            "width": 15,
            "height": 15,
            "duration": {
              "from": 45,
              "to": 60
            },
            "libraryTitle": "Multiple Choice",
            "action": {
              "library": "H5P.MultiChoice 1.14",
              "params": {
                "question": "What is the primary function of the NPHIES API Gateway?",
                "answers": [
                  {
                    "correct": true,
                    "text": "<div>Authentication and request routing</div>"
                  },
                  {
                    "correct": false,
                    "text": "<div>Data storage and retrieval</div>"
                  }
                ]
              }
            }
          }
        ]
      }
    }
  }
}
```

### Deployment Scripts

#### Moodle Course Import Script

```bash
#!/bin/bash
# deploy_nphies_course.sh

MOODLE_PATH="/var/www/html/moodle"
COURSE_PACKAGE="nphies-course-package.mbz"
MOODLE_DATA="/var/moodledata"

echo "Deploying NPHIES Course to Moodle..."

# Backup existing course if it exists
if [ -f "$MOODLE_DATA/courses/nphies-backup.mbz" ]; then
    echo "Creating backup of existing course..."
    cp "$MOODLE_DATA/courses/nphies-backup.mbz" "$MOODLE_DATA/courses/nphies-backup-$(date +%Y%m%d).mbz"
fi

# Import course package
echo "Importing course package..."
php "$MOODLE_PATH/admin/cli/restore_backup.php" \
    --file="$COURSE_PACKAGE" \
    --categoryid=1 \
    --shortname="NPHIES-2025" \
    --fullname="Saudi Healthcare Insurance & NPHIES Integration" \
    --visible=1

# Set course permissions
echo "Setting course permissions..."
php "$MOODLE_PATH/admin/cli/cfg.php" \
    --name="course_defaultrole" \
    --set="student"

# Enable course completion
echo "Enabling course completion tracking..."
php "$MOODLE_PATH/admin/cli/cfg.php" \
    --name="enablecompletion" \
    --set="1"

# Configure gradebook
echo "Configuring gradebook settings..."
php "$MOODLE_PATH/admin/cli/cfg.php" \
    --name="grade_aggregations_visible" \
    --set="mean,weighted_mean,simple_weighted_mean"

echo "Course deployment completed successfully!"
echo "Access the course at: https://academy.lms.brainsait.com/course/view.php?name=NPHIES-2025"
```

#### Content Update Script

```bash
#!/bin/bash
# update_course_content.sh

COURSE_ID="NPHIES-2025"
CONTENT_DIR="./course-updates"

echo "Updating NPHIES course content..."

# Update video files
if [ -d "$CONTENT_DIR/videos" ]; then
    echo "Updating video content..."
    rsync -av "$CONTENT_DIR/videos/" "/var/moodledata/filedir/"
fi

# Update SCORM packages
if [ -d "$CONTENT_DIR/scorm" ]; then
    echo "Updating SCORM packages..."
    for scorm_file in "$CONTENT_DIR/scorm"/*.zip; do
        php /var/www/html/moodle/mod/scorm/cli/update_package.php \
            --course="$COURSE_ID" \
            --package="$scorm_file"
    done
fi

# Update H5P content
if [ -d "$CONTENT_DIR/h5p" ]; then
    echo "Updating H5P content..."
    for h5p_file in "$CONTENT_DIR/h5p"/*.h5p; do
        php /var/www/html/moodle/mod/hvp/cli/update_content.php \
            --file="$h5p_file" \
            --course="$COURSE_ID"
    done
fi

# Clear caches
echo "Clearing Moodle caches..."
php /var/www/html/moodle/admin/cli/purge_caches.php

echo "Content update completed!"
```

### Quality Assurance Checklist

#### Pre-Deployment Testing
- [ ] Course structure validation
- [ ] Activity functionality testing
- [ ] Assessment scoring verification
- [ ] Mobile responsiveness check
- [ ] Accessibility compliance (WCAG 2.1 AA)
- [ ] Multilingual content verification
- [ ] Performance optimization
- [ ] Security vulnerability scan

#### Post-Deployment Verification
- [ ] Course enrollment testing
- [ ] Grade passback functionality
- [ ] Discussion forum operation
- [ ] Video streaming performance
- [ ] Interactive content loading
- [ ] Certificate generation
- [ ] Analytics tracking
- [ ] Backup and recovery procedures

This comprehensive package structure ensures seamless deployment and optimal performance of the NPHIES course on your Moodle LMS platform.
