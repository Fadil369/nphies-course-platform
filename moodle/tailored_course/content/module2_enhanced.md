# Module 2: NPHIES Core Flows (ENHANCED)
## الوحدة الثانية: التدفقات الأساسية لـ NPHIES (محسّنة)

**Powered by BRAINSAIT برينسايت**

Duration: 2 hours | المدة: ساعتان

---

## 🎯 Enhanced Learning Objectives | الأهداف التعليمية المحسّنة

**English:**
- Execute end-to-end NPHIES workflows: Eligibility → Pre-Auth → Claims → Remittance
- Interpret API request/response payloads and troubleshoot common errors
- Apply claims scrubbing techniques to prevent denials
- Optimize turnaround times for critical workflows (pre-auth <4h, claims <24h)
- Measure and improve operational KPIs (clean claim rate, denial rate, DSO)

**العربية:**
- تنفيذ سير عمل NPHIES الكامل: الأهلية → التفويض المسبق → المطالبات → التسوية
- تفسير حمولات طلب/استجابة API واستكشاف الأخطاء الشائعة
- تطبيق تقنيات فحص المطالبات لمنع الرفض
- تحسين أوقات الاستجابة للعمليات الحرجة
- قياس وتحسين مؤشرات الأداء التشغيلية

---

## 📋 2.1 NPHIES Workflow Overview | نظرة عامة على سير العمل

### Complete Flow Diagram | مخطط التدفق الكامل

```
┌────────────────┐      ┌──────────────┐      ┌──────────────┐
│  1. Patient    │─────▶│  2. Check    │─────▶│  3. Service  │
│  Registration  │      │  Eligibility │      │  Authorization│
└────────────────┘      └──────────────┘      └──────────────┘
        │                       │                      │
        │                       ▼                      ▼
        │              ┌─────────────────┐   ┌────────────────┐
        │              │ Coverage Valid? │   │ Pre-Auth Req'd?│
        │              └─────────────────┘   └────────────────┘
        │                  │Yes     │No              │Yes   │No
        │                  ▼        ▼                ▼      ▼
        ▼         ┌──────────────┐  │      ┌──────────────┐ │
┌────────────┐    │  4. Provide  │  │      │  5. Pre-Auth │ │
│  Patient   │◀───│    Service   │◀─┘      │  Submission  │─┤
│  Self-Pay  │    └──────────────┘         └──────────────┘ │
└────────────┘            │                        │         │
                          ▼                        ▼         ▼
                 ┌────────────────┐      ┌────────────────────┐
                 │  6. Document   │      │ 7. Await Approval  │
                 │    Encounter   │      │  (4-48h typical)   │
                 └────────────────┘      └────────────────────┘
                          │                        │
                          │                 Approved│  │Denied
                          │                        ▼  ▼
                          │               ┌──────────────────┐
                          └──────────────▶│  8. Provide      │
                                         │    Service       │
                                         └──────────────────┘
                                                  │
                                                  ▼
                                         ┌──────────────────┐
                                         │  9. Submit Claim │
                                         │  (within 30 days)│
                                         └──────────────────┘
                                                  │
                                                  ▼
                                         ┌──────────────────┐
                                         │ 10. Claim        │
                                         │     Adjudication │
                                         └──────────────────┘
                                                  │
                              Approved │          │ Denied/Partial
                                     ▼          ▼
                          ┌──────────────┐  ┌─────────────┐
                          │ 11. Payment  │  │ 12. Appeal  │
                          │    Remit     │  │   Process   │
                          └──────────────┘  └─────────────┘
```

---

## 🔍 2.2 Eligibility & Benefits Verification | التحقق من الأهلية والمزايا

### Real-Time Eligibility API | API الأهلية الفورية

**NPHIES Endpoint:** `POST /CoverageEligibilityRequest`

