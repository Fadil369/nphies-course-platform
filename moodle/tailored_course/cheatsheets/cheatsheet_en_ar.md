# NPHIES Integration Cheatsheet | ورقة غش تكامل NPHIES
## Quick Reference Guide | دليل مرجعي سريع

---

## Authentication | المصادقة

### OAuth 2.0 Flow | تدفق OAuth 2.0

```python
# English | الإنجليزية
def authenticate_nphies(client_id, client_secret, base_url):
    """Authenticate with NPHIES using OAuth 2.0"""
    auth_url = f"{base_url}/oauth/token"
    payload = {
        "grant_type": "client_credentials",
        "client_id": client_id,
        "client_secret": client_secret,
        "scope": "read write"
    }
    response = requests.post(auth_url, data=payload)
    return response.json()["access_token"]

# Arabic Comments | التعليقات العربية
def authenticate_nphies(client_id, client_secret, base_url):
    """مصادقة مع NPHIES باستخدام OAuth 2.0"""
    auth_url = f"{base_url}/oauth/token"  # رابط المصادقة
    payload = {
        "grant_type": "client_credentials",  # نوع المنحة
        "client_id": client_id,              # معرف العميل
        "client_secret": client_secret,      # سر العميل
        "scope": "read write"                # النطاق
    }
    response = requests.post(auth_url, data=payload)
    return response.json()["access_token"]  # إرجاع رمز الوصول
```

### Common Headers | الرؤوس الشائعة

```python
headers = {
    "Authorization": f"Bearer {access_token}",
    "Content-Type": "application/fhir+json",
    "Accept": "application/fhir+json",
    "Accept-Language": "ar,en"  # Arabic and English
}
```

---

## BrainSAIT OID Namespace | مساحة اسم BrainSAIT OID

### OID Structure | هيكل OID

```
Root OID | الجذر: 1.3.6.1.4.1.61026

Saudi Arabia | السعودية: 1.3.6.1.4.1.61026.2
├── Patients | المرضى: 1.3.6.1.4.1.61026.2.1
├── Providers | مقدمو الخدمة: 1.3.6.1.4.1.61026.2.2
└── Organizations | المنظمات: 1.3.6.1.4.1.61026.2.3

Sudan | السودان: 1.3.6.1.4.1.61026.1
├── Patients | المرضى: 1.3.6.1.4.1.61026.1.1
├── Providers | مقدمو الخدمة: 1.3.6.1.4.1.61026.1.2
└── Organizations | المنظمات: 1.3.6.1.4.1.61026.1.3
```

### OID Implementation | تطبيق OID

```python
class BrainSAITOID:
    ROOT = "1.3.6.1.4.1.61026"
    COUNTRIES = {"SA": "2", "SD": "1"}  # Saudi Arabia, Sudan
    ENTITIES = {"patient": "1", "provider": "2", "org": "3"}
    
    @classmethod
    def generate(cls, country, entity_type):
        """Generate BrainSAIT OID | إنشاء OID BrainSAIT"""
        return f"urn:oid:{cls.ROOT}.{cls.COUNTRIES[country]}.{cls.ENTITIES[entity_type]}"

# Usage | الاستخدام
patient_oid = BrainSAITOID.generate("SA", "patient")
# Result | النتيجة: urn:oid:1.3.6.1.4.1.61026.2.1
```

---

## FHIR Resources | موارد FHIR

### Patient Resource Template | قالب مورد المريض

```json
{
  "resourceType": "Patient",
  "id": "saudi-patient-001",
  "identifier": [
    {
      "use": "official",
      "system": "urn:oid:1.3.6.1.4.1.61026.2.1",
      "value": "1234567890"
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
  "gender": "male",
  "birthDate": "1985-03-15",
  "extension": [
    {
      "url": "http://nphies.sa/fhir/StructureDefinition/nationality",
      "valueCodeableConcept": {
        "coding": [{
          "system": "http://nphies.sa/terminology/nationality",
          "code": "SA",
          "display": "Saudi"
        }]
      }
    }
  ]
}
```

