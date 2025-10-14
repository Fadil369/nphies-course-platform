# Module 4: Compliance, KPIs & Operations (ENHANCED)
## الوحدة الرابعة: الامتثال ومؤشرات الأداء والعمليات (محسّنة)

**Powered by BRAINSAIT برينسايت**

Duration: 2 hours | المدة: ساعتان

---

## 🎯 Enhanced Learning Objectives | الأهداف التعليمية المحسّنة

**English:**
- Master CCHI/MOH compliance requirements for NPHIES operations
- Design and implement operational KPI dashboards (clean claim rate, denial rate, DSO)
- Execute denial prevention strategies and appeal workflows
- Build audit-ready documentation and reconciliation processes
- Create incident response playbooks for NPHIES downtime and errors
- Optimize revenue cycle performance through data-driven insights

**العربية:**
- إتقان متطلبات امتثال CCHI/MOH لعمليات NPHIES
- تصميم وتنفيذ لوحات مؤشرات الأداء التشغيلية
- تنفيذ استراتيجيات منع الرفض وسير عمل الاستئناف
- بناء توثيق جاهز للمراجعة وعمليات التسوية
- إنشاء كتيبات الاستجابة للحوادث لتعطل NPHIES والأخطاء
- تحسين أداء دورة الإيرادات من خلال رؤى مدفوعة بالبيانات

---

## 📋 4.1 CCHI/MOH Compliance Framework | إطار امتثال CCHI/MOH

### Regulatory Landscape Overview

**Key Regulatory Bodies & Mandates:**

| Entity | Role | NPHIES Compliance Requirement |
|--------|------|-------------------------------|
| **CCHI** | Insurance oversight | • Mandatory NPHIES integration by Q2 2024<br>• Real-time eligibility checks<br>• Pre-auth workflows for high-cost services<br>• Quarterly compliance audits |
| **MOH** | Healthcare quality | • Provider licensing validation<br>• Clinical documentation standards<br>• Data privacy (PHI protection)<br>• Interoperability with Seha platform |
| **SFDA** | Drug/device regulation | • Pharmaceutical coding (Saudi Drug Code)<br>• Medical device registry alignment<br>• Clinical trial data linkage |
| **NCA** | Cybersecurity | • Data encryption at rest and in transit<br>• Incident reporting within 72 hours<br>• Annual security assessments |

### CCHI Compliance Checklist for NPHIES

**Mandatory Requirements:**

- [ ] **Eligibility Verification:** Check coverage before EVERY encounter (emergency exemption: within 24h post-service)
- [ ] **Pre-Authorization:** Obtain approval for services >SAR 15,000 or per contract
- [ ] **Claims Submission:** Submit within 30 days of service date
- [ ] **Coding Standards:** Use ICD-10-CM for diagnoses, CPT/HCPCS for procedures
- [ ] **Audit Trails:** Maintain 7-year records of all NPHIES transactions
- [ ] **Data Privacy:** PHI encrypted, access logs monitored, GDPR-compliant consent
- [ ] **Dispute Resolution:** Follow CCHI mediation process for claim denials
- [ ] **Quarterly Reporting:** Submit operational metrics to CCHI (clean claim rate, denial rate)

### MOH Data Standards Compliance

**Clinical Documentation Requirements:**
- Diagnosis codes: ICD-10-CM (Saudi localization)
- Procedure codes: CPT (American Medical Association) + Saudi-specific codes
- Drug codes: Saudi Drug Code (SFDA registry)
- Facility codes: MOH provider registry numbers

**Documentation Retention:**
```
Medical Records: 7 years from last encounter
Financial Records: 10 years from service date
Audit Logs: 5 years (NPHIES transaction logs)
Consent Forms: Duration of patient relationship + 7 years
```

### Privacy & Data Protection (PDPL Compliance)

**Saudi Personal Data Protection Law (PDPL) Requirements:**

1. **Consent Management:**
   - Explicit consent for data processing (Arabic + English)
   - Opt-in for data sharing with third parties
   - Right to data portability and erasure

2. **Data Minimization:**
   - Collect only necessary data for NPHIES transactions
   - Anonymize data for analytics (remove direct identifiers)

3. **Breach Notification:**
   - Notify National Data Management Office (NDMO) within 72 hours
   - Inform affected patients if high risk to rights
   - Document incident response and remediation

