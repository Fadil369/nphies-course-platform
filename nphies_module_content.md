# NPHIES Course Module Content
## Detailed Content Development for Saudi Healthcare Insurance Course

### Module 2 Detailed Content: NPHIES Platform Foundation

#### Lesson 2.1: NPHIES Architecture Overview
**Content Type:** Interactive Video Lecture + Virtual Lab

**Video Script (15 minutes):**
```
Welcome to NPHIES Platform Foundation. Today we'll explore the technical architecture that powers Saudi Arabia's national health information exchange.

[Animation: Saudi Arabia map with healthcare facilities connecting to central NPHIES hub]

NPHIES serves as the central nervous system for healthcare insurance in Saudi Arabia, processing over 2 million transactions daily across 500+ healthcare providers.

Key Components:
1. API Gateway Layer - Handles authentication and routing
2. Service Mesh - Manages microservices communication  
3. Data Lake - Stores structured and unstructured health data
4. Analytics Engine - Provides real-time insights and reporting
5. Security Layer - Ensures HIPAA and local compliance

[Interactive Diagram: Click each component to explore details]
```

**Virtual Lab Exercise:**
- NPHIES Architecture Explorer
- Component interaction simulator
- Data flow visualization tool

#### Lesson 2.2: API Integration Fundamentals
**Content Type:** Hands-on Coding Workshop

**Code Examples:**
```python
# NPHIES Authentication Example
import requests
import jwt
from datetime import datetime, timedelta

class NPHIESClient:
    def __init__(self, client_id, client_secret, base_url):
        self.client_id = client_id
        self.client_secret = client_secret
        self.base_url = base_url
        self.access_token = None
    
    def authenticate(self):
        """Authenticate with NPHIES using OAuth 2.0"""
        auth_url = f"{self.base_url}/oauth/token"
        payload = {
            "grant_type": "client_credentials",
            "client_id": self.client_id,
            "client_secret": self.client_secret,
            "scope": "read write"
        }
        
        response = requests.post(auth_url, data=payload)
        if response.status_code == 200:
            self.access_token = response.json()["access_token"]
            return True
        return False
    
    def get_headers(self):
        """Get authenticated headers for API calls"""
        return {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/fhir+json",
            "Accept": "application/fhir+json"
        }
```

**Interactive Exercise:**
- API authentication simulator
- Request/response builder
- Error handling scenarios

---

### Module 4 Detailed Content: FHIR R4 Implementation

#### Lesson 4.1: Saudi-Specific FHIR Profiles
**Content Type:** Interactive Tutorial + Code Lab

**FHIR Patient Resource Example:**
```json
{
  "resourceType": "Patient",
  "id": "saudi-patient-001",
  "identifier": [
    {
      "use": "official",
      "system": "urn:oid:1.3.6.1.4.1.61026.2.1",
      "value": "1234567890"
    },
    {
      "use": "secondary", 
      "system": "http://nphies.sa/identifier/iqama",
      "value": "2345678901"
    }
  ],
  "name": [
    {
      "use": "official",
      "family": "الأحمد",
      "given": ["محمد", "عبدالله"],
      "text": "محمد عبدالله الأحمد"
    },
    {
      "use": "usual",
      "family": "Al-Ahmad", 
      "given": ["Mohammed", "Abdullah"],
      "text": "Mohammed Abdullah Al-Ahmad"
    }
  ],
  "telecom": [
    {
      "system": "phone",
      "value": "+966501234567",
      "use": "mobile"
    }
  ],
  "gender": "male",
  "birthDate": "1985-03-15",
  "address": [
    {
      "use": "home",
      "text": "الرياض، المملكة العربية السعودية",
      "city": "Riyadh",
      "state": "Riyadh Province", 
      "country": "SA",
      "postalCode": "12345"
    }
  ],
  "extension": [
    {
      "url": "http://nphies.sa/fhir/StructureDefinition/nationality",
      "valueCodeableConcept": {
        "coding": [
          {
            "system": "http://nphies.sa/terminology/nationality",
            "code": "SA",
            "display": "Saudi"
          }
        ]
      }
    }
  ]
}
```

**Interactive Elements:**
- FHIR Resource Builder
- Validation Testing Tool
- Mapping Exercise Platform

#### Lesson 4.2: BrainSAIT OID Implementation
**Content Type:** Technical Workshop