### Organization Resource Template | قالب مورد المنظمة

```json
{
  "resourceType": "Organization",
  "id": "hospital-001",
  "identifier": [
    {
      "use": "official",
      "system": "urn:oid:1.3.6.1.4.1.61026.2.3",
      "value": "ORG_KFH_001"
    },
    {
      "use": "secondary",
      "system": "http://nphies.sa/identifier/moh-license", 
      "value": "MOH-12345-2025"
    }
  ],
  "active": true,
  "type": [{
    "coding": [{
      "system": "http://terminology.hl7.org/CodeSystem/organization-type",
      "code": "prov",
      "display": "Healthcare Provider"
    }]
  }],
  "name": "King Faisal Specialist Hospital",
  "alias": ["مستشفى الملك فيصل التخصصي"]
}
```

### Coverage Resource Template | قالب مورد التغطية

```json
{
  "resourceType": "Coverage",
  "id": "coverage-001",
  "status": "active",
  "type": {
    "coding": [{
      "system": "http://nphies.sa/terminology/coverage-type",
      "code": "EHCPOL",
      "display": "Employee Healthcare Policy"
    }]
  },
  "subscriber": {"reference": "Patient/saudi-patient-001"},
  "beneficiary": {"reference": "Patient/saudi-patient-001"},
  "period": {
    "start": "2025-01-01",
    "end": "2025-12-31"
  },
  "payor": [{"reference": "Organization/bupa-arabia"}]
}
```

---

## API Endpoints | نقاط النهاية API

### Common Endpoints | النقاط الشائعة

```python
# Base URL | الرابط الأساسي
BASE_URL = "https://api.nphies.sa"

# Authentication | المصادقة
POST /oauth/token

# Patient Operations | عمليات المريض
GET    /Patient/{id}                    # Get patient | الحصول على مريض
POST   /Patient                        # Create patient | إنشاء مريض
PUT    /Patient/{id}                   # Update patient | تحديث مريض
DELETE /Patient/{id}                   # Delete patient | حذف مريض

# Coverage Operations | عمليات التغطية
GET  /Coverage?beneficiary=Patient/{id} # Get coverage | الحصول على التغطية
POST /CoverageEligibilityRequest       # Check eligibility | فحص الأهلية

# Claims Operations | عمليات المطالبات
POST /Claim                           # Submit claim | إرسال مطالبة
GET  /ClaimResponse?claim=Claim/{id}  # Get claim status | حالة المطالبة

# Organization Operations | عمليات المنظمة
GET  /Organization/{id}               # Get organization | الحصول على منظمة
POST /Organization                    # Create organization | إنشاء منظمة
```

### Request Examples | أمثلة الطلبات

```python
# Get Patient | الحصول على مريض
response = requests.get(
    f"{BASE_URL}/Patient/saudi-patient-001",
    headers=headers
)

# Check Eligibility | فحص الأهلية
eligibility_request = {
    "resourceType": "CoverageEligibilityRequest",
    "status": "active",
    "purpose": ["validation"],
    "patient": {"reference": "Patient/saudi-patient-001"},
    "servicedDate": "2025-10-14"
}

response = requests.post(
    f"{BASE_URL}/CoverageEligibilityRequest",
    json=eligibility_request,
    headers=headers
)
```

---

## Error Handling | معالجة الأخطاء

### Common HTTP Status Codes | رموز حالة HTTP الشائعة

```python
STATUS_CODES = {
    200: "OK - Success | نجح",
    201: "Created - Resource created | تم إنشاء المورد", 
    400: "Bad Request - Invalid data | بيانات غير صالحة",
    401: "Unauthorized - Invalid token | رمز غير صالح",
    403: "Forbidden - Access denied | تم رفض الوصول",
    404: "Not Found - Resource not found | المورد غير موجود",
    422: "Unprocessable Entity - Validation failed | فشل التحقق",
    500: "Internal Server Error | خطأ خادم داخلي"
}
```

### Error Response Structure | هيكل استجابة الخطأ

