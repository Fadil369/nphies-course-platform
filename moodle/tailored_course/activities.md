# NPHIES Course Activities Guide
## دليل أنشطة دورة NPHIES

### Overview | نظرة عامة

This document outlines interactive activities, hands-on exercises, and practical assignments for the NPHIES Healthcare Insurance Integration course. Each activity is designed to reinforce learning objectives and provide real-world application experience.

تحدد هذه الوثيقة الأنشطة التفاعلية والتمارين العملية والمهام التطبيقية لدورة تكامل التأمين الصحي NPHIES. كل نشاط مصمم لتعزيز الأهداف التعليمية وتوفير تجربة تطبيق في العالم الحقيقي.

---

## Module 1 Activities | أنشطة الوحدة الأولى

### Activity 1.1: Stakeholder Mapping Workshop | ورشة رسم خريطة أصحاب المصلحة

**Type:** Interactive Group Exercise | تمرين جماعي تفاعلي
**Duration:** 45 minutes | المدة: 45 دقيقة
**Tools:** Miro/Mural collaborative board | لوحة تعاونية

**Objective | الهدف:**
Map the complete ecosystem of Saudi healthcare insurance stakeholders and their relationships.

رسم النظام البيئي الكامل لأصحاب المصلحة في التأمين الصحي السعودي وعلاقاتهم.

**Instructions | التعليمات:**

1. **Phase 1: Stakeholder Identification (15 min)**
   - List all stakeholders in Saudi healthcare insurance
   - Categorize by sector (government, private, technology)
   - Include international partners and vendors

2. **Phase 2: Relationship Mapping (20 min)**
   - Draw connections between stakeholders
   - Identify data flows and financial relationships
   - Mark regulatory oversight connections

3. **Phase 3: Impact Analysis (10 min)**
   - Assess influence level of each stakeholder
   - Identify key decision makers
   - Highlight NPHIES integration touchpoints

**Deliverables | المخرجات:**
- Interactive stakeholder map
- Influence/interest matrix
- Integration priority ranking

**Assessment Criteria | معايير التقييم:**
- Completeness of stakeholder identification (25%)
- Accuracy of relationship mapping (25%)
- Quality of analysis and insights (25%)
- Collaboration and participation (25%)

---

### Activity 1.2: Healthcare Market Analysis Simulation | محاكاة تحليل السوق الصحي

**Type:** Data Analysis Exercise | تمرين تحليل البيانات
**Duration:** 60 minutes | المدة: 60 دقيقة
**Tools:** Excel/Google Sheets with market data | بيانات السوق

**Scenario | السيناريو:**
You are a healthcare consultant analyzing the Saudi insurance market for a new hospital planning NPHIES integration.

أنت مستشار رعاية صحية تحلل سوق التأمين السعودي لمستشفى جديد يخطط لتكامل NPHIES.

**Market Data Provided:**
```json
{
  "total_market_size": "45_billion_SAR",
  "annual_growth_rate": "8.5%",
  "major_insurers": [
    {"name": "Bupa Arabia", "market_share": "28%", "nphies_status": "fully_integrated"},
    {"name": "Tawuniya", "market_share": "22%", "nphies_status": "advanced"},
    {"name": "Malath", "market_share": "15%", "nphies_status": "in_progress"}
  ],
  "provider_segments": {
    "public_hospitals": {"count": 280, "bed_capacity": 45000},
    "private_hospitals": {"count": 220, "bed_capacity": 25000},
    "clinics": {"count": 2500, "services": "outpatient"}
  }
}
```

**Tasks | المهام:**
1. Calculate market opportunity for new provider
2. Analyze competitive landscape
3. Assess NPHIES integration benefits
4. Develop market entry recommendations

---

## Module 2 Activities | أنشطة الوحدة الثانية

### Activity 2.1: NPHIES API Integration Lab | مختبر تكامل API NPHIES

**Type:** Hands-on Coding Exercise | تمرين برمجة عملي
**Duration:** 90 minutes | المدة: 90 دقيقة
**Tools:** Python environment, NPHIES sandbox | بيئة Python، sandbox NPHIES

**Learning Objectives | الأهداف التعليمية:**
- Implement OAuth 2.0 authentication with NPHIES
- Create and validate FHIR resources
- Handle API responses and errors
- Test integration workflows

**Lab Setup | إعداد المختبر:**

