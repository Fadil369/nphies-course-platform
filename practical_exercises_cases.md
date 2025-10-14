# Practical Exercises & Case Studies
## Real-World NPHIES Integration Scenarios and Hands-On Labs

### Lab Environment Setup

#### Virtual NPHIES Sandbox
```yaml
# Docker Compose for NPHIES Lab Environment
version: '3.8'
services:
  nphies-simulator:
    image: brainsait/nphies-simulator:latest
    ports:
      - "8080:8080"
      - "8443:8443"
    environment:
      - NPHIES_ENV=sandbox
      - FHIR_VERSION=R4
      - OID_NAMESPACE=1.3.6.1.4.1.61026
    volumes:
      - ./config:/app/config
      - ./data:/app/data
    
  fhir-server:
    image: hapiproject/hapi:latest
    ports:
      - "8081:8080"
    environment:
      - hapi.fhir.fhir_version=R4
      - hapi.fhir.subscription.resthook_enabled=true
    
  database:
    image: postgres:13
    environment:
      - POSTGRES_DB=nphies_lab
      - POSTGRES_USER=student
      - POSTGRES_PASSWORD=learning123
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

### Module 1 Exercises: Healthcare System Analysis

#### Exercise 1.1: Stakeholder Mapping Workshop
**Objective:** Map relationships between Saudi healthcare stakeholders
**Duration:** 45 minutes
**Tools:** Interactive diagramming tool, stakeholder database

**Instructions:**
1. **Scenario:** You're consulting for a new private hospital in Riyadh
2. **Task:** Create comprehensive stakeholder map including:
   - Ministry of Health (MOH)
   - Council of Cooperative Health Insurance (CCHI)
   - Insurance companies (Bupa, Tawuniya, etc.)
   - Healthcare providers
   - Technology vendors
   - Patients and beneficiaries

**Deliverable:** Interactive stakeholder relationship diagram with:
- Influence/interest matrix
- Communication pathways
- Regulatory dependencies
- Integration touchpoints

**Assessment Criteria:**
- Completeness of stakeholder identification (25%)
- Accuracy of relationship mapping (25%)
- Understanding of regulatory framework (25%)
- Quality of visual presentation (25%)

#### Exercise 1.2: Market Analysis Simulation
**Objective:** Analyze insurance market dynamics and competitive landscape
**Duration:** 60 minutes
**Tools:** Market data dashboard, financial modeling spreadsheet

**Scenario Data:**
```json
{
  "market_data": {
    "total_insured_population": 13500000,
    "market_segments": {
      "mandatory_insurance": {
        "population": 8500000,
        "growth_rate": 0.08,
        "avg_premium": 2400
      },
      "voluntary_insurance": {
        "population": 5000000,
        "growth_rate": 0.12,
        "avg_premium": 4800
      }
    },
    "major_insurers": [
      {
        "name": "Bupa Arabia",
        "market_share": 0.28,
        "claims_ratio": 0.82,
        "nphies_integration": "complete"
      },
      {
        "name": "Tawuniya",
        "market_share": 0.22,
        "claims_ratio": 0.79,
        "nphies_integration": "partial"
      }
    ]
  }
}
```

**Tasks:**
1. Calculate market size and growth projections
2. Analyze competitive positioning
3. Identify integration opportunities
4. Develop market entry strategy for new provider

### Module 2 Exercises: NPHIES Technical Implementation

#### Exercise 2.1: API Authentication Lab
**Objective:** Implement OAuth 2.0 authentication with NPHIES
**Duration:** 90 minutes
**Tools:** Postman, VS Code, NPHIES sandbox

**Step-by-Step Implementation:**

```python
# Lab Exercise: NPHIES Authentication Implementation
import requests
import base64
import json
from datetime import datetime, timedelta