**PHI Handling in FHIR:**
```json
// Example: Anonymized data for reporting
{
  "resourceType": "Patient",
  "id": "HASHED-ID-12345",        // De-identified
  "gender": "male",
  "birthDate": "1985",            // Year only (not full DOB)
  "address": [{"city": "Riyadh"}] // City only (no street)
}
```

---

## 📊 4.2 Operational KPI Framework | إطار مؤشرات الأداء التشغيلية

### Core NPHIES KPIs for Stakeholders

**Claims Performance Metrics:**

| KPI | Formula | Target | Industry Benchmark |
|-----|---------|--------|-------------------|
| **Clean Claim Rate** | (First-pass approved / Total submitted) × 100 | >92% | 85-90% |
| **Denial Rate** | (Denied claims / Total submitted) × 100 | <8% | 10-15% |
| **Days in A/R** | Avg. days from service to payment | <30 days | 35-45 days |
| **Pre-Auth Approval Rate** | (Approved / Total requests) × 100 | >90% | 75-85% |
| **Payment Accuracy** | Billed amount vs. received amount variance | ±2% | ±5% |

**Operational Efficiency Metrics:**

| KPI | Target | How to Measure |
|-----|--------|----------------|
| **Eligibility Check Time** | <2 seconds | NPHIES API response time |
| **Pre-Auth Turnaround** | <6h urgent, <24h standard | Submission to approval time |
| **Claim Submission Time** | <24h post-service | Service date to NPHIES submission |
| **Appeal Success Rate** | >60% | Overturned denials / Total appeals |
| **System Uptime** | >99.5% | NPHIES integration availability |

### KPI Dashboard Design

**Sample Dashboard Structure:**

```
┌─────────────────────────────────────────────────────────────┐
│               NPHIES Performance Dashboard                   │
│                      October 2025                            │
├─────────────────────────────────────────────────────────────┤
│  CLAIMS METRICS                                              │
│  ├─ Clean Claim Rate:      94.2% ↑ [Target: >92%]  ✓       │
│  ├─ Denial Rate:           6.8%  ↓ [Target: <8%]   ✓       │
│  ├─ Days in A/R:           28 days [Target: <30]   ✓       │
│  └─ Total Claims:          1,250 (MTD)                       │
├─────────────────────────────────────────────────────────────┤
│  PRE-AUTH METRICS                                            │
│  ├─ Approval Rate:         91.5% ↑ [Target: >90%]  ✓       │
│  ├─ Avg. Turnaround:       5.2h  ↓ [Target: <6h]   ✓       │
│  └─ Pending Requests:      12 (review by end of day)        │
├─────────────────────────────────────────────────────────────┤
│  DENIAL BREAKDOWN (Top 3)                                    │
│  1. Missing Pre-Auth:      32% (27 claims) → Action: Audit  │
│  2. Coverage Inactive:     24% (20 claims) → Action: Training│
│  3. Coding Error:          18% (15 claims) → Action: Validator│
├─────────────────────────────────────────────────────────────┤
│  FINANCIAL IMPACT                                            │
│  ├─ A/R Outstanding:       SAR 2.4M                          │
│  ├─ Denied Amount:         SAR 180K (recoverable: 60%)      │
│  └─ Payment Received:      SAR 8.7M (MTD)                   │
└─────────────────────────────────────────────────────────────┘
```

**Dashboard Tools:**
- **Excel/Google Sheets:** Quick setup, manual refresh
- **Power BI / Tableau:** Automated, real-time integration with NPHIES API
- **Custom Web Dashboard:** React/Vue.js with NPHIES data pipeline

### KPI Improvement Action Plan

**If Clean Claim Rate <90%:**

**Root Cause Analysis:**
1. Analyze denial reasons (export ClaimResponse errors)
2. Identify top 3 denial codes
3. Map to process gaps (registration, coding, billing)

**Corrective Actions:**
- [ ] Implement pre-submission claim scrubber (FHIR validator)
- [ ] Train staff on top denial reasons (weekly 15-min huddles)
- [ ] Add eligibility check to EMR workflow (hard stop if coverage inactive)
- [ ] Audit high-risk procedures for pre-auth compliance

**Monitoring:**
- Weekly KPI review meetings
- Real-time alerts for denial spikes (>10% daily)
- Monthly trending reports to leadership

---

