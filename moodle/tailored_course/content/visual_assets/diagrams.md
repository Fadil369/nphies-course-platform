# Visual Assets Specifications

## Module 1 Diagrams

### 1. Stakeholder Ecosystem Map
```mermaid
graph TB
    A[NPHIES Platform] --> B[Government]
    A --> C[Providers]
    A --> D[Insurers]
    A --> E[Patients]
    
    B --> B1[CCHI]
    B --> B2[MOH]
    B --> B3[SFDA]
    
    C --> C1[Public Hospitals]
    C --> C2[Private Hospitals]
    C --> C3[Clinics]
    
    D --> D1[Bupa Arabia]
    D --> D2[Tawuniya]
    D --> D3[Malath]
    
    style A fill:#667eea
    style B fill:#48bb78
    style C fill:#ed8936
    style D fill:#4299e1
    style E fill:#9f7aea
```

### 2. RACI Matrix Template
```
┌─────────────────┬─────────┬──────────┬──────────┬────────────┬────────────┐
│ NPHIES Process  │ CIO/IT  │ Clinical │ Finance  │ Compliance │ Vendor     │
├─────────────────┼─────────┼──────────┼──────────┼────────────┼────────────┤
│ Eligibility     │    R    │    C     │    I     │     I      │     C      │
│ Pre-Auth        │    C    │    R     │    A     │     C      │     I      │
│ Claims          │    R    │    I     │    A     │     C      │     C      │
│ Payment Recon   │    C    │    I     │    R     │     I      │     A      │
│ Compliance Audit│    C    │    C     │    R     │     A      │     I      │
└─────────────────┴─────────┴──────────┴──────────┴────────────┴────────────┘

Legend: R=Responsible, A=Accountable, C=Consulted, I=Informed
```

## Module 2 Diagrams

### 3. NPHIES Workflow Swimlane
```mermaid
sequenceDiagram
    participant P as Patient
    participant R as Registration
    participant N as NPHIES
    participant I as Insurer
    participant B as Billing
    
    P->>R: Arrive for service
    R->>N: Check eligibility
    N->>I: Query coverage
    I-->>N: Coverage active
    N-->>R: Eligible + copay
    R->>P: Collect copay
    Note over P,R: Service provided
    B->>N: Submit claim
    N->>I: Process claim
    I-->>N: Adjudication
    N-->>B: Payment approved
    I->>B: Remittance (T+5)
```

### 4. Error Troubleshooting Decision Tree
```
Error Received?
    ↓
HTTP 400?
    ├─ Yes → Check OperationOutcome
    │         ├─ "required" → Add missing field
    │         └─ "invalid" → Correct field value
    └─ No → Continue
         ↓
HTTP 401/403?
    ├─ Yes → Refresh OAuth token
    └─ No → Continue
         ↓
HTTP 422?
    ├─ Yes → Business validation error
    │         ├─ "coverage" → Verify active coverage
    │         └─ "authorization" → Obtain pre-auth
    └─ No → Continue
         ↓
HTTP 500/503?
    └─ Yes → NPHIES system issue
              └─ Retry with backoff (30s, 60s, 120s)
```

## Module 3 Diagrams

### 5. FHIR Resource Anatomy
```
┌───────────────────────────────────────────────────────┐
│                 FHIR Patient Resource                  │
├───────────────────────────────────────────────────────┤
│ resourceType: "Patient"                                │
├───────────────────────────────────────────────────────┤
│ identifier[] ← National ID, Iqama, MRN                │
│   ├─ system: "urn:oid:1.3.6.1.4.1.61026.2.1"         │
│   └─ value: "1234567890"                              │
├───────────────────────────────────────────────────────┤
│ name[] ← Bilingual (Arabic + English)                 │
│   ├─ Arabic: "محمد عبدالله الأحمد"                    │
│   └─ English: "Mohammed Abdullah Al-Ahmad"            │
├───────────────────────────────────────────────────────┤
│ telecom[] ← Phone, email                              │
├───────────────────────────────────────────────────────┤
│ gender, birthDate ← Demographics                       │
├───────────────────────────────────────────────────────┤
│ address[] ← Home/work addresses                        │
├───────────────────────────────────────────────────────┤
│ extension[] ← Saudi-specific                           │
│   ├─ nationality: "SA"                                │
│   └─ sponsor-type: "GOVT"                             │
└───────────────────────────────────────────────────────┘
```

### 6. Adjudication Flow Diagram
```
Claim Submitted: SAR 25,000
         ↓
    Eligibility Check
         ↓
  Eligible Amount: SAR 25,000
         ↓
   Apply Deductible (if remaining)
         ↓
   Apply Copay: SAR 500
         ↓
 Insurance Benefit: SAR 24,500
         ↓
┌─────────────────────────────┐
│  Payment Split:              │
│  • Provider receives: 24,500│
│  • Patient pays: 500         │
└─────────────────────────────┘
```

## Module 4 Diagrams

### 7. KPI Dashboard Layout
```
┌──────────────────────────────────────────────────────────┐
│          NPHIES Performance Dashboard - Oct 2025          │
├───────────────────────┬──────────────────────────────────┤
│  CLAIMS METRICS       │   PRE-AUTH METRICS               │
│  • Clean Claim: 94.2% │   • Approval: 91.5%              │
│  • Denial Rate: 6.8%  │   • Avg TAT: 5.2h                │
│  • Days A/R: 28       │   • Pending: 12                  │
├───────────────────────┴──────────────────────────────────┤
│  TOP DENIAL REASONS              │  FINANCIAL IMPACT      │
│  1. Missing Pre-Auth: 32%        │  A/R: SAR 2.4M        │
│  2. Coverage Inactive: 24%       │  Denied: SAR 180K     │
│  3. Coding Error: 18%            │  Received: SAR 8.7M   │
├──────────────────────────────────┴────────────────────────┤
│  [Trend Chart: Weekly Claims & Denials]                   │
│   100%                                                     │
│    80% ████████████████                                   │
│    60% ████████████████████████                           │
│    40% ████████████████████████████                       │
│    20% ████████████████████████████████                   │
│     0% ────────────────────────────────                   │
│        W1   W2   W3   W4   (Current)                      │
└────────────────────────────────────────────────────────────┘
```

### 8. Reconciliation Workflow
```mermaid
flowchart TD
    A[Download Remittance] --> B[Extract Claim References]
    B --> C[Match to Billing System]
    C --> D{Payment = Expected?}
    D -->|Yes| E[Post Payment to A/R]
    D -->|No| F[Investigate Variance]
    F --> G{Variance Reason?}
    G -->|Partial Denial| H[Review Adjudication]
    G -->|Copay Adjustment| I[Update Billing]
    G -->|Unknown| J[Escalate to Appeals]
    H --> K[File Appeal if Justified]
    I --> E
    J --> K
    E --> L[Generate Daily Report]
    K --> L
```