class NPHIESAuthenticator:
    def __init__(self, client_id, client_secret, base_url):
        self.client_id = client_id
        self.client_secret = client_secret
        self.base_url = base_url
        self.access_token = None
        self.token_expires = None
    
    def get_client_credentials(self):
        """Encode client credentials for Basic Auth"""
        credentials = f"{self.client_id}:{self.client_secret}"
        encoded = base64.b64encode(credentials.encode()).decode()
        return f"Basic {encoded}"
    
    def authenticate(self):
        """
        TODO: Implement OAuth 2.0 client credentials flow
        
        Steps:
        1. Prepare authentication request
        2. Send POST request to token endpoint
        3. Parse response and extract access token
        4. Store token and expiration time
        5. Handle errors appropriately
        
        Endpoint: {base_url}/oauth/token
        Grant Type: client_credentials
        Scope: read write
        """
        # STUDENT IMPLEMENTATION REQUIRED
        pass
    
    def get_access_token(self):
        """
        TODO: Return valid access token
        
        Requirements:
        - Check if current token is still valid
        - Refresh token if expired
        - Return None if authentication fails
        """
        # STUDENT IMPLEMENTATION REQUIRED
        pass
    
    def make_authenticated_request(self, endpoint, method='GET', data=None):
        """
        TODO: Make authenticated API request
        
        Requirements:
        - Include Authorization header with Bearer token
        - Set appropriate Content-Type headers
        - Handle authentication errors (401, 403)
        - Return response object or None
        """
        # STUDENT IMPLEMENTATION REQUIRED
        pass

# Test Cases for Student Implementation
def test_authentication():
    """Test cases to validate student implementation"""
    auth = NPHIESAuthenticator(
        client_id="test_client_123",
        client_secret="test_secret_456", 
        base_url="https://sandbox.nphies.sa"
    )
    
    # Test 1: Successful authentication
    assert auth.authenticate() == True
    assert auth.access_token is not None
    
    # Test 2: Token retrieval
    token = auth.get_access_token()
    assert token is not None
    assert len(token) > 20
    
    # Test 3: Authenticated request
    response = auth.make_authenticated_request("/Patient")
    assert response is not None
    assert response.status_code in [200, 404]
    
    print("All authentication tests passed!")

if __name__ == "__main__":
    test_authentication()