```json
{
  "resourceType": "OperationOutcome",
  "issue": [
    {
      "severity": "error",
      "code": "invalid",
      "details": {
        "text": "Patient identifier is required | معرف المريض مطلوب"
      },
      "location": ["Patient.identifier"]
    }
  ]
}
```

### Error Handling Code | كود معالجة الأخطاء

```python
def handle_nphies_response(response):
    """Handle NPHIES API response | معالجة استجابة NPHIES API"""
    
    if response.status_code == 200:
        return {"success": True, "data": response.json()}
    
    elif response.status_code == 401:
        return {"success": False, "error": "Authentication failed | فشل المصادقة"}
    
    elif response.status_code == 422:
        errors = response.json().get("issue", [])
        error_messages = [issue["details"]["text"] for issue in errors]
        return {"success": False, "errors": error_messages}
    
    else:
        return {"success": False, "error": f"HTTP {response.status_code}"}
```

---

## Validation Rules | قواعد التحقق

### Required Fields | الحقول المطلوبة

```python
REQUIRED_FIELDS = {
    "Patient": [
        "identifier",      # المعرف
        "name",           # الاسم
        "gender",         # الجنس
        "birthDate"       # تاريخ الميلاد
    ],
    "Organization": [
        "identifier",     # المعرف
        "active",         # نشط
        "name"           # الاسم
    ],
    "Coverage": [
        "status",         # الحالة
        "type",          # النوع
        "beneficiary",   # المستفيد
        "payor"          # الدافع
    ]
}
```

### Saudi-Specific Extensions | الامتدادات السعودية

```python
SAUDI_EXTENSIONS = {
    "nationality": "http://nphies.sa/fhir/StructureDefinition/nationality",
    "sponsor_type": "http://nphies.sa/fhir/StructureDefinition/sponsor-type",
    "facility_type": "http://nphies.sa/fhir/StructureDefinition/facility-type"
}

# Usage | الاستخدام
nationality_extension = {
    "url": SAUDI_EXTENSIONS["nationality"],
    "valueCodeableConcept": {
        "coding": [{
            "system": "http://nphies.sa/terminology/nationality",
            "code": "SA",
            "display": "Saudi"
        }]
    }
}
```

---

## Testing Commands | أوامر الاختبار

### cURL Examples | أمثلة cURL

```bash
# Authentication | المصادقة
curl -X POST https://sandbox.nphies.sa/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=client_credentials&client_id=YOUR_ID&client_secret=YOUR_SECRET"

# Get Patient | الحصول على مريض
curl -X GET https://sandbox.nphies.sa/Patient/patient-001 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Accept: application/fhir+json"

# Create Patient | إنشاء مريض
curl -X POST https://sandbox.nphies.sa/Patient \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/fhir+json" \
  -d @patient.json
```

### Python Test Script | سكريبت اختبار Python

```python
def test_nphies_integration():
    """Test NPHIES integration | اختبار تكامل NPHIES"""
    
    # Step 1: Authenticate | الخطوة 1: المصادقة
    token = authenticate_nphies(CLIENT_ID, CLIENT_SECRET, BASE_URL)
    assert token is not None, "Authentication failed | فشل المصادقة"
    
    # Step 2: Create Patient | الخطوة 2: إنشاء مريض
    patient_data = create_test_patient()
    response = create_patient(patient_data, token)
    assert response["success"], f"Patient creation failed | فشل إنشاء المريض: {response}"
    
    # Step 3: Check Eligibility | الخطوة 3: فحص الأهلية
    eligibility = check_eligibility(patient_data["id"], token)
    assert eligibility["eligible"], "Patient not eligible | المريض غير مؤهل"
    
    print("✓ All tests passed | جميع الاختبارات نجحت")

# Run tests | تشغيل الاختبارات
test_nphies_integration()
```

---

## Troubleshooting | استكشاف الأخطاء

### Common Issues | المشاكل الشائعة

