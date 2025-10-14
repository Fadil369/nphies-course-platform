# NPHIES Quick Reference Cards

## Card 1: Top 10 Denial Codes & Fixes

```
┌─────────────────────────────────────────────────────────────┐
│         TOP 10 NPHIES DENIAL CODES & QUICK FIXES           │
├──────┬────────────────────────────┬───────────────────────┤
│ CODE │ REASON                     │ FIX                   │
├──────┼────────────────────────────┼───────────────────────┤
│ D01  │ Missing Pre-Authorization  │ Obtain pre-auth before│
│      │                            │ high-cost services    │
├──────┼────────────────────────────┼───────────────────────┤
│ D02  │ Coverage Inactive          │ Real-time eligibility │
│      │                            │ check at registration │
├──────┼────────────────────────────┼───────────────────────┤
│ D03  │ Service Not Covered        │ Benefits inquiry API  │
│      │                            │ before scheduling     │
├──────┼────────────────────────────┼───────────────────────┤
│ D04  │ Incorrect Diagnosis Code   │ ICD-10 validator +    │
│      │                            │ coder training        │
├──────┼────────────────────────────┼───────────────────────┤
│ D05  │ Duplicate Claim            │ Check submission log  │
│      │                            │ before resubmitting   │
├──────┼────────────────────────────┼───────────────────────┤
│ D06  │ Incorrect Provider ID      │ Verify NPHIES org ref │
├──────┼────────────────────────────┼───────────────────────┤
│ D07  │ Missing Documentation      │ Attach op notes, labs │
├──────┼────────────────────────────┼───────────────────────┤
│ D08  │ Timely Filing Limit        │ Submit within 7 days  │
├──────┼────────────────────────────┼───────────────────────┤
│ D09  │ Coordination of Benefits   │ Verify primary/       │
│      │                            │ secondary coverage    │
├──────┼────────────────────────────┼───────────────────────┤
│ D10  │ Medical Necessity          │ Peer review for high- │
│      │                            │ cost denials          │
└──────┴────────────────────────────┴───────────────────────┘

Prevention Tip: Run automated claim scrubber before submission!
```

## Card 2: FHIR Field Quick Reference

```
┌─────────────────────────────────────────────────────────────┐
│              FHIR FIELDS STAKEHOLDERS MUST KNOW             │
├─────────────────────────────────────────────────────────────┤
│ PATIENT RESOURCE                                            │
│ • identifier[].system → ID type (national-id, iqama)       │
│ • identifier[].value → ID number (10 digits for Saudis)   │
│ • name[].text → Full name (Arabic + English required)     │
│ • gender → male, female, other                             │
│ • birthDate → YYYY-MM-DD format                            │
│ • extension[nationality] → SA, EG, IN, PK, etc.           │
├─────────────────────────────────────────────────────────────┤
│ COVERAGE RESOURCE                                           │
│ • status → active, cancelled, draft                        │
│ • period.start/end → Policy validity dates                 │
│ • payor → Insurance company reference                      │
│ • class[plan] → GOLD, SILVER, BRONZE plan tier           │
├─────────────────────────────────────────────────────────────┤
│ CLAIM RESOURCE                                              │
│ • type.code → professional, institutional                  │
│ • insurance[].preAuthRef → Pre-auth approval number       │
│ • diagnosis[].diagnosisCodeableConcept → ICD-10 codes     │
│ • item[].productOrService → CPT/HCPCS procedure codes     │
│ • item[].unitPrice → Billed amount per service            │
├─────────────────────────────────────────────────────────────┤
│ CLAIMRESPONSE RESOURCE                                      │
│ • outcome → complete, error, partial                       │
│ • item[].adjudication[submitted] → Original billed        │
│ • item[].adjudication[eligible] → Covered amount          │
│ • item[].adjudication[copay] → Patient pays               │
│ • item[].adjudication[benefit] → Insurance pays provider  │
│ • payment.amount → Total payment to provider               │
└─────────────────────────────────────────────────────────────┘
```

## Card 3: NPHIES Error Troubleshooting