**Request Structure:**
```json
{
  "resourceType": "CoverageEligibilityRequest",
  "id": "elig-req-001",
  "status": "active",
  "priority": {
    "coding": [{
      "system": "http://terminology.hl7.org/CodeSystem/processpriority",
      "code": "normal"
    }]
  },
  "purpose": ["validation", "benefits"],
  "patient": {
    "reference": "Patient/123456"
  },
  "servicedDate": "2025-10-14",
  "insurance": [{
    "focal": true,
    "coverage": {
      "reference": "Coverage/COV-12345"
    }
  }],
  "provider": {
    "reference": "Organization/PROV-001"
  }
}
```

**Response Interpretation:**
```json
{
  "resourceType": "CoverageEligibilityResponse",
  "status": "active",
  "purpose": ["validation", "benefits"],
  "patient": {"reference": "Patient/123456"},
  "created": "2025-10-14T10:30:00Z",
  "insurer": {"reference": "Organization/BUPA-ARABIA"},
  "outcome": "complete",
  "insurance": [{
    "coverage": {"reference": "Coverage/COV-12345"},
    "inforce": true,
    "benefitPeriod": {
      "start": "2025-01-01",
      "end": "2025-12-31"
    },
    "item": [{
      "category": {
        "coding": [{
          "system": "http://nphies.sa/terminology/benefit-category",
          "code": "30",
          "display": "General Health Benefits"
        }]
      },
      "benefit": [{
        "type": {
          "coding": [{
            "system": "http://nphies.sa/terminology/benefit-type",
            "code": "copay"
          }]
        },
        "allowedMoney": {
          "value": 500,
          "currency": "SAR"
        }
      }]
    }]
  }],
  "preAuthRef": "Not required for validation"
}
```

**Key Fields to Extract:**
- `insurance[0].inforce` → Coverage active status (true/false)
- `insurance[0].benefitPeriod` → Policy validity dates
- `insurance[0].item[].benefit[]` → Copay, deductible, coverage limits
- `outcome` → "complete" (success), "error", "partial"

**Common Error Responses:**

| HTTP Code | Error Code | Meaning | Action |
|-----------|------------|---------|--------|
| 400 | invalid-coverage | Coverage ID not found | Verify policy number with patient |
| 403 | coverage-not-active | Policy expired/suspended | Check renewal status |
| 422 | missing-data-element | Required field missing | Review request payload |
| 500 | processing-error | NPHIES system issue | Retry after 5 minutes |

---

## 🎫 2.3 Pre-Authorization Process | عملية التفويض المسبق

### When Pre-Auth is Required | متى التفويض المسبق مطلوب

**Mandatory Pre-Auth Scenarios:**
- Procedures >SAR 15,000 (per CCHI regulations)
- Elective surgeries
- High-cost diagnostics (MRI, PET scan)
- Chronic disease management programs
- Experimental/off-label treatments

**Pre-Auth Exemptions:**
- Emergency services (stabilization phase)
- Routine consultations
- Standard lab tests (<SAR 500)
- Maternity deliveries (after 6-month coverage)

### Pre-Authorization API Flow

**Step 1: Create Pre-Auth Request**
```json
{
  "resourceType": "CoverageEligibilityRequest",
  "status": "active",
  "priority": {"coding": [{"code": "urgent"}]},
  "purpose": ["auth-requirements"],
  "patient": {"reference": "Patient/PT-001"},
  "servicedDate": "2025-10-20",
  "item": [{
    "category": {
      "coding": [{
        "system": "http://nphies.sa/terminology/service-category",
        "code": "surgical"
      }]
    },
    "productOrService": {
      "coding": [{
        "system": "http://nphies.sa/terminology/cpt",
        "code": "47562",
        "display": "Laparoscopic cholecystectomy"
      }]
    },
    "quantity": {"value": 1},
    "unitPrice": {"value": 25000, "currency": "SAR"},
    "supportingInfo": [{
      "sequence": 1,
      "category": {
        "coding": [{"code": "clinical-justification"}]
      },
      "valueString": "Patient has symptomatic cholelithiasis with recurrent biliary colic. Conservative management failed. Surgical intervention recommended per guidelines."
    }]
  }]
}
```