```python
# Required packages
pip install requests fhir.resources python-dotenv pytest

# Environment configuration
NPHIES_SANDBOX_URL=https://sandbox.nphies.sa
CLIENT_ID=your_sandbox_client_id
CLIENT_SECRET=your_sandbox_client_secret
```

**Exercise Steps | خطوات التمرين:**

**Step 1: Authentication Implementation**
```python
class NPHIESAuthenticator:
    def __init__(self, client_id, client_secret, base_url):
        # TODO: Implement initialization
        pass
    
    def authenticate(self):
        # TODO: Implement OAuth 2.0 flow
        # Return: access_token or None
        pass
    
    def get_headers(self):
        # TODO: Return authenticated headers
        pass

# Test your implementation
auth = NPHIESAuthenticator(CLIENT_ID, CLIENT_SECRET, SANDBOX_URL)
assert auth.authenticate() == True
print("✓ Authentication successful")
```

**Step 2: Patient Resource Creation**
```python
def create_saudi_patient(patient_data):
    # TODO: Create FHIR Patient resource
    # Include: BrainSAIT OID, bilingual names, Saudi extensions
    pass

# Test data
test_patient = {
    "national_id": "1234567890",
    "name_ar": "محمد أحمد الخالد",
    "name_en": "Mohammed Ahmed Al-Khalid",
    "birth_date": "1985-03-15",
    "gender": "male",
    "nationality": "SA"
}

patient_resource = create_saudi_patient(test_patient)
# TODO: Validate resource against FHIR R4 schema
```

**Step 3: API Integration Test**
```python
def test_patient_submission(auth, patient_resource):
    # TODO: Submit patient to NPHIES sandbox
    # Handle: success response, validation errors, network issues
    pass

# Run integration test
result = test_patient_submission(auth, patient_resource)
print(f"Integration test: {'PASSED' if result else 'FAILED'}")
```

**Assessment | التقييم:**
- Code quality and structure (30%)
- Correct FHIR implementation (25%)
- Error handling (20%)
- Testing and validation (25%)

---

### Activity 2.2: Architecture Design Challenge | تحدي تصميم الهندسة

**Type:** System Design Exercise | تمرين تصميم النظام
**Duration:** 75 minutes | المدة: 75 دقيقة
**Tools:** Draw.io or Lucidchart | أدوات الرسم

**Challenge | التحدي:**
Design a complete integration architecture for King Abdulaziz Medical City (500 beds) to connect with NPHIES.

صمم هندسة تكامل كاملة لمدينة الملك عبدالعزيز الطبية (500 سرير) للاتصال مع NPHIES.

**Requirements | المتطلبات:**
- Handle 1000+ daily transactions
- Support real-time eligibility checks
- Ensure 99.9% uptime
- Comply with security standards
- Support Arabic/English interfaces

**Deliverables | المخرجات:**
1. High-level architecture diagram
2. Data flow documentation
3. Security implementation plan
4. Scalability considerations
5. Disaster recovery strategy

---

## Module 3 Activities | أنشطة الوحدة الثالثة

### Activity 3.1: Provider Registration Simulation | محاكاة تسجيل مقدم الخدمة

**Type:** Role-Playing Exercise | تمرين لعب الأدوار
**Duration:** 60 minutes | المدة: 60 دقيقة
**Participants:** 4-6 students per group | 4-6 طلاب لكل مجموعة

**Roles | الأدوار:**
- Healthcare Provider Representative | ممثل مقدم الرعاية الصحية
- NPHIES Registration Officer | موظف تسجيل NPHIES
- Technical Integration Specialist | أخصائي التكامل التقني
- Compliance Auditor | مدقق الامتثال

**Scenario | السيناريو:**
Al-Noor Specialist Hospital wants to register with NPHIES. Navigate the complete registration process including documentation, technical assessment, and compliance validation.

مستشفى النور التخصصي يريد التسجيل مع NPHIES. تنقل عبر عملية التسجيل الكاملة بما في ذلك التوثيق والتقييم التقني والتحقق من الامتثال.

**Process Flow | تدفق العملية:**
1. Initial application submission
2. Documentation review
3. Technical assessment
4. Security audit
5. Compliance validation
6. Certificate issuance
7. Integration testing

**Learning Outcomes | نتائج التعلم:**
- Understand registration complexities
- Practice stakeholder communication
- Learn compliance requirements
- Experience problem-solving scenarios

---