```

**Lab Deliverables:**
1. Complete authentication implementation
2. Successful test case execution
3. Error handling documentation
4. Security best practices report

#### Exercise 2.2: FHIR Resource Creation Workshop
**Objective:** Create and validate Saudi-specific FHIR resources
**Duration:** 120 minutes
**Tools:** FHIR validator, JSON editor, BrainSAIT OID generator

**Patient Resource Creation Challenge:**
```json
{
  "challenge": "Create a complete FHIR Patient resource for a Saudi patient",
  "requirements": {
    "patient_details": {
      "national_id": "1234567890",
      "iqama_number": "2345678901",
      "name_arabic": "محمد عبدالله الأحمد",
      "name_english": "Mohammed Abdullah Al-Ahmad",
      "gender": "male",
      "birth_date": "1985-03-15",
      "phone": "+966501234567",
      "address": "الرياض، المملكة العربية السعودية",
      "nationality": "Saudi"
    },
    "technical_requirements": {
      "use_brainsait_oid": true,
      "country_code": "SA",
      "include_extensions": ["nationality", "sponsor_type"],
      "validate_against_nphies_profile": true
    }
  }
}
```

**Student Implementation Template:**
```json
{
  "resourceType": "Patient",
  "id": "TODO: Generate unique ID",
  "identifier": [
    {
      "use": "TODO: Specify use type",
      "system": "TODO: Use BrainSAIT OID for Saudi patients",
      "value": "TODO: Patient national ID"
    }
  ],
  "name": [
    {
      "TODO": "Implement bilingual name support"
    }
  ],
  "extension": [
    {
      "TODO": "Add Saudi-specific extensions"
    }
  ]
}
```

### Module 5 Case Studies: Claims Processing Scenarios

#### Case Study 5.1: Emergency Department Visit
**Scenario:** Complex emergency case with multiple procedures and medications

**Patient Background:**
- Ahmed Al-Rashid, 45-year-old Saudi male
- Bupa Arabia insurance holder
- Presents to King Faisal Hospital ER with chest pain
- Requires cardiac catheterization and overnight observation

**Clinical Timeline:**
```
14:30 - Patient arrival and triage
14:45 - Initial assessment and ECG
15:00 - Blood work ordered (Troponin, CBC, BMP)
15:30 - Cardiology consultation requested
16:00 - Pre-authorization required for cardiac cath
16:15 - NPHIES eligibility check initiated
16:20 - Coverage confirmed, pre-auth submitted
17:00 - Pre-authorization approved
17:30 - Cardiac catheterization performed
19:00 - Procedure completed, observation ordered
08:00+1 - Patient discharged with medications
```

**NPHIES Integration Points:**
1. **Eligibility Verification (16:15)**
   ```json
   {
     "resourceType": "CoverageEligibilityRequest",
     "status": "active",
     "purpose": ["validation"],
     "patient": {"reference": "Patient/ahmed-al-rashid"},
     "servicedDate": "2025-10-14",
     "insurance": [{
       "focal": true,
       "coverage": {"reference": "Coverage/bupa-arabia-001"}
     }]
   }
   ```

2. **Pre-Authorization Request (16:20)**
   ```json
   {
     "resourceType": "CoverageEligibilityRequest", 
     "status": "active",
     "purpose": ["auth-requirements"],
     "patient": {"reference": "Patient/ahmed-al-rashid"},
     "item": [{
       "category": {
         "coding": [{
           "system": "http://nphies.sa/terminology/service-category",
           "code": "diagnostic",
           "display": "Diagnostic Procedure"
         }]
       },
       "productOrService": {
         "coding": [{
           "system": "http://nphies.sa/terminology/cpt",
           "code": "93458",
           "display": "Cardiac catheterization"
         }]
       }
     }]
   }
   ```

**Student Tasks:**
1. Create complete FHIR Encounter resource
2. Generate appropriate Procedure resources
3. Submit claims bundle to NPHIES
4. Handle pre-authorization workflow
5. Track claim status and payments
6. Generate financial reconciliation report

**Expected Outcomes:**
- Pre-authorization approval within 45 minutes
- Claims submission within 24 hours
- Payment processing within 5 business days
- Zero claim denials due to technical errors

#### Case Study 5.2: Chronic Disease Management
**Scenario:** Diabetes patient with quarterly follow-ups and medication refills

**Patient Profile:**
- Fatima Al-Zahra, 52-year-old female
- Type 2 diabetes diagnosed 8 years ago
- Tawuniya insurance coverage
- Regular endocrinologist visits
- Multiple medications and supplies

**Annual Care Plan:**
```
Quarterly Visits (4x/year):
- Endocrinologist consultation
- HbA1c and lipid panel
- Diabetic foot examination
- Medication review and adjustment

Monthly Supplies:
- Blood glucose test strips (100 count)
- Lancets (100 count)
- Insulin pens (as prescribed)

Annual Requirements:
- Ophthalmology screening
- Nephrology consultation
- Diabetes education session
```

**NPHIES Integration Challenges:**
1. **Benefit Verification:** Ensure coverage for all diabetes-related services
2. **Prior Authorization:** Some medications require pre-approval
3. **Quantity Limits:** Monitor supply dispensing limits
4. **Care Coordination:** Track multi-provider care plan
5. **Outcome Reporting:** Submit quality metrics to NPHIES

**Implementation Exercise:**
```python
class DiabetesCareManager:
    def __init__(self, nphies_client):
        self.client = nphies_client
        self.care_plan_template = self.load_diabetes_care_plan()
    
    def create_care_plan(self, patient_id, insurance_coverage):
        """
        TODO: Create FHIR CarePlan resource for diabetes management
        
        Requirements:
        - Include all quarterly and annual activities
        - Set appropriate timing and frequency
        - Link to relevant clinical guidelines
        - Include outcome measures and goals
        """
        pass
    
    def verify_medication_coverage(self, medication_list, coverage_id):
        """
        TODO: Check insurance coverage for diabetes medications
        
        Requirements:
        - Query NPHIES formulary
        - Check quantity limits and restrictions
        - Identify prior authorization requirements
        - Return coverage summary with copay information
        """
        pass
    
    def submit_quarterly_claims(self, encounter_data, procedures, medications):
        """
        TODO: Submit comprehensive claims bundle for quarterly visit
        
        Requirements:
        - Create Encounter resource
        - Include all Procedure resources
        - Add MedicationRequest resources
        - Bundle all resources for atomic submission
        - Handle any validation errors
        """
        pass
    
    def track_care_outcomes(self, patient_id, measurement_period):
        """
        TODO: Generate outcome report for quality metrics
        
        Requirements:
        - Calculate HbA1c trends
        - Track medication adherence
        - Monitor complication rates
        - Submit quality measures to NPHIES
        """
        pass