**Step 2: Track Pre-Auth Status**
```json
// Response
{
  "resourceType": "CoverageEligibilityResponse",
  "outcome": "complete",
  "disposition": "Approved for laparoscopic cholecystectomy",
  "preAuthRef": "PA-2025-12345",
  "insurance": [{
    "item": [{
      "authorizationRequired": true,
      "authorizationSupporting": ["Clinical notes reviewed"],
      "authorizationUrl": "https://portal.insurer.sa/auth/PA-2025-12345"
    }]
  }]
}
```

**Pre-Auth Turnaround SLAs:**
- **Urgent:** 4-6 hours
- **Standard:** 24-48 hours
- **Complex (committee review):** 72 hours

### Pre-Auth Denial Management

**Common Denial Reasons:**
1. Insufficient clinical justification (40%)
2. Service not medically necessary (30%)
3. Alternative lower-cost option available (20%)
4. Coverage exclusion (10%)

**Appeal Process:**
- Submit additional clinical documentation
- Request peer-to-peer review with insurer medical director
- Escalate to CCHI if dispute unresolved after 15 days

---

## 📝 2.4 Claims Submission & Tracking | إرسال وتتبع المطالبات

### Clean Claim Checklist | قائمة مراجعة المطالبة النظيفة

Before submitting to NPHIES, validate:
- [ ] Patient demographic accuracy (name, DOB, ID)
- [ ] Active coverage on service date (eligibility check done)
- [ ] Pre-authorization obtained (if required) with ref number
- [ ] Diagnosis codes (ICD-10-CM) match procedure justification
- [ ] Procedure codes (CPT/HCPCS) use Saudi Code Set versions
- [ ] Pricing matches contracted rates or UCR fee schedule
- [ ] Supporting documents attached (operative notes, lab results)
- [ ] Encounter/provider/facility references are valid NPHIES IDs

### Claim Resource Structure

```json
{
  "resourceType": "Claim",
  "id": "CLM-2025-100123",
  "status": "active",
  "type": {
    "coding": [{
      "system": "http://terminology.hl7.org/CodeSystem/claim-type",
      "code": "professional"
    }]
  },
  "use": "claim",
  "patient": {"reference": "Patient/PT-001"},
  "created": "2025-10-14T11:00:00Z",
  "insurer": {"reference": "Organization/BUPA"},
  "provider": {"reference": "Organization/HOSPITAL-001"},
  "priority": {"coding": [{"code": "normal"}]},
  "prescription": {"reference": "MedicationRequest/RX-001"},
  "insurance": [{
    "sequence": 1,
    "focal": true,
    "coverage": {"reference": "Coverage/COV-12345"},
    "preAuthRef": ["PA-2025-12345"]
  }],
  "item": [{
    "sequence": 1,
    "careTeamSequence": [1],
    "diagnosisSequence": [1],
    "productOrService": {
      "coding": [{
        "system": "http://nphies.sa/terminology/cpt",
        "code": "47562"
      }]
    },
    "servicedDate": "2025-10-10",
    "locationCodeableConcept": {
      "coding": [{
        "system": "http://nphies.sa/terminology/service-location",
        "code": "21",
        "display": "Inpatient Hospital"
      }]
    },
    "quantity": {"value": 1},
    "unitPrice": {"value": 25000, "currency": "SAR"},
    "net": {"value": 25000, "currency": "SAR"}
  }],
  "total": {"value": 25000, "currency": "SAR"}
}
```

### Claims Response & Adjudication

**ClaimResponse Structure:**
```json
{
  "resourceType": "ClaimResponse",
  "status": "active",
  "type": {"coding": [{"code": "professional"}]},
  "use": "claim",
  "patient": {"reference": "Patient/PT-001"},
  "created": "2025-10-15T09:30:00Z",
  "insurer": {"reference": "Organization/BUPA"},
  "outcome": "complete",
  "disposition": "Claim adjudicated and approved for payment",
  "item": [{
    "itemSequence": 1,
    "adjudication": [{
      "category": {
        "coding": [{
          "system": "http://terminology.hl7.org/CodeSystem/adjudication",
          "code": "submitted"
        }]
      },
      "amount": {"value": 25000, "currency": "SAR"}
    }, {
      "category": {"coding": [{"code": "benefit"}]},
      "amount": {"value": 24500, "currency": "SAR"}
    }, {
      "category": {"coding": [{"code": "copay"}]},
      "amount": {"value": 500, "currency": "SAR"}
    }]
  }],
  "total": [{
    "category": {"coding": [{"code": "submitted"}]},
    "amount": {"value": 25000, "currency": "SAR"}
  }, {
    "category": {"coding": [{"code": "benefit"}]},
    "amount": {"value": 24500, "currency": "SAR"}
  }],
  "payment": {
    "type": {"coding": [{"code": "complete"}]},
    "amount": {"value": 24500, "currency": "SAR"},
    "date": "2025-10-20"
  }
}
```