```
┌─────────────────────────────────────────────────────────────┐
│           NPHIES API ERROR TROUBLESHOOTING GUIDE            │
├──────┬───────────────────────────┬─────────────────────────┤
│ HTTP │ ERROR                     │ ACTION                  │
├──────┼───────────────────────────┼─────────────────────────┤
│ 400  │ Bad Request               │ Check OperationOutcome  │
│      │ • invalid-code            │ Verify coding system    │
│      │ • required-field-missing  │ Add missing field       │
├──────┼───────────────────────────┼─────────────────────────┤
│ 401  │ Unauthorized              │ Refresh OAuth token     │
│      │                           │ Check credentials       │
├──────┼───────────────────────────┼─────────────────────────┤
│ 403  │ Forbidden                 │ Verify API scope        │
│      │ • coverage-not-active     │ Check policy dates      │
├──────┼───────────────────────────┼─────────────────────────┤
│ 404  │ Resource Not Found        │ Confirm ID exists       │
│      │                           │ in NPHIES               │
├──────┼───────────────────────────┼─────────────────────────┤
│ 409  │ Conflict (Duplicate)      │ Check claim tracking    │
│      │                           │ system                  │
├──────┼───────────────────────────┼─────────────────────────┤
│ 422  │ Validation Error          │ Review FHIR profile     │
│      │ • pre-auth-required       │ Obtain authorization    │
│      │ • invalid-diagnosis       │ Use correct ICD-10      │
├──────┼───────────────────────────┼─────────────────────────┤
│ 429  │ Rate Limit Exceeded       │ Exponential backoff:    │
│      │                           │ 30s → 60s → 120s        │
├──────┼───────────────────────────┼─────────────────────────┤
│ 500  │ Internal Server Error     │ Retry after 5 min       │
│      │                           │ Contact NPHIES support  │
├──────┼───────────────────────────┼─────────────────────────┤
│ 503  │ Service Unavailable       │ Check status.nphies.sa  │
│      │                           │ Use manual process      │
└──────┴───────────────────────────┴─────────────────────────┘

Emergency Contact: support@nphies.sa | +966-11-XXXXXXX
```

## Card 4: KPI Targets & Benchmarks

```
┌─────────────────────────────────────────────────────────────┐
│            NPHIES OPERATIONAL KPI BENCHMARKS                │
├────────────────────────┬────────┬──────────┬───────────────┤
│ KPI                    │ Target │ Industry │ Formula       │
├────────────────────────┼────────┼──────────┼───────────────┤
│ Clean Claim Rate       │ >92%   │ 85-90%   │ First-pass    │
│                        │        │          │ approved /    │
│                        │        │          │ Total         │
├────────────────────────┼────────┼──────────┼───────────────┤
│ Denial Rate            │ <8%    │ 10-15%   │ Denied /      │
│                        │        │          │ Total         │
├────────────────────────┼────────┼──────────┼───────────────┤
│ Days in A/R            │ <30    │ 35-45    │ Avg days      │
│                        │        │          │ service→pay   │
├────────────────────────┼────────┼──────────┼───────────────┤
│ Pre-Auth Approval      │ >90%   │ 75-85%   │ Approved /    │
│                        │        │          │ Requested     │
├────────────────────────┼────────┼──────────┼───────────────┤
│ Eligibility Check Time │ <2 sec │ 3-5 sec  │ NPHIES API    │
│                        │        │          │ response      │
├────────────────────────┼────────┼──────────┼───────────────┤
│ Claim Submission Time  │ <24h   │ 48-72h   │ Service date→ │
│                        │        │          │ submission    │
├────────────────────────┼────────┼──────────┼───────────────┤
│ Appeal Success Rate    │ >60%   │ 45-55%   │ Overturned /  │
│                        │        │          │ Total appeals │
└────────────────────────┴────────┴──────────┴───────────────┘

Performance Levels:
⭐ Excellent: Above target by 5%+
✓ Good: Within target range
⚠ Needs Improvement: Below target by 5%+
🔴 Critical: Below target by 10%+
```

## Card 5: Compliance Checklist

```
┌─────────────────────────────────────────────────────────────┐
│              CCHI/MOH COMPLIANCE CHECKLIST                  │
├─────────────────────────────────────────────────────────────┤
│ DAILY OPERATIONS                                            │
│ □ Check eligibility before EVERY encounter                 │
│ □ Collect copay at time of service                         │
│ □ Submit claims within 24h of service                      │
│ □ Follow up on pending claims >48h old                     │
├─────────────────────────────────────────────────────────────┤
│ PRE-SERVICE (for high-cost procedures >SAR 15K)           │
│ □ Obtain pre-authorization before scheduling               │
│ □ Document clinical justification                          │
│ □ Attach supporting docs (labs, imaging)                   │
│ □ Link pre-auth # to claim at submission                   │
├─────────────────────────────────────────────────────────────┤
│ DOCUMENTATION (7-year retention)                           │
│ □ Complete medical records for all encounters              │
│ □ NPHIES transaction logs with timestamps                  │
│ □ Pre-auth approval records                                │
│ □ Payment remittance advices                               │
│ □ Denial and appeal documentation                          │
├─────────────────────────────────────────────────────────────┤
│ DATA PRIVACY (PDPL)                                        │
│ □ Patient consent forms (Arabic + English)                │
│ □ PHI encrypted at rest and in transit                     │
│ □ Access logs monitored and audited                        │
│ □ Breach notification plan documented                      │
├─────────────────────────────────────────────────────────────┤
│ QUARTERLY REPORTING (to CCHI)                              │
│ □ Clean claim rate report                                  │
│ □ Denial rate analysis with corrective actions            │
│ □ Staff training records (NPHIES certification)           │
│ □ Fraud prevention controls documentation                  │
└─────────────────────────────────────────────────────────────┘

Audit Tip: Keep this checklist visible at all workstations!
```