```

### Module 7 Exercises: Advanced Integration Scenarios

#### Exercise 7.1: Multi-Provider Coordination
**Objective:** Implement care coordination across multiple healthcare providers
**Duration:** 180 minutes
**Complexity:** Advanced

**Scenario Setup:**
Patient requires coordinated care across:
- Primary care physician (initial diagnosis)
- Specialist consultant (treatment planning)
- Hospital (procedure execution)
- Rehabilitation center (post-procedure care)
- Pharmacy (medication management)

**Technical Challenges:**
1. **Data Sharing:** Secure FHIR resource sharing between providers
2. **Authorization:** Manage consent and access permissions
3. **Workflow Coordination:** Synchronize care activities
4. **Claims Coordination:** Prevent duplicate billing
5. **Quality Reporting:** Aggregate outcomes across providers

**Implementation Framework:**
```python
class CareCoordinationHub:
    def __init__(self, nphies_client):
        self.client = nphies_client
        self.providers = {}
        self.shared_care_plans = {}
    
    def register_provider(self, provider_id, capabilities, nphies_endpoint):
        """Register healthcare provider in coordination network"""
        pass
    
    def create_shared_care_plan(self, patient_id, coordinating_providers):
        """Create multi-provider care plan with defined responsibilities"""
        pass
    
    def manage_referrals(self, from_provider, to_provider, patient_id, reason):
        """Handle referral workflow with NPHIES integration"""
        pass
    
    def coordinate_claims_submission(self, care_episode_id):
        """Ensure coordinated claims submission without duplication"""
        pass
```

### Assessment Rubrics and Grading Schemes

#### Practical Exercise Grading Rubric

**Technical Implementation (40%)**
- Code Quality and Structure (10%)
- FHIR Compliance and Validation (10%)
- NPHIES Integration Accuracy (10%)
- Error Handling and Edge Cases (10%)

**Problem-Solving Approach (30%)**
- Requirements Analysis (10%)
- Solution Design and Architecture (10%)
- Implementation Strategy (10%)

**Professional Skills (20%)**
- Documentation Quality (10%)
- Code Comments and Clarity (5%)
- Testing and Validation (5%)

**Innovation and Optimization (10%)**
- Creative Problem Solving (5%)
- Performance Optimization (5%)

#### Case Study Analysis Rubric

**Clinical Understanding (25%)**
- Accurate interpretation of medical scenarios
- Understanding of healthcare workflows
- Knowledge of Saudi healthcare context

**Technical Proficiency (35%)**
- Correct FHIR resource implementation
- Proper NPHIES API usage
- Integration best practices

**Business Impact Analysis (25%)**
- Revenue cycle implications
- Operational efficiency considerations
- Compliance and risk assessment

**Communication and Presentation (15%)**
- Clear documentation and reporting
- Effective visual presentations
- Professional communication skills

### Continuous Assessment Strategy

#### Weekly Progress Tracking
- Completion of hands-on labs (20%)
- Participation in discussion forums (15%)
- Peer review contributions (10%)
- Quiz performance (15%)

#### Module-Level Assessments
- Technical implementation projects (25%)
- Case study analysis reports (15%)

#### Final Capstone Project
- Comprehensive NPHIES integration solution (40%)
- Presentation to industry panel (20%)
- Peer evaluation and feedback (20%)

This comprehensive practical exercise framework ensures students gain real-world experience with NPHIES integration while developing the technical and professional skills needed for successful healthcare technology implementation.