**Adjudication Categories:**
- `submitted` → Original billed amount
- `eligible` → Amount covered under policy
- `benefit` → Approved payment to provider
- `copay` → Patient responsibility
- `deductible` → Applied to patient deductible
- `coins` → Coinsurance percentage

---

## 🚨 2.5 Error Handling & Troubleshooting | معالجة الأخطاء واستكشافها

### Top 10 NPHIES Error Codes & Resolutions

| Error Code | HTTP | Description | Resolution |
|------------|------|-------------|------------|
| ERR-001 | 400 | Invalid resource type | Check `resourceType` field matches endpoint |
| ERR-002 | 400 | Missing required field | Review FHIR profile for mandatory elements |
| ERR-003 | 401 | Authentication failed | Refresh OAuth token, check credentials |
| ERR-004 | 403 | Insufficient permissions | Verify API scope includes required operations |
| ERR-005 | 404 | Resource not found | Confirm patient/coverage/org ID exists in NPHIES |
| ERR-006 | 409 | Duplicate claim | Check claim ID hasn't been submitted before |
| ERR-007 | 422 | Validation error | Examine `OperationOutcome` for field-specific errors |
| ERR-008 | 429 | Rate limit exceeded | Implement exponential backoff (30s, 60s, 120s) |
| ERR-009 | 500 | Internal server error | Retry after 5 minutes; contact NPHIES support if persists |
| ERR-010 | 503 | Service unavailable | Check NPHIES status page; scheduled maintenance? |

### Diagnostic Workflow

```python
def diagnose_nphies_error(response):
    """
    Troubleshooting decision tree for NPHIES API errors
    """
    if response.status_code == 400:
        # Parse OperationOutcome
        errors = response.json().get('issue', [])
        for error in errors:
            if 'required' in error.get('diagnostics', ''):
                print(f"Missing field: {error['expression']}")
                return "Add missing required fields"
            elif 'invalid' in error.get('diagnostics', ''):
                print(f"Invalid value: {error['expression']}")
                return "Correct field value per FHIR spec"
    
    elif response.status_code == 401:
        return "Refresh OAuth token"
    
    elif response.status_code == 422:
        # Business validation error
        errors = response.json().get('issue', [])
        for error in errors:
            if 'coverage' in error.get('diagnostics', '').lower():
                return "Verify coverage is active on service date"
            elif 'authorization' in error.get('diagnostics', '').lower():
                return "Obtain pre-authorization before submitting claim"
    
    elif response.status_code >= 500:
        return "NPHIES system issue - retry with exponential backoff"
    
    return "Unknown error - check NPHIES documentation"
```

---

## 📊 2.6 Operational KPIs & Benchmarks | مؤشرات الأداء التشغيلية

### Key Metrics Dashboard

**Claims Performance:**
- **Clean Claim Rate:** Target >92% (First-pass adjudication without errors)
- **Denial Rate:** Target <8% (Industry benchmark: 10-15%)
- **Average Days in A/R:** Target <30 days (NPHIES standard: T+5 for approved claims)
- **Appeal Success Rate:** Target >60%

**Operational Efficiency:**
- **Eligibility Check Time:** Target <2 seconds (NPHIES SLA)
- **Pre-Auth Turnaround:** Target <6 hours for urgent, <24h standard
- **Claim Submission Time:** Target within 24 hours of service
- **Payment Posting Time:** Target same-day upon remittance