| Issue | Solution | المشكلة | الحل |
|-------|----------|---------|-----|
| 401 Unauthorized | Check token validity | غير مصرح | تحقق من صحة الرمز |
| 422 Validation Error | Fix FHIR resource | خطأ تحقق | أصلح مورد FHIR |
| 404 Not Found | Verify resource ID | غير موجود | تحقق من معرف المورد |
| Timeout | Check network/firewall | انتهت المهلة | تحقق من الشبكة/الجدار الناري |

### Debug Checklist | قائمة تصحيح الأخطاء

```python
def debug_nphies_request(request_data, response):
    """Debug NPHIES request | تصحيح طلب NPHIES"""
    
    print("=== DEBUG INFO | معلومات التصحيح ===")
    
    # Check authentication | فحص المصادقة
    if "Authorization" not in request_data.get("headers", {}):
        print("❌ Missing Authorization header | رأس التفويض مفقود")
    
    # Check content type | فحص نوع المحتوى
    content_type = request_data.get("headers", {}).get("Content-Type")
    if content_type != "application/fhir+json":
        print(f"⚠️  Unexpected content type: {content_type}")
    
    # Check response status | فحص حالة الاستجابة
    print(f"Response Status | حالة الاستجابة: {response.status_code}")
    
    # Show response body | عرض نص الاستجابة
    if response.status_code >= 400:
        print(f"Error Response | استجابة الخطأ: {response.text}")
```

---

## Quick Commands | الأوامر السريعة

### Environment Setup | إعداد البيئة

```bash
# Install dependencies | تثبيت التبعيات
pip install requests fhir.resources python-dotenv

# Set environment variables | تعيين متغيرات البيئة
export NPHIES_CLIENT_ID="your_client_id"
export NPHIES_CLIENT_SECRET="your_client_secret"
export NPHIES_BASE_URL="https://sandbox.nphies.sa"
```

### Useful Snippets | مقاطع مفيدة

```python
# Quick patient lookup | البحث السريع عن المريض
def find_patient(national_id):
    return requests.get(f"{BASE_URL}/Patient?identifier={national_id}")

# Validate FHIR resource | التحقق من مورد FHIR
def validate_resource(resource):
    from fhir.resources.patient import Patient
    try:
        Patient.parse_obj(resource)
        return True
    except:
        return False

# Format Saudi phone number | تنسيق رقم الهاتف السعودي
def format_saudi_phone(phone):
    if phone.startswith("05"):
        return f"+966{phone[1:]}"
    return phone
```

---

## Keyboard Shortcuts | اختصارات لوحة المفاتيح

### VS Code Extensions | امتدادات VS Code

- **REST Client**: Test APIs directly | اختبار APIs مباشرة
- **FHIR Tools**: FHIR resource validation | التحقق من موارد FHIR
- **Arabic Support**: RTL text support | دعم النص من اليمين لليسار

### Useful Shortcuts | اختصارات مفيدة

```
Ctrl+Shift+P → Command Palette | لوحة الأوامر
Ctrl+` → Terminal | الطرفية
F12 → Go to Definition | الذهاب للتعريف
Ctrl+K Ctrl+F → Format Document | تنسيق المستند
```

---

## Resources | الموارد

### Official Documentation | الوثائق الرسمية
- NPHIES API Docs: https://docs.nphies.sa
- FHIR R4 Spec: https://hl7.org/fhir/R4/
- BrainSAIT OID Registry: Internal documentation

### Community | المجتمع
- NPHIES Developer Forum | منتدى مطوري NPHIES
- Saudi Health IT Slack | سلاك تقنية المعلومات الصحية السعودية
- FHIR Chat: https://chat.fhir.org

### Tools | الأدوات
- Postman Collection: NPHIES API tests
- FHIR Validator: https://validator.fhir.org
- JSON Formatter: https://jsonformatter.org

---

**Remember | تذكر:** Always use sandbox environment for testing | استخدم دائماً بيئة sandbox للاختبار

**Support | الدعم:** For technical issues, contact support@brainsait.com | للمشاكل التقنية، اتصل بـ support@brainsait.com
