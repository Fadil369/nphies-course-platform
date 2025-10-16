# NPHIES Courses Platform - BrainSAIT LMS Academy

[![CI/CD Pipeline](https://github.com/Fadil369/nphies-course-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/Fadil369/nphies-course-platform/actions/workflows/ci.yml)
[![Security Scan](https://img.shields.io/badge/security-scanned-brightgreen)](./SECURITY.md)
[![Moodle 4.4](https://img.shields.io/badge/Moodle-4.4.11-orange)](https://moodle.org)
[![PHP 8.3](https://img.shields.io/badge/PHP-8.3-blue)](https://www.php.net/)
[![License GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue)](./COPYING.txt)

## Overview
Professional Learning Management System for NPHIES (National Platform for Health Insurance Exchange Services) training and certification. Built on Moodle 4.4 LTS, this platform delivers comprehensive healthcare IT education for Saudi Arabia's digital health transformation.

## 🎯 Platform Features

### Core Capabilities
- **NPHIES Integration Training**: Complete course curriculum for healthcare IT professionals
- **HL7 FHIR Standards**: Comprehensive training on FHIR resources and implementation
- **API Integration**: Hands-on labs for NPHIES API development
- **Certification Programs**: Multiple learning paths with industry-recognized certifications
- **Sandbox Environment**: Safe testing environment for NPHIES integration

### Learning Features
- Interactive video lessons
- Hands-on coding exercises
- Real-world case studies
- Automated assessments
- Progress tracking & analytics
- Discussion forums
- Live chat support
- Mobile learning support

## 📋 Platform Details

| Component | Version/Details |
|-----------|----------------|
| **Platform** | Moodle 4.4.11 LTS (Build: 20251006) |
| **Domain** | https://lms.brainsait.com |
| **PHP** | 8.3+ |
| **Database** | MySQL 8.0 / MariaDB 10.6+ |
| **Web Server** | Apache 2.4 |
| **OS** | Ubuntu 22.04 LTS |
| **Purpose** | NPHIES Healthcare Professional Training |

## 🗂️ Repository Structure
```
/
├── .github/            # GitHub Actions workflows
├── admin/              # Moodle administration
├── course/             # Course management
├── mod/                # Activity modules
├── theme/              # Theme customizations (BrainSAIT branding)
├── local/              # Local plugins & customizations
├── blocks/             # Block plugins
├── lib/                # Core Moodle libraries
├── DEPLOYMENT.md       # Comprehensive deployment guide
├── SECURITY.md         # Security policies & guidelines
├── NPHIES_INTEGRATION.md # NPHIES course materials documentation
├── CONTRIBUTING_BRAINSAIT.md # Contribution guidelines
└── .env.example        # Environment configuration template
```

## 🚀 Quick Start

### Prerequisites
- Ubuntu 22.04 LTS or later
- PHP 8.3 with required extensions
- MySQL 8.0 or MariaDB 10.6+
- Apache 2.4 or Nginx
- Composer
- Node.js 22.11.0+
- Git

### Installation

1. **Clone Repository**
```bash
git clone https://github.com/Fadil369/nphies-course-platform.git
cd nphies-course-platform
```

2. **Install Dependencies**
```bash
# PHP dependencies
composer install --no-dev --optimize-autoloader

# Node dependencies (for theme development)
npm ci --production
```

3. **Configure Environment**
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your settings
nano .env

# Copy and configure Moodle
cp config-dist.php config.php
nano config.php
```

4. **Set Up Data Directory**
```bash
mkdir -p /var/moodledata
chmod 770 /var/moodledata
chown -R www-data:www-data /var/moodledata
```

5. **Complete Installation**
Visit https://yourdomain.com and follow the installation wizard.

For detailed deployment instructions, see **[DEPLOYMENT.md](./DEPLOYMENT.md)**.

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Complete production deployment guide |
| [SECURITY.md](./SECURITY.md) | Security policies, best practices, and hardening |
| [NPHIES_INTEGRATION.md](./NPHIES_INTEGRATION.md) | NPHIES course materials and integration guide |
| [CONTRIBUTING_BRAINSAIT.md](./CONTRIBUTING_BRAINSAIT.md) | Guidelines for contributors |
| [CONTRIBUTING.md](./CONTRIBUTING.md) | Moodle core contribution guidelines |

## 🔐 Security

Security is a top priority. We follow industry best practices:

- ✅ Regular security audits
- ✅ Automated vulnerability scanning
- ✅ HTTPS/TLS 1.3 enforcement
- ✅ WAF (ModSecurity) protection
- ✅ Rate limiting & DDoS protection
- ✅ Regular backup & disaster recovery
- ✅ GDPR compliance
- ✅ Multi-factor authentication (MFA)

**Report Security Issues**: security@brainsait.com

See [SECURITY.md](./SECURITY.md) for detailed security policies.

## 🎓 NPHIES Course Curriculum

### Available Learning Paths

1. **Developer Track** (56 hours)
   - NPHIES Fundamentals
   - HL7 FHIR for Healthcare
   - NPHIES API Integration
   - Security & Compliance
   - Real-world Integration Scenarios

2. **Architect Track** (48 hours)
   - System architecture design
   - Integration patterns
   - Scalability & performance

3. **Administrator Track** (36 hours)
   - System administration
   - Claims processing
   - Operations management

4. **Business Analyst Track** (32 hours)
   - Business processes
   - Reporting & analytics
   - Stakeholder management

See [NPHIES_INTEGRATION.md](./NPHIES_INTEGRATION.md) for complete course details.

## 🛠️ Server Setup

### Recommended Production Configuration

**Hardware**:
- CPU: 8+ cores
- RAM: 16GB+
- Storage: 200GB+ SSD
- Network: 1Gbps+

**Software**:
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install PHP 8.3
sudo add-apt-repository ppa:ondrej/php -y
sudo apt install php8.3 php8.3-fpm php8.3-mysql php8.3-gd php8.3-curl \
    php8.3-zip php8.3-xml php8.3-mbstring php8.3-intl php8.3-soap -y

# Install MySQL
sudo apt install mysql-server -y

# Install Apache
sudo apt install apache2 -y

# Install Redis (caching)
sudo apt install redis-server -y
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete setup instructions.

## 💾 Backup & Recovery

### Automated Backups
- **Schedule**: Daily at 2:00 AM AST
- **Location**: `/var/backups/brainsait/`
- **Retention**: 30 days
- **Includes**: Database, files, and moodledata

### Backup Script
```bash
# Run manual backup
sudo /usr/local/bin/backup-lms.sh

# Check backup status
ls -lh /var/backups/brainsait/
```

### Restore from Backup
```bash
# Restore database
gunzip < backup_YYYYMMDD.sql.gz | mysql -u root -p brainsait_lms

# Restore files
tar -xzf moodle_files_YYYYMMDD.tar.gz -C /var/www/
```

## 🔧 Maintenance

### Scheduled Maintenance
- **Weekly**: Sunday 3:00 AM - 4:00 AM AST
- **Monthly**: First Sunday, extended maintenance window
- **Security Patches**: Applied within 24-48 hours of release

### Health Monitoring
```bash
# Check system health
/usr/local/bin/health-check.sh

# Check service status
systemctl status apache2 mysql redis-server

# View logs
tail -f /var/log/apache2/lms.brainsait.com-error.log
```

## 🤝 Contributing

We welcome contributions! Please read:
- [CONTRIBUTING_BRAINSAIT.md](./CONTRIBUTING_BRAINSAIT.md) for project-specific guidelines
- [CONTRIBUTING.md](./CONTRIBUTING.md) for Moodle core contributions

### Contribution Areas
- NPHIES course content development
- Custom plugin development
- Theme customization
- Documentation improvements
- Bug fixes and enhancements
- Security improvements

## 📊 CI/CD Pipeline

Automated testing and deployment:
- ✅ PHP syntax validation
- ✅ Composer dependency checks
- ✅ Security vulnerability scanning
- ✅ Code quality analysis
- ✅ PHPUnit tests
- ✅ Automated deployment (on approval)

## 📞 Contact & Support

### Technical Support
- **Email**: support@brainsait.com
- **Admin**: admin@brainsait.com
- **Security**: security@brainsait.com
- **Courses**: courses@brainsait.com

### Links
- **Website**: https://lms.brainsait.com
- **Repository**: https://github.com/Fadil369/nphies-course-platform
- **Issue Tracker**: https://github.com/Fadil369/nphies-course-platform/issues
- **NPHIES Official**: https://nphies.sa

### Support Hours
- **Technical Support**: 24/7
- **Course Support**: Sunday-Thursday, 9 AM - 5 PM AST
- **Emergency Hotline**: Available for critical issues

## 📝 License

This project uses Moodle which is licensed under the [GNU General Public License v3.0 or later](./COPYING.txt).

**BrainSAIT Customizations**: Proprietary © 2025 BrainSAIT LMS Academy

## 🏆 Acknowledgments

- Moodle Community for the excellent LMS platform
- NPHIES Team for Saudi Arabia's digital health transformation
- HL7 FHIR Community for healthcare interoperability standards
- All contributors and course developers

## 📈 Project Status

- **Status**: ✅ Production Ready
- **Stability**: Stable
- **Version**: 4.4.11
- **Last Updated**: October 16, 2025
- **Next Release**: Quarterly updates

---

**Built with ❤️ by BrainSAIT Academy for Healthcare IT Professionals**

© 2025 BrainSAIT LMS Academy. All rights reserved.