## 🚫 4.3 Denial Prevention & Management | منع الرفض وإدارته

### Top 10 Denial Reasons in Saudi Market

| Rank | Denial Reason | % of Total | Prevention Strategy |
|------|---------------|------------|---------------------|
| 1 | Missing Pre-Authorization | 28% | Mandatory workflow check before high-cost services |
| 2 | Coverage Inactive/Expired | 22% | Real-time eligibility at registration + reminder 30 days before expiry |
| 3 | Service Not Covered | 15% | Benefits inquiry API before scheduling elective procedures |
| 4 | Incorrect Diagnosis Code | 12% | Automated ICD-10 validator, coder training |
| 5 | Duplicate Claim | 8% | Claim tracking system (check before re-submission) |
| 6 | Incorrect Provider ID | 5% | Validate NPHIES organization reference |
| 7 | Missing Documentation | 4% | Checklist for supporting docs (op notes, labs) |
| 8 | Timely Filing Limit | 3% | Submit claims within 7 days (30-day max) |
| 9 | Coordination of Benefits | 2% | Verify primary vs. secondary coverage |
| 10 | Medical Necessity | 1% | Peer-to-peer review for high-cost denials |

### Denial Prevention Workflow

**Pre-Service Prevention:**
```
Patient Scheduling
    ↓
[Checkpoint 1] Check Eligibility API
    ↓ (Coverage Active?)
[Checkpoint 2] Verify Benefits for Procedure
    ↓ (Pre-Auth Required?)
[Checkpoint 3] Submit Pre-Auth Request
    ↓ (Approved?)
[Checkpoint 4] Schedule Service
    ↓
Document Pre-Auth # in EMR
```

**Post-Service Prevention:**
```
Service Completed
    ↓
[Checkpoint 1] Validate Diagnosis Codes (ICD-10)
    ↓
[Checkpoint 2] Validate Procedure Codes (CPT)
    ↓
[Checkpoint 3] Confirm Pre-Auth # Linked
    ↓
[Checkpoint 4] Run FHIR Validator (Claim resource)
    ↓
Submit to NPHIES within 24h
```

### Denial Appeal Process

**Step-by-Step Appeal Workflow:**

**1. Denial Receipt (T+0):**
   - Receive ClaimResponse with denial reason
   - Log in denial tracking system
   - Assign to appeals team

**2. Clinical Review (T+1 to T+3 days):**
   - Pull medical records
   - Review clinical notes vs. denial reason
   - Determine if denial is valid or appealable

**3. Appeal Preparation (T+4 to T+7 days):**
   - Draft appeal letter (Arabic + English)
   - Attach supporting documents (operative notes, lab results, clinical guidelines)
   - Cite CCHI regulations or contract provisions

**4. Appeal Submission (T+8 days):**
   - Submit via NPHIES portal or insurer-specific system
   - Track appeal reference number
   - Set follow-up reminder (T+15 days)

**5. Peer-to-Peer Review (if rejected, T+16 to T+20 days):**
   - Request call with insurer medical director
   - Present clinical rationale
   - Reference evidence-based guidelines

**6. CCHI Escalation (if unresolved, T+21+ days):**
   - File complaint with CCHI within 30 days of denial
   - Provide complete documentation
   - Await CCHI mediation decision (45-60 days)

**Appeal Success Factors:**
- **Timeliness:** Submit within 15 days of denial
- **Documentation:** Complete medical records, clinical justification
- **Specificity:** Address exact denial reason with evidence
- **Persistence:** Follow up weekly, escalate if no response

---

## 🔍 4.4 Audit Readiness & Reconciliation | الجاهزية للمراجعة والتسوية

### CCHI Audit Preparation

**What CCHI Audits:**
- Claims accuracy (coding, pricing, medical necessity)
- Pre-authorization compliance
- Eligibility verification logs
- Payment reconciliation
- Fraud indicators (upcoding, unbundling, duplicate billing)

**Audit Readiness Checklist:**

**Documentation:**
- [ ] Complete NPHIES transaction logs (7-year retention)
- [ ] Eligibility check audit trail (timestamp, user, result)
- [ ] Pre-auth approval records (linked to claims)
- [ ] Medical records (match diagnosis/procedure codes in claims)
- [ ] Payment remittance advices (EOBs from insurers)

