# Contributing to BrainSAIT LMS Academy

## Overview
Thank you for your interest in contributing to the BrainSAIT LMS Academy - NPHIES Course Platform! This document provides guidelines specific to this project.

> **Note**: For Moodle core contributions, see [CONTRIBUTING.md](CONTRIBUTING.md). This guide is for BrainSAIT-specific customizations and NPHIES course materials.

## Quick Start

### What Can You Contribute?
- **NPHIES Course Content**: Lessons, exercises, assessments
- **Custom Plugins**: Local plugins specific to BrainSAIT
- **Theme Customizations**: UI/UX improvements
- **Documentation**: User guides, API docs, tutorials
- **Bug Reports**: Issues specific to this installation
- **Security Improvements**: Security enhancements and fixes

### Prerequisites
- Understanding of Moodle 4.4 platform
- Knowledge of NPHIES integration (for course content)
- PHP 8.3+ experience
- Git and GitHub familiarity

## Development Setup

```bash
# Clone repository
git clone https://github.com/Fadil369/nphies-course-platform.git
cd nphies-course-platform

# Install dependencies
composer install
npm install

# Create development config
cp config-dist.php config.php
# Edit config.php with your settings
```

## Contribution Areas

### 1. NPHIES Course Materials
- Create new lessons and modules
- Develop practice exercises
- Design assessments and quizzes
- Prepare code examples
- Write documentation

### 2. Custom Plugins
Location: `/local/`
- Authentication plugins
- Activity modules
- Report plugins
- Custom blocks

### 3. Theme Customizations
Location: `/theme/`
- BrainSAIT branding
- Responsive design improvements
- Accessibility enhancements

### 4. Documentation
- User guides
- API documentation
- Deployment procedures
- Security guidelines

## Coding Standards

### Follow Project Standards
- Moodle coding style (see CONTRIBUTING.md)
- PHP 8.3 features welcome
- Modern JavaScript (ES6+)
- Responsive CSS/SCSS

### Security Requirements
- Never commit credentials
- Use environment variables
- Validate all inputs
- Sanitize all outputs
- Follow OWASP guidelines

## Testing

### Required Tests
```bash
# Run PHP unit tests
php admin/tool/phpunit/cli/init.php
vendor/bin/phpunit

# Run Behat tests
php admin/tool/behat/cli/init.php
vendor/bin/behat
```

### Manual Testing
- Test on multiple browsers
- Check mobile responsiveness
- Verify accessibility (WCAG 2.1)
- Test with different user roles

## Pull Request Process

### Branch Naming
- `feature/nphies-*` - NPHIES course features
- `feature/custom-*` - Custom plugins
- `bugfix/*` - Bug fixes
- `docs/*` - Documentation
- `security/*` - Security fixes

### PR Template
```markdown
## Description
Brief description of changes

## Type
- [ ] NPHIES Course Content
- [ ] Custom Plugin
- [ ] Theme Update
- [ ] Documentation
- [ ] Bug Fix
- [ ] Security Fix

## Testing Done
- [ ] Unit tests passing
- [ ] Manual testing completed
- [ ] Accessibility checked
- [ ] Security reviewed

## Related Issues
Fixes #issue_number

## Screenshots
(if applicable)
```

### Review Process
1. Submit PR with completed template
2. Automated tests run (CI/CD)
3. Code review by maintainers
4. Address feedback
5. Approval and merge

## Issue Reporting

### Bug Reports
Include:
- Moodle version (4.4.x)
- PHP version
- Browser/OS
- Steps to reproduce
- Expected vs actual behavior
- Error messages/logs

### Feature Requests
Include:
- Use case description
- Proposed solution
- Alternative approaches
- Impact assessment

## Documentation Guidelines

### Structure
- Clear headings and sections
- Code examples with explanations
- Screenshots where helpful
- Links to related resources

### Style
- Use markdown format
- Be concise and clear
- Include practical examples
- Keep audience in mind

## Contact

- **Development Team**: dev@brainsait.com
- **Course Content**: courses@brainsait.com
- **Security Issues**: security@brainsait.com
- **General Support**: support@brainsait.com

## Recognition

Contributors are recognized in:
- Project documentation
- Release notes
- Contributors file

## License

Contributions are licensed under GNU GPL v3 or later, consistent with Moodle.

---

**Thank you for contributing to BrainSAIT LMS Academy!**

Last Updated: October 16, 2025
