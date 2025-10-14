# NPHIES Courses Platform - BrainSAIT LMS Academy

## Overview
This repository contains the Moodle-based Learning Management System for NPHIES courses at BrainSAIT Academy.

## Platform Details
- **Platform**: Moodle 4.4 (LTS)
- **Domain**: https://lms.brainsait.com
- **Purpose**: Healthcare professional training and certification for NPHIES

## Repository Structure
```
/
├── admin/              # Moodle administration
├── course/             # Course management
├── mod/                # Activity modules
├── theme/              # Theme customizations
├── local/              # Local plugins
├── blocks/             # Block plugins
└── docs/               # Documentation
```

## Server Setup
- Apache 2.4
- MySQL 8.0
- PHP 8.3
- Ubuntu Server

## Deployment
This repository is deployed to: https://lms.brainsait.com

## Backup
- Automated daily backups at 2 AM
- Backup location: `/var/backups/brainsait/`
- GitHub serves as version control backup

## Maintenance
- Weekly maintenance: Sunday 3 AM
- Updates reviewed monthly
- Security patches applied promptly

## Contact
- Admin: admin@brainsait.com
- Support: support@brainsait.com
- Repository: https://github.com/Fadil369/nphies-course-platform

## License
Proprietary - BrainSAIT LMS Academy © 2024