**Process Compliance:**
- [ ] Eligibility checked before service (timestamp evidence)
- [ ] Pre-auth obtained for applicable services (approval #s)
- [ ] Claims submitted within 30 days (service date vs. submission date)
- [ ] Denials appealed within timely filing (appeal submission dates)
- [ ] Staff training records (NPHIES certification, coding updates)

**Financial Reconciliation:**
- [ ] Billed amounts match contracted rates or UCR
- [ ] Payments received match ClaimResponse adjudication
- [ ] Patient copays collected (receipt copies)
- [ ] Write-offs documented (contractual adjustment vs. bad debt)

### Payment Reconciliation Workflow

**Daily Reconciliation Process:**

**Step 1: Download Remittance Data**
```python
# Fetch payment remittances from NPHIES
remittances = nphies_api.get("/PaymentReconciliation", 
                              params={"date": "2025-10-14"})

for remittance in remittances:
    payment_amount = remittance['payment']['amount']['value']
    claim_refs = remittance['detail']
    # Match to internal A/R system
    reconcile_payments(claim_refs, payment_amount)
```

**Step 2: Match Payments to Claims**
```
For each payment:
    1. Extract claim reference from PaymentReconciliation resource
    2. Lookup claim in billing system (by claim ID)
    3. Compare:
        - Billed amount
        - Adjudicated amount (from ClaimResponse)
        - Payment amount (from remittance)
    4. Post payment to A/R ledger
    5. Calculate variance (if any)
```

**Step 3: Investigate Variances**
```
If payment ≠ expected:
    ├─ Check for partial denials (line-item adjudication)
    ├─ Verify deductible/copay amounts
    ├─ Confirm no coordination of benefits (COB) offsets
    └─ Escalate to appeals if underpayment without explanation
```

**Step 4: Generate Reconciliation Report**
```
Daily Reconciliation Report - October 14, 2025
─────────────────────────────────────────────────
Total Claims Submitted:        45
Total Expected Payment:        SAR 1,250,000
Total Payment Received:        SAR 1,180,000
Variance:                      SAR 70,000 (5.6%)

Variance Breakdown:
├─ Partial Denials:           SAR 40,000 (28 claims)
├─ Copay Adjustments:         SAR 25,000 (32 claims)
└─ Under-investigation:       SAR 5,000 (2 claims)

Action Items:
• Appeal 12 partial denials (high recovery probability)
• Update copay amounts in billing system (8 claims)
• Follow up on 2 under-investigation claims by Oct 16
```

### Fraud Prevention & Detection

**Common Fraud Indicators:**
- **Upcoding:** Billing higher CPT code than service provided
- **Unbundling:** Separate billing for bundled procedures
- **Duplicate Billing:** Same service billed multiple times
- **Phantom Billing:** Billing for services not rendered
- **Kickbacks:** Referral fee arrangements with providers

**Automated Fraud Detection:**
```python
def detect_fraud_indicators(claim):
    """
    Flag suspicious claims for review
    """
    flags = []
    
    # Check for upcoding (comparison to historical patterns)
    if claim['procedure_code'] in HIGH_RISK_CODES:
        if claim['billed_amount'] > historical_avg * 1.5:
            flags.append("UPCODING_RISK")
    
    # Check for duplicate billing
    similar_claims = db.query(
        """SELECT * FROM claims 
           WHERE patient_id = ? AND service_date = ? AND procedure_code = ?""",
        (claim['patient_id'], claim['service_date'], claim['procedure_code'])
    )
    if len(similar_claims) > 1:
        flags.append("DUPLICATE_CLAIM")
    
    # Check for unbundling
    bundled_codes = get_bundled_procedures(claim['procedure_code'])
    if any(code in claim['additional_procedures'] for code in bundled_codes):
        flags.append("UNBUNDLING_RISK")
    
    return flags
```

---

## 📖 4.5 Operational Runbooks | كتيبات العمليات

### NPHIES Downtime Response Playbook

**Scenario:** NPHIES API returns 503 Service Unavailable.

**Immediate Actions (0-15 minutes):**
1. **Verify Outage Scope:**
   - Check NPHIES status page: https://status.nphies.sa
   - Test multiple endpoints (Eligibility, Claims)
   - Confirm with NPHIES support: support@nphies.sa

2. **Activate Contingency Mode:**
   - Switch to manual eligibility verification (call insurer)
   - Log all patients requiring eligibility checks
   - Document services requiring pre-auth (submit when online)

3. **Notify Stakeholders:**
   - Alert clinical staff: "NPHIES offline, manual process in effect"
   - Notify finance team: Delay in claims submission
   - Update management: Estimated impact on cash flow

**Short-Term Actions (15 min - 4 hours):**
1. **Manual Workarounds:**
   - Use insurer portals for eligibility (Bupa, Tawuniya websites)
   - Fax pre-auth requests to insurers
   - Queue claims for batch submission when online

2. **Monitoring:**
   - Check NPHIES status every 30 minutes
   - Test API connectivity with lightweight requests
   - Track backlog of pending transactions

**Recovery Actions (Post-Outage):**
1. **Catch-Up Processing:**
   - Submit queued eligibility checks (prioritize same-day patients)
   - Batch submit pre-auth requests
   - Resume normal claims submission

2. **Reconciliation:**
   - Verify all manual verifications with NPHIES data
   - Flag discrepancies for follow-up
   - Document lessons learned for future outages

**Escalation Path:**
```
Level 1: IT Support (0-15 min) → Verify technical issues
    ↓ (If unresolved)
Level 2: NPHIES Support (15-60 min) → Official incident report
    ↓ (If prolonged >4 hours)
Level 3: Management + Insurers (60+ min) → Alternative arrangements
    ↓ (If critical impact)
Level 4: CCHI Notification (>24 hours) → Regulatory compliance
```

### High Denial Rate Incident Response

**Trigger:** Denial rate exceeds 15% for 3 consecutive days.

**Investigation Steps:**
1. **Analyze Denial Reasons:**
   ```sql
   SELECT denial_reason, COUNT(*) as count
   FROM claims_denials
   WHERE denial_date >= CURRENT_DATE - INTERVAL '3 days'
   GROUP BY denial_reason
   ORDER BY count DESC
   LIMIT 10;
   ```

2. **Identify Root Cause:**
   - Single insurer or multiple?
   - Specific procedure codes or widespread?
   - Coding errors or system issues?
   - New policy changes from CCHI?

3. **Immediate Remediation:**
   - If coding errors: Re-train staff, add validation rules
   - If insurer-specific: Contact insurer rep, verify contract terms
   - If system bug: Fix integration, resubmit affected claims

4. **Monitoring:**
   - Daily denial rate tracking until trend reverses
   - Weekly review meetings until sustained improvement

---

## 🎓 4.6 Staff Training & Competency | تدريب الموظفين والكفاءة

### NPHIES Competency Framework

**Role-Specific Training Paths:**

**Admissions/Registration:**
- Module 1: Healthcare insurance basics
- Module 2: Real-time eligibility API
- Module 3: FHIR Patient/Coverage resources
- **Certification:** Pass eligibility check simulation (90% accuracy)

**Clinical Documentation Specialists:**
- Module 1: ICD-10-CM diagnosis coding
- Module 2: CPT procedure coding
- Module 3: Clinical justification for pre-auth
- **Certification:** Code 20 charts with >95% accuracy

**Billing/RCM Teams:**
- All 4 modules (comprehensive)
- Advanced: Denial appeals, payment reconciliation
- **Certification:** Submit 50 clean claims (>92% first-pass rate)

**Compliance Officers:**
- Module 1: CCHI/MOH regulations
- Module 4: Audit readiness, fraud detection
- **Certification:** Pass compliance audit simulation

### Training Delivery Methods

**Initial Onboarding (Week 1-2):**
- Instructor-led sessions (8 hours total, 2h per module)
- Hands-on labs with NPHIES sandbox
- Role-play scenarios (eligibility checks, pre-auth calls)

**Ongoing Education:**
- Monthly 1-hour refresher webinars
- Quarterly case study reviews (complex denials, appeals)
- Annual NPHIES certification renewal (4-hour course)

**Microlearning:**
- Weekly 5-minute video tips (new CCHI circulars, coding updates)
- Job aids: Quick reference cards (top denial reasons, FHIR field guide)
- Mobile app: NPHIES knowledge base, search by error code

---

## ✅ Module 4 Assessment | تقييم الوحدة الرابعة

### Final Capstone Project (60-120 minutes)

**Project Brief:** Design Your Organization's NPHIES Operational Excellence Plan

**Scenario:**
You are the Revenue Cycle Director at a 300-bed hospital. Current performance:
- Clean claim rate: 85% (below target of 92%)
- Denial rate: 13% (above target of 8%)
- Days in A/R: 42 days (above target of 30)
- Pre-auth approval rate: 78% (below target of 90%)

**Your Task:** Create a 90-day action plan to improve these metrics.

**Deliverables:**

**1. KPI Dashboard Design (20 points)**
- Design a dashboard with current and target metrics
- Include top 3 denial reasons with action items
- Show weekly trending for claims/denials

**2. Denial Prevention Strategy (25 points)**
- Identify top 3 denial reasons in your organization
- Propose specific process improvements (e.g., add validation step)
- Define success metrics and timeline

**3. Staff Training Plan (20 points)**
- List roles requiring NPHIES training
- Design training curriculum (topics, duration)
- Propose competency assessment method

**4. Audit Readiness Checklist (20 points)**
- Create checklist for CCHI audit preparation
- Define documentation retention policy
- Outline reconciliation process

**5. Incident Response Playbook (15 points)**
- Write runbook for one scenario: NPHIES downtime OR high denial spike
- Include escalation path and stakeholder communication plan

**Evaluation Criteria:**
- **Comprehensiveness:** All deliverables addressed (20%)
- **Feasibility:** Realistic timelines and resources (20%)
- **Data-Driven:** Metrics and KPIs properly defined (20%)
- **Compliance:** CCHI/MOH requirements incorporated (20%)
- **Presentation:** Clear, organized, professional (20%)

### Knowledge Check Questions

**1. Compliance (Multiple Choice)**
What is the maximum time allowed to submit claims to NPHIES per CCHI regulations?
A) 7 days
B) 15 days
C) 30 days ✓
D) 90 days