### Activity 3.2: Certificate Management Workshop | ورشة إدارة الشهادات

**Type:** Technical Hands-on Lab | مختبر تقني عملي
**Duration:** 90 minutes | المدة: 90 دقيقة
**Tools:** OpenSSL, certificate management tools | أدوات إدارة الشهادات

**Objectives | الأهداف:**
- Generate certificate signing requests (CSR)
- Install and configure digital certificates
- Implement mutual TLS (mTLS)
- Test certificate-based authentication

**Lab Exercises | تمارين المختبر:**

**Exercise 1: CSR Generation**
```bash
# Generate private key
openssl genrsa -out nphies-provider.key 2048

# Create certificate signing request
openssl req -new -key nphies-provider.key -out nphies-provider.csr \
    -subj "/C=SA/ST=Riyadh/L=Riyadh/O=Al-Noor Hospital/CN=api.alnoor.sa"

# Verify CSR
openssl req -text -noout -verify -in nphies-provider.csr
```

**Exercise 2: Certificate Installation**
```python
import ssl
import requests
from cryptography import x509

def install_certificate(cert_path, key_path):
    # TODO: Load and validate certificate
    # TODO: Create SSL context
    # TODO: Test HTTPS connection
    pass

def test_mtls_connection(cert_path, key_path, url):
    # TODO: Implement mTLS test
    # TODO: Verify certificate chain
    # TODO: Handle SSL errors
    pass
```

**Exercise 3: Certificate Validation**
```python
def validate_nphies_certificate(cert_path):
    """Validate certificate against NPHIES requirements"""
    # TODO: Check certificate authority
    # TODO: Verify expiration date
    # TODO: Validate key usage
    # TODO: Check subject alternative names
    pass
```

---

## Module 4 Activities | أنشطة الوحدة الرابعة

### Activity 4.1: FHIR Resource Builder Challenge | تحدي بناء موارد FHIR

**Type:** Competitive Coding Exercise | تمرين برمجة تنافسي
**Duration:** 120 minutes | المدة: 120 دقيقة
**Format:** Individual or pairs | فردي أو أزواج

**Challenge Scenarios | سيناريوهات التحدي:**

**Scenario 1: Emergency Department Visit**
Create complete FHIR resources for:
- Patient: Ahmed Al-Rashid, 45, chest pain
- Organization: King Faisal Hospital Emergency
- Encounter: Emergency visit with cardiac workup
- Procedures: ECG, blood tests, cardiac catheterization
- Coverage: Bupa Arabia insurance

**Scenario 2: Maternity Care Episode**
Create FHIR resources for:
- Patient: Fatima Al-Zahra, 28, pregnant
- Practitioner: Dr. Sarah Al-Mahmoud, OB/GYN
- Encounter: Prenatal visit at 32 weeks
- Observations: Vital signs, fetal heart rate
- Coverage: Tawuniya maternity coverage

**Scoring Criteria | معايير التسجيل:**
- FHIR R4 compliance (25%)
- BrainSAIT OID implementation (20%)
- Saudi-specific extensions (20%)
- Bilingual support (15%)
- Code quality (20%)

**Bonus Points | نقاط إضافية:**
- Creative use of extensions (+5%)
- Comprehensive validation (+5%)
- Performance optimization (+5%)

---

### Activity 4.2: Resource Validation Workshop | ورشة التحقق من الموارد

**Type:** Quality Assurance Exercise | تمرين ضمان الجودة
**Duration:** 75 minutes | المدة: 75 دقيقة
**Tools:** FHIR validator, custom validation tools | أدوات التحقق

**Workshop Structure | هيكل الورشة:**

**Phase 1: Validation Tool Setup (15 min)**
```bash
# Install FHIR validator
npm install -g fhir-validator

# Setup custom NPHIES profiles
git clone https://github.com/nphies-sa/fhir-profiles
```

**Phase 2: Resource Validation (45 min)**
Students receive intentionally flawed FHIR resources and must:
1. Identify validation errors
2. Fix compliance issues
3. Implement missing extensions
4. Verify against NPHIES profiles

**Phase 3: Peer Review (15 min)**
- Exchange resources with another team
- Perform validation review
- Provide improvement feedback

**Sample Validation Errors:**
```json
{
  "errors": [
    "Missing required identifier system",
    "Invalid nationality extension format",
    "Bilingual name not provided",
    "BrainSAIT OID namespace incorrect"
  ]
}
```

---