### Benchmarking Table

| KPI | Poor | Average | Good | Excellent |
|-----|------|---------|------|-----------|
| Clean Claim Rate | <80% | 80-90% | 90-95% | >95% |
| Denial Rate | >15% | 10-15% | 5-10% | <5% |
| Days in A/R | >60 | 45-60 | 30-45 | <30 |
| Pre-Auth Approval | <70% | 70-80% | 80-90% | >90% |

### Improvement Actions

**If Clean Claim Rate <90%:**
1. Implement automated claim scrubbing (FHIR validator)
2. Train staff on common coding errors
3. Audit top denial reasons monthly
4. Integrate real-time eligibility into registration

**If Days in A/R >45:**
1. Accelerate claim submission (target same-day)
2. Follow up on pending claims within 48 hours
3. Automate payment posting from remittance
4. Escalate unpaid claims >30 days to management

---

## 🎯 2.7 Hands-On Mini-Simulation | محاكاة عملية مصغرة

### Scenario: Outpatient Surgical Procedure

**Patient:** Fatima (Saudi, Malath Insurance)
**Procedure:** Laparoscopic cholecystectomy (CPT 47562)
**Setting:** King Abdulaziz Hospital, Day Surgery Unit
**Cost:** SAR 25,000

**Your Task:** Complete the NPHIES workflow from eligibility to claim submission.

**Step-by-Step Walkthrough:**

**1. Eligibility Check (API Call)**
```bash
curl -X POST https://api.nphies.sa/CoverageEligibilityRequest \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/fhir+json" \
  -d '{
    "resourceType": "CoverageEligibilityRequest",
    "patient": {"reference": "Patient/FATIMA-001"},
    "servicedDate": "2025-10-20"
  }'
```

**Expected Response:** 
- Coverage active? ✓
- Copay: SAR 500
- Pre-auth required? ✓ (procedure >15K)

**2. Pre-Authorization Submission**
- Clinical justification: "Symptomatic cholelithiasis, recurrent biliary colic"
- Attach: Ultrasound report, surgical consult note
- Submit via NPHIES API or insurer portal

**Expected Timeline:** Approval within 24 hours

**3. Procedure Execution**
- Verify pre-auth approval received
- Collect SAR 500 copay from patient
- Perform procedure, document in EMR

**4. Claim Submission (Within 24h of discharge)**
- Diagnosis code: K80.20 (Calculus of gallbladder without cholecystitis)
- Procedure code: 47562 (Laparoscopic cholecystectomy)
- Pre-auth reference: PA-2025-67890
- Submit via `POST /Claim`

**5. Track Claim Status**
- Query `GET /ClaimResponse?claim=Claim/CLM-2025-100456`
- Expected payment: T+5 business days
- Amount: SAR 24,500 (25K - 500 copay)

**Simulation Deliverable:** Screenshot/log of each API interaction or write-up of workflow steps.

---

## ✅ Module 2 Assessment | تقييم الوحدة الثانية

### Practical Quiz

**1. Error Diagnosis (Scenario)**
You submit a claim and receive HTTP 422 with message: "Pre-authorization required for service code 47562." What went wrong and how do you fix it?

**2. KPI Calculation**
A hospital submitted 1,000 claims last month. 850 were approved on first submission, 100 were denied and resubmitted (80 approved after correction), and 50 are still pending. Calculate:
- Clean claim rate
- Denial rate
- Current resolution status

**3. Workflow Optimization**
Your average pre-auth turnaround is 36 hours. Leadership wants <12 hours. List 5 action items to achieve this.

**4. API Troubleshooting**
Given this error response, identify the issue and propose a fix:
```json
{
  "issue": [{
    "severity": "error",
    "code": "required",
    "diagnostics": "Patient.identifier[0].system is required",
    "expression": ["Patient.identifier[0]"]
  }]
}
```

---

**Next Module Preview:** Module 3 will cover FHIR R4 essentials, focusing on Saudi profiles, identifiers, and resource validation.

**الوحدة التالية:** سنتعمق في أساسيات FHIR R4 والملفات السعودية وآليات التحقق.
