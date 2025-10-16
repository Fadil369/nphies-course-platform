# Code Review Checklist

## Overview
This checklist ensures consistent, high-quality code reviews for the BrainSAIT LMS Academy platform.

## General Guidelines
- [ ] Code follows project coding standards
- [ ] Changes are minimal and focused
- [ ] No unnecessary code changes
- [ ] No debugging code (console.log, var_dump, etc.)
- [ ] No commented-out code
- [ ] Proper error handling implemented
- [ ] Code is self-documenting with clear variable/function names

## Security Review
- [ ] No hardcoded credentials or secrets
- [ ] User input is validated and sanitized
- [ ] Output is properly escaped
- [ ] SQL queries use parameterized statements
- [ ] Authentication/authorization checks in place
- [ ] CSRF protection implemented
- [ ] XSS vulnerabilities addressed
- [ ] File upload security measures applied
- [ ] Sensitive data is encrypted
- [ ] No SQL injection vulnerabilities
- [ ] Session management is secure
- [ ] Access control properly implemented

## Code Quality
- [ ] Functions/methods have single responsibility
- [ ] Code is DRY (Don't Repeat Yourself)
- [ ] Proper abstraction levels
- [ ] Consistent naming conventions
- [ ] Magic numbers replaced with constants
- [ ] Error messages are meaningful
- [ ] No TODO comments without tracking issue
- [ ] Dead code removed
- [ ] Complex logic has explanatory comments
- [ ] Code complexity is reasonable

## Performance
- [ ] No N+1 database queries
- [ ] Database queries are optimized
- [ ] Appropriate indexes exist
- [ ] Large datasets are paginated
- [ ] Caching implemented where appropriate
- [ ] No memory leaks
- [ ] Efficient algorithms used
- [ ] Resource cleanup (connections, files, etc.)
- [ ] No blocking operations on main thread
- [ ] Static assets are minified (production)

## Testing
- [ ] Unit tests added for new code
- [ ] All tests pass
- [ ] Edge cases covered
- [ ] Error scenarios tested
- [ ] Integration tests updated
- [ ] Test coverage meets requirements (80%+)
- [ ] Manual testing performed
- [ ] Browser compatibility tested
- [ ] Mobile responsiveness verified
- [ ] Accessibility tested (WCAG 2.1)

## Moodle Specific
- [ ] Follows Moodle coding standards
- [ ] Uses Moodle DML abstraction layer
- [ ] Capabilities properly checked
- [ ] Context correctly used
- [ ] Strings are localizable (get_string)
- [ ] Uses Moodle cache API
- [ ] Follows plugin structure
- [ ] version.php updated correctly
- [ ] upgrade.php handles migrations
- [ ] Events triggered appropriately

## Database Changes
- [ ] Schema changes documented
- [ ] Migration scripts tested
- [ ] Rollback procedure exists
- [ ] Indexes added for foreign keys
- [ ] Data types appropriate
- [ ] Default values specified
- [ ] NULL handling considered
- [ ] Character set/collation correct
- [ ] Backup before migration

## API Changes
- [ ] API backward compatible or versioned
- [ ] Documentation updated
- [ ] Error responses standardized
- [ ] Rate limiting considered
- [ ] Input validation implemented
- [ ] Output format consistent
- [ ] Authentication/authorization working
- [ ] API tests added/updated
- [ ] Breaking changes documented
- [ ] Deprecation warnings added

## Documentation
- [ ] README updated if needed
- [ ] API documentation updated
- [ ] Inline code documentation added
- [ ] PHPDoc blocks complete
- [ ] Change log updated
- [ ] User guide updated
- [ ] Configuration examples provided
- [ ] Troubleshooting section added
- [ ] Screenshots included for UI changes
- [ ] Migration guide provided

## UI/UX Changes
- [ ] Consistent with existing design
- [ ] Responsive design implemented
- [ ] Accessibility standards met (WCAG 2.1)
- [ ] Loading states handled
- [ ] Error states handled
- [ ] Empty states handled
- [ ] Forms have proper validation
- [ ] User feedback provided (success/error messages)
- [ ] Keyboard navigation works
- [ ] Screen reader friendly

## Deployment
- [ ] Environment variables documented
- [ ] Configuration changes noted
- [ ] Deployment steps documented
- [ ] Rollback plan exists
- [ ] Database migrations tested
- [ ] Cache clearing documented
- [ ] Service restarts documented
- [ ] Monitoring/alerting updated
- [ ] Security implications noted
- [ ] Performance impact assessed

## NPHIES Specific
- [ ] NPHIES API integration follows guidelines
- [ ] HL7 FHIR resources properly structured
- [ ] OAuth 2.0 authentication working
- [ ] Error codes properly handled
- [ ] Rate limiting respected
- [ ] Sandbox testing completed
- [ ] Production credentials separated
- [ ] API versioning handled
- [ ] Compliance requirements met
- [ ] Audit logging implemented

## Git Hygiene
- [ ] Commit messages are descriptive
- [ ] One logical change per commit
- [ ] No merge commits in feature branch
- [ ] Branch name follows convention
- [ ] PR description complete
- [ ] Related issues linked
- [ ] No merge conflicts
- [ ] Changelog entry added
- [ ] Version numbers updated
- [ ] Tags created if needed

## Reviewer Actions
- [ ] Code logic reviewed
- [ ] Security concerns addressed
- [ ] Performance implications understood
- [ ] Test coverage verified
- [ ] Documentation reviewed
- [ ] Questions asked and answered
- [ ] Suggestions provided constructively
- [ ] Approval granted or changes requested
- [ ] Follow-up items tracked

## Author Responsibilities
- [ ] Self-review performed before requesting review
- [ ] All checks passed
- [ ] Reviewer feedback addressed
- [ ] Discussion points resolved
- [ ] Thank reviewer for their time
- [ ] Update tracking issue status
- [ ] Monitor deployment
- [ ] Respond to production issues

## Post-Merge Actions
- [ ] Monitor error logs
- [ ] Verify deployment successful
- [ ] Check performance metrics
- [ ] Close related issues
- [ ] Update project board
- [ ] Notify stakeholders
- [ ] Document lessons learned
- [ ] Archive branch

## Critical Review Areas

### Security Critical (Required Review)
- Authentication mechanisms
- Authorization checks
- Data encryption
- API security
- Payment processing
- User data handling
- File uploads
- External API integrations

### Performance Critical (Required Review)
- Database queries
- Large data processing
- API endpoints
- Caching strategies
- Resource intensive operations
- Background jobs
- Third-party API calls

### Business Critical (Required Review)
- NPHIES integration
- Course enrollment
- Certificate generation
- Payment processing
- Grade calculations
- User management
- Reporting features

## Review Sign-off

### Reviewer Information
- **Reviewer Name**: _______________
- **Review Date**: _______________
- **Review Duration**: _______________

### Review Outcome
- [ ] ✅ Approved - Ready to merge
- [ ] 🔄 Changes Requested - Address comments and resubmit
- [ ] ❌ Rejected - Fundamental issues need resolution

### Additional Comments
```
[Add any additional context, concerns, or recommendations]
```

## Resources
- [Moodle Coding Style](https://moodledev.io/general/development/policies/codingstyle)
- [OWASP Security Guidelines](https://owasp.org/)
- [PHP The Right Way](https://phptherightway.com/)
- [NPHIES API Documentation](https://nphies.sa)
- [Project SECURITY.md](./SECURITY.md)
- [Project CONTRIBUTING.md](./CONTRIBUTING_BRAINSAIT.md)

---

**Last Updated**: October 16, 2025  
**Version**: 1.0