**2. KPI Calculation (Practical)**
A hospital submitted 500 claims last month:
- 420 approved on first submission
- 60 denied (40 later approved after correction)
- 20 still pending
Calculate the clean claim rate: `___________`

**3. Denial Analysis (Short Answer)**
List 3 actionable steps to reduce denials due to "Missing Pre-Authorization."

**4. Reconciliation (Scenario)**
You received SAR 50,000 payment for a claim billed at SAR 60,000. ClaimResponse shows:
- Submitted: 60,000
- Eligible: 55,000
- Copay: 5,000
- Benefit: 50,000

Is the payment correct? Explain the variance.

**5. Incident Response (Essay)**
Your NPHIES integration has been down for 6 hours. Write a communication to hospital leadership explaining the impact and contingency plan. (150 words)

---

## 🎓 Course Completion Certificate

**Congratulations! | تهانينا!**

Upon successfully completing all 4 modules and the capstone project, you will receive:

**Certificate of Completion**
- Course: NPHIES for Saudi Healthcare Insurance Stakeholders
- Powered by BRAINSAIT برينسايت
- Duration: 8-16 hours
- Topics: Stakeholder essentials, core flows, FHIR fundamentals, compliance & operations

**Digital Badge:**
- Shareable on LinkedIn, email signature
- Verification code linked to BRAINSAIT registry