**OID Namespace Structure:**
```
BrainSAIT Root OID: 1.3.6.1.4.1.61026
├── 1 (Sudan Branch): 1.3.6.1.4.1.61026.1
│   ├── 1 (Patient IDs): 1.3.6.1.4.1.61026.1.1
│   ├── 2 (Provider IDs): 1.3.6.1.4.1.61026.1.2
│   └── 3 (Organization IDs): 1.3.6.1.4.1.61026.1.3
└── 2 (Saudi Branch): 1.3.6.1.4.1.61026.2
    ├── 1 (Patient IDs): 1.3.6.1.4.1.61026.2.1
    ├── 2 (Provider IDs): 1.3.6.1.4.1.61026.2.2
    └── 3 (Organization IDs): 1.3.6.1.4.1.61026.2.3
```

**Implementation Code:**
```python
class BrainSAITIdentifier:
    """BrainSAIT OID namespace management"""
    
    ROOT_OID = "1.3.6.1.4.1.61026"
    COUNTRIES = {
        "SD": "1",  # Sudan
        "SA": "2"   # Saudi Arabia
    }
    ENTITY_TYPES = {
        "patient": "1",
        "provider": "2", 
        "organization": "3"
    }
    
    @classmethod
    def generate_oid(cls, country_code, entity_type):
        """Generate BrainSAIT OID for specific entity"""
        country_branch = cls.COUNTRIES.get(country_code)
        entity_branch = cls.ENTITY_TYPES.get(entity_type)
        
        if not country_branch or not entity_branch:
            raise ValueError("Invalid country code or entity type")
            
        return f"urn:oid:{cls.ROOT_OID}.{country_branch}.{entity_branch}"
    
    @classmethod
    def create_identifier(cls, country_code, entity_type, value):
        """Create FHIR identifier with BrainSAIT OID"""
        return {
            "system": cls.generate_oid(country_code, entity_type),
            "value": value
        }

# Usage examples
patient_id = BrainSAITIdentifier.create_identifier("SA", "patient", "1234567890")
provider_id = BrainSAITIdentifier.create_identifier("SD", "provider", "PROV001")
```

---

### Module 5 Detailed Content: Claims Processing Workflows

#### Lesson 5.1: Pre-Authorization Process
**Content Type:** Interactive Simulation + Case Studies

**Pre-Authorization Workflow:**
```mermaid
graph TD
    A[Patient Visit] --> B[Check Eligibility]
    B --> C{Coverage Valid?}
    C -->|Yes| D[Create Pre-Auth Request]
    C -->|No| E[Patient Self-Pay]
    D --> F[Submit to NPHIES]
    F --> G[NPHIES Processing]
    G --> H{Approved?}
    H -->|Yes| I[Proceed with Service]
    H -->|No| J[Appeal Process]
    I --> K[Submit Claim]
    J --> L[Resubmit or Self-Pay]
```

**Interactive Simulation:**
- Pre-authorization request builder
- Approval/denial scenario generator
- Appeal process simulator

**FHIR CoverageEligibilityRequest Example:**
```json
{
  "resourceType": "CoverageEligibilityRequest",
  "id": "preauth-001",
  "status": "active",
  "purpose": ["auth-requirements"],
  "patient": {
    "reference": "Patient/saudi-patient-001"
  },
  "created": "2025-10-14",
  "insurer": {
    "reference": "Organization/bupa-arabia"
  },
  "provider": {
    "reference": "Organization/king-faisal-hospital"
  },
  "item": [
    {
      "category": {
        "coding": [
          {
            "system": "http://nphies.sa/terminology/service-category",
            "code": "surgical",
            "display": "Surgical Procedure"
          }
        ]
      },
      "productOrService": {
        "coding": [
          {
            "system": "http://nphies.sa/terminology/cpt",
            "code": "47562",
            "display": "Laparoscopic cholecystectomy"
          }
        ]
      },
      "quantity": {
        "value": 1
      }
    }
  ]
}
```

#### Lesson 5.2: Claims Submission and Tracking
**Content Type:** Hands-on Lab + Real-time Dashboard

**Claims Submission Code:**
```python
class NPHIESClaimsProcessor:
    def __init__(self, client):
        self.client = client
    
    def submit_claim(self, claim_resource):
        """Submit FHIR Claim resource to NPHIES"""
        endpoint = f"{self.client.base_url}/Claim"
        headers = self.client.get_headers()
        
        response = requests.post(
            endpoint, 
            json=claim_resource,
            headers=headers
        )
        
        if response.status_code == 201:
            return {
                "status": "submitted",
                "claim_id": response.json()["id"],
                "reference": response.headers.get("Location")
            }
        else:
            return {
                "status": "error",
                "message": response.json().get("issue", [])
            }
    
    def track_claim_status(self, claim_id):
        """Track claim processing status"""
        endpoint = f"{self.client.base_url}/ClaimResponse"
        params = {"claim": f"Claim/{claim_id}"}
        
        response = requests.get(
            endpoint,
            params=params,
            headers=self.client.get_headers()
        )
        
        if response.status_code == 200:
            bundle = response.json()
            if bundle["total"] > 0:
                claim_response = bundle["entry"][0]["resource"]
                return {
                    "status": claim_response["status"],
                    "outcome": claim_response.get("outcome"),
                    "payment": claim_response.get("payment", {})
                }
        
        return {"status": "processing"}
```