## Cross-Module Activities | الأنشطة متعددة الوحدات

### Capstone Project: Hospital Integration Implementation | المشروع النهائي: تطبيق تكامل المستشفى

**Type:** Comprehensive Project | مشروع شامل
**Duration:** 4 weeks (spans multiple modules) | المدة: 4 أسابيع
**Team Size:** 3-4 students | حجم الفريق: 3-4 طلاب

**Project Scope | نطاق المشروع:**
Design and implement a complete NPHIES integration solution for a fictional 300-bed hospital.

تصميم وتطبيق حل تكامل NPHIES كامل لمستشفى خيالي بـ 300 سرير.

**Deliverables | المخرجات:**

**Week 1: Analysis and Design**
- Stakeholder analysis report
- Technical architecture document
- Integration timeline and milestones
- Risk assessment matrix

**Week 2: Implementation Phase 1**
- Authentication system implementation
- Basic FHIR resource creation
- Provider registration simulation
- Initial connectivity testing

**Week 3: Implementation Phase 2**
- Complete patient management workflow
- Claims processing implementation
- Coverage verification system
- Error handling and logging

**Week 4: Testing and Presentation**
- Comprehensive testing suite
- Performance benchmarking
- Security assessment
- Final presentation to industry panel

**Assessment Rubric | معايير التقييم:**
- Technical implementation (40%)
- Documentation quality (20%)
- Innovation and creativity (15%)
- Presentation and communication (15%)
- Teamwork and collaboration (10%)

---

### Industry Case Study Analysis | تحليل دراسات الحالة الصناعية

**Type:** Research and Analysis Project | مشروع بحث وتحليل
**Duration:** 2 weeks | المدة: أسبوعان
**Format:** Individual research | بحث فردي

**Available Case Studies:**
1. **King Faisal Specialist Hospital NPHIES Integration**
2. **Bupa Arabia Claims Processing Optimization**
3. **National Guard Health Affairs Digital Transformation**
4. **Tawuniya Provider Network Expansion**

**Research Requirements | متطلبات البحث:**
- Interview healthcare professionals (minimum 2)
- Analyze technical implementation details
- Assess business impact and ROI
- Identify lessons learned and best practices
- Propose improvement recommendations

**Report Structure | هيكل التقرير:**
1. Executive Summary (1 page)
2. Background and Context (2 pages)
3. Technical Implementation Analysis (3 pages)
4. Business Impact Assessment (2 pages)
5. Lessons Learned and Recommendations (2 pages)
6. Appendices (interviews, data, references)

---

## Assessment and Grading | التقييم والدرجات

### Activity Grading Distribution | توزيع درجات الأنشطة

```
Module Activities (40% of total grade):
├── Module 1 Activities: 8%
├── Module 2 Activities: 10%
├── Module 3 Activities: 10%
├── Module 4 Activities: 12%

Cross-Module Projects (35% of total grade):
├── Capstone Project: 25%
├── Case Study Analysis: 10%

Participation and Engagement (25% of total grade):
├── Discussion Forums: 10%
├── Peer Reviews: 8%
├── Live Session Participation: 7%
```

### Quality Standards | معايير الجودة

**Excellent (90-100%)**
- Exceeds all requirements
- Demonstrates innovation and creativity
- Shows deep understanding of concepts
- Provides valuable insights and recommendations

**Proficient (80-89%)**
- Meets all requirements completely
- Shows good understanding of concepts
- Implements solutions correctly
- Demonstrates practical application skills

**Developing (70-79%)**
- Meets most requirements
- Shows basic understanding
- Implementation has minor issues
- Needs improvement in some areas

**Beginning (60-69%)**
- Meets minimum requirements
- Limited understanding demonstrated
- Implementation has significant issues
- Requires substantial improvement

---

## Support and Resources | الدعم والموارد

### Technical Support | الدعم التقني
- 24/7 sandbox environment access
- Technical mentorship sessions
- Code review and feedback
- Troubleshooting assistance

### Learning Resources | موارد التعلم
- NPHIES official documentation
- FHIR R4 specification
- Saudi healthcare regulations
- Industry best practices guides

### Collaboration Tools | أدوات التعاون
- Slack workspace for discussions
- GitHub repositories for code sharing
- Zoom sessions for group work
- Miro boards for collaborative design

This comprehensive activities guide ensures hands-on learning, practical application, and real-world readiness for NPHIES integration professionals.