**Continuing Education Credits:**
- 12 CPE hours (for certified professionals)
- Accepted by CCHI, MOH for licensure renewal

---

## 📚 Additional Resources | مصادر إضافية

**Official Documentation:**
- [CCHI Unified Policy v5.0](https://www.cchi.gov.sa/en/Rules/Pages/UnifiedPolicy.aspx)
- [NPHIES Technical Specs](https://nphies.sa/en/pages/providers)
- [MOH Coding Standards](https://www.moh.gov.sa)

**BRAINSAIT برينسايت Resources:**
- NPHIES Integration Toolkit (templates, checklists)
- KPI Dashboard Template (Excel)
- Denial Prevention Playbook (PDF)
- Compliance Audit Checklist (PDF)

**Community & Support:**
- NPHIES Provider Forum: https://forum.nphies.sa
- BRAINSAIT Support: support@brainsait.com
- Weekly Office Hours: Tuesdays 2-4 PM KSA

---

**End of Course | نهاية الدورة**

Thank you for completing the NPHIES Stakeholder Course. Apply these skills to optimize your organization's NPHIES integration and drive operational excellence!

شكراً لإكمال دورة NPHIES للمختصين. طبق هذه المهارات لتحسين تكامل NPHIES في مؤسستك ودفع التميز التشغيلي!