**Interactive Dashboard Features:**
- Real-time claims status tracking
- Payment reconciliation tools
- Denial management workflow
- Performance analytics

---

### Module 7 Detailed Content: Eligibility & Benefits Verification

#### Lesson 7.1: Real-time Eligibility Checking
**Content Type:** Live API Integration Workshop

**Eligibility Check Implementation:**
```python
class EligibilityVerifier:
    def __init__(self, nphies_client):
        self.client = nphies_client
    
    def verify_eligibility(self, patient_id, insurance_id, service_date):
        """Verify patient eligibility for services"""
        
        eligibility_request = {
            "resourceType": "CoverageEligibilityRequest",
            "status": "active",
            "purpose": ["validation"],
            "patient": {"reference": f"Patient/{patient_id}"},
            "servicedDate": service_date,
            "insurance": [
                {
                    "focal": True,
                    "coverage": {"reference": f"Coverage/{insurance_id}"}
                }
            ]
        }
        
        response = self.client.post("/CoverageEligibilityRequest", eligibility_request)
        
        if response.status_code == 200:
            return self.parse_eligibility_response(response.json())
        else:
            return {"eligible": False, "error": response.json()}
    
    def parse_eligibility_response(self, response):
        """Parse NPHIES eligibility response"""
        if response["resourceType"] == "CoverageEligibilityResponse":
            insurance = response.get("insurance", [])
            if insurance:
                coverage = insurance[0]
                return {
                    "eligible": coverage.get("inforce", False),
                    "coverage_period": coverage.get("coveragePeriod", {}),
                    "benefits": coverage.get("item", []),
                    "copay": self.extract_copay_info(coverage)
                }
        return {"eligible": False}
    
    def extract_copay_info(self, coverage):
        """Extract copayment information"""
        benefits = coverage.get("item", [])
        copay_info = {}
        
        for benefit in benefits:
            category = benefit.get("category", {}).get("coding", [{}])[0].get("code")
            if "copay" in benefit:
                copay_info[category] = benefit["copay"]
        
        return copay_info
```

**Interactive Lab Exercise:**
- Eligibility API testing environment
- Response parsing workshop
- Error handling scenarios
- Performance optimization techniques

---

### Assessment Examples

#### Module 2 Assessment: Technical Architecture Quiz
**Question Types:**
1. **Multiple Choice:** "Which component handles authentication in NPHIES architecture?"
2. **Drag & Drop:** "Arrange the API call sequence for claims submission"
3. **Code Completion:** "Complete the authentication method implementation"
4. **Scenario Analysis:** "Diagnose the integration issue from error logs"

#### Module 4 Assessment: FHIR Implementation Project
**Project Requirements:**
- Create complete FHIR Patient resource for Saudi patient
- Implement BrainSAIT OID namespace correctly
- Validate resource against NPHIES profiles
- Handle bilingual name and address fields
- Include proper extensions for Saudi-specific data

**Grading Rubric:**
- **FHIR Compliance (25%):** Resource validates against R4 schema
- **Saudi Profiles (25%):** Correct use of NPHIES extensions
- **OID Implementation (25%):** Proper BrainSAIT namespace usage
- **Bilingual Support (25%):** Arabic and English data handling

#### Module 5 Assessment: Claims Workflow Design
**Capstone Project:**
- Design end-to-end claims processing workflow
- Include pre-authorization, submission, and tracking
- Handle common error scenarios and exceptions
- Implement performance monitoring and reporting
- Create user training documentation

---

### Interactive Content Specifications

#### H5P Interactive Elements
1. **Interactive Videos:** Clickable hotspots, embedded quizzes, branching scenarios
2. **Virtual Tours:** 360° NPHIES data center tour, system component exploration
3. **Simulations:** Claims processing simulator, API testing environment
4. **Games:** FHIR resource matching game, compliance challenge scenarios

#### SCORM Packages
- Offline-capable content modules
- Progress tracking and bookmarking
- Adaptive learning paths based on assessment results
- Mobile-responsive design for tablet/phone access

#### External Tool Integration (LTI)
- NPHIES sandbox environment access
- FHIR validation tools
- Code collaboration platforms
- Virtual lab environments

This detailed content framework provides the foundation for creating engaging, interactive learning experiences that meet academic standards while delivering practical NPHIES integration skills.
