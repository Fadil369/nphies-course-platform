# Module 3: Provider Registration & Onboarding
## الوحدة الثالثة: تسجيل وإدراج مقدمي الخدمة

### Learning Objectives | الأهداف التعليمية

**English:**
- Execute complete provider registration process with NPHIES
- Configure digital certificates and security credentials
- Validate system connectivity and integration readiness
- Implement compliance validation procedures

**العربية:**
- تنفيذ عملية تسجيل مقدم الخدمة الكاملة مع NPHIES
- تكوين الشهادات الرقمية وبيانات اعتماد الأمان
- التحقق من اتصال النظام وجاهزية التكامل
- تطبيق إجراءات التحقق من الامتثال

---

## 3.1 Registration Prerequisites | متطلبات التسجيل المسبقة

### Legal Requirements | المتطلبات القانونية

**Healthcare Provider License | ترخيص مقدم الرعاية الصحية:**
- Valid MOH healthcare facility license | ترخيص صالح من وزارة الصحة للمرفق الصحي
- Professional practice permits | تصاريح الممارسة المهنية
- Facility accreditation certificates | شهادات اعتماد المرفق
- Insurance network agreements | اتفاقيات شبكة التأمين

**Technical Prerequisites | المتطلبات التقنية:**
- Healthcare Information System (HIS) | نظام المعلومات الصحية
- FHIR R4 compatibility | توافق FHIR R4
- Secure network infrastructure | بنية تحتية آمنة للشبكة
- Data backup and recovery systems | أنظمة النسخ الاحتياطي واستعادة البيانات

### Documentation Checklist | قائمة مراجعة الوثائق

```
□ Commercial Registration Certificate | شهادة السجل التجاري
□ Healthcare Facility License | ترخيص المرفق الصحي
□ Professional Licenses for Staff | تراخيص مهنية للموظفين
□ Insurance Network Contracts | عقود شبكة التأمين
□ Technical Architecture Document | وثيقة الهندسة التقنية
□ Security Assessment Report | تقرير تقييم الأمان
□ Data Privacy Policy | سياسة خصوصية البيانات
□ Business Continuity Plan | خطة استمرارية الأعمال
```

---

## 3.2 Registration Process | عملية التسجيل

### Step-by-Step Registration | التسجيل خطوة بخطوة

**Phase 1: Initial Application | المرحلة 1: الطلب الأولي**

```python
class NPHIESRegistration:
    def __init__(self):
        self.registration_data = {}
        self.status = "pending"
    
    def submit_initial_application(self, provider_info):
        """Submit initial provider registration application"""
        application = {
            "provider_name": provider_info["name"],
            "license_number": provider_info["license"],
            "facility_type": provider_info["type"],
            "contact_information": provider_info["contact"],
            "technical_contact": provider_info["tech_contact"],
            "integration_timeline": provider_info["timeline"]
        }
        
        # Submit to NPHIES registration portal
        response = self.submit_to_nphies(application)
        return self.process_application_response(response)
    
    def process_application_response(self, response):
        """Process registration application response"""
        if response["status"] == "approved":
            self.registration_data["application_id"] = response["application_id"]
            self.registration_data["next_steps"] = response["next_steps"]
            return True
        else:
            self.registration_data["rejection_reason"] = response["reason"]
            return False
```

**Phase 2: Technical Assessment | المرحلة 2: التقييم التقني**

```
┌─────────────────────────────────────┐
│        Technical Assessment         │
├─────────────────────────────────────┤
│ 1. System Architecture Review      │
│ 2. FHIR Compliance Validation      │
│ 3. Security Infrastructure Audit   │
│ 4. Integration Readiness Check     │
│ 5. Performance Benchmarking        │
└─────────────────────────────────────┘
```

**Phase 3: Certification Process | المرحلة 3: عملية الاعتماد**

Digital certificate generation and installation:

```bash
# Generate Certificate Signing Request (CSR)
openssl req -new -newkey rsa:2048 -nodes \
    -keyout nphies-provider.key \
    -out nphies-provider.csr \
    -subj "/C=SA/ST=Riyadh/L=Riyadh/O=Hospital Name/CN=api.hospital.com"

# Submit CSR to NPHIES Certificate Authority
curl -X POST https://ca.nphies.sa/api/certificates \
    -H "Content-Type: application/json" \
    -d '{
        "csr": "-----BEGIN CERTIFICATE REQUEST-----...",
        "provider_id": "PROV_12345",
        "validity_period": "2_years"
    }'
```

---

## 3.3 Digital Certificate Management | إدارة الشهادات الرقمية

### Certificate Types | أنواع الشهادات

**1. Authentication Certificates | شهادات المصادقة**
- Client authentication for API access | مصادقة العميل للوصول إلى API
- Mutual TLS (mTLS) implementation | تطبيق TLS المتبادل
- Certificate-based authorization | التفويض القائم على الشهادات

**2. Encryption Certificates | شهادات التشفير**
- Data encryption in transit | تشفير البيانات أثناء النقل
- Message-level encryption | التشفير على مستوى الرسالة
- Key exchange protocols | بروتوكولات تبادل المفاتيح

### Certificate Installation | تثبيت الشهادات

```python
import ssl
import requests
from cryptography import x509
from cryptography.hazmat.primitives import serialization

class CertificateManager:
    def __init__(self, cert_path, key_path):
        self.cert_path = cert_path
        self.key_path = key_path
        self.certificate = None
        self.private_key = None
    
    def load_certificate(self):
        """Load certificate and private key"""
        try:
            # Load certificate
            with open(self.cert_path, 'rb') as cert_file:
                cert_data = cert_file.read()
                self.certificate = x509.load_pem_x509_certificate(cert_data)
            
            # Load private key
            with open(self.key_path, 'rb') as key_file:
                key_data = key_file.read()
                self.private_key = serialization.load_pem_private_key(
                    key_data, password=None
                )
            
            return True
        except Exception as e:
            print(f"Certificate loading failed: {e}")
            return False
    
    def validate_certificate(self):
        """Validate certificate properties"""
        if not self.certificate:
            return False, "Certificate not loaded"
        
        # Check expiration
        if self.certificate.not_valid_after < datetime.now():
            return False, "Certificate expired"
        
        # Check issuer
        issuer = self.certificate.issuer.rfc4514_string()
        if "NPHIES-CA" not in issuer:
            return False, "Invalid certificate authority"
        
        return True, "Certificate valid"
    
    def create_ssl_context(self):
        """Create SSL context for HTTPS requests"""
        context = ssl.create_default_context()
        context.load_cert_chain(self.cert_path, self.key_path)
        return context

# Usage example
cert_manager = CertificateManager(
    cert_path="/path/to/nphies-cert.pem",
    key_path="/path/to/nphies-key.pem"
)

if cert_manager.load_certificate():
    is_valid, message = cert_manager.validate_certificate()
    if is_valid:
        ssl_context = cert_manager.create_ssl_context()
        print("Certificate ready for NPHIES integration")
```

---

## 3.4 System Connectivity Testing | اختبار اتصال النظام

### Connectivity Test Suite | مجموعة اختبارات الاتصال

```python
import requests
import time
import json
from datetime import datetime

class NPHIESConnectivityTester:
    def __init__(self, base_url, cert_manager):
        self.base_url = base_url
        self.cert_manager = cert_manager
        self.test_results = {}
    
    def run_connectivity_tests(self):
        """Run comprehensive connectivity test suite"""
        tests = [
            ("Network Connectivity", self.test_network_connectivity),
            ("SSL/TLS Handshake", self.test_ssl_handshake),
            ("Authentication", self.test_authentication),
            ("API Endpoints", self.test_api_endpoints),
            ("Data Exchange", self.test_data_exchange),
            ("Performance", self.test_performance)
        ]
        
        print("Starting NPHIES Connectivity Tests...")
        print("=" * 50)
        
        for test_name, test_function in tests:
            print(f"Running {test_name}...")
            result = test_function()
            self.test_results[test_name] = result
            
            if result["passed"]:
                print(f"✓ {test_name}: PASSED")
            else:
                print(f"✗ {test_name}: FAILED - {result['error']}")
        
        return self.generate_test_report()
    
    def test_network_connectivity(self):
        """Test basic network connectivity to NPHIES"""
        try:
            response = requests.get(
                f"{self.base_url}/health",
                timeout=10
            )
            
            if response.status_code == 200:
                return {"passed": True, "response_time": response.elapsed.total_seconds()}
            else:
                return {"passed": False, "error": f"HTTP {response.status_code}"}
                
        except Exception as e:
            return {"passed": False, "error": str(e)}
    
    def test_ssl_handshake(self):
        """Test SSL/TLS certificate handshake"""
        try:
            ssl_context = self.cert_manager.create_ssl_context()
            
            response = requests.get(
                f"{self.base_url}/health",
                verify=True,
                cert=(self.cert_manager.cert_path, self.cert_manager.key_path),
                timeout=10
            )
            
            return {"passed": True, "ssl_version": response.raw.version}
            
        except Exception as e:
            return {"passed": False, "error": str(e)}
    
    def test_authentication(self):
        """Test OAuth 2.0 authentication"""
        try:
            auth_data = {
                "grant_type": "client_credentials",
                "client_id": "test_client",
                "client_secret": "test_secret"
            }
            
            response = requests.post(
                f"{self.base_url}/oauth/token",
                data=auth_data,
                cert=(self.cert_manager.cert_path, self.cert_manager.key_path)
            )
            
            if response.status_code == 200:
                token_data = response.json()
                return {"passed": True, "token_type": token_data.get("token_type")}
            else:
                return {"passed": False, "error": f"Auth failed: {response.status_code}"}
                
        except Exception as e:
            return {"passed": False, "error": str(e)}
    
    def generate_test_report(self):
        """Generate comprehensive test report"""
        passed_tests = sum(1 for result in self.test_results.values() if result["passed"])
        total_tests = len(self.test_results)
        
        report = {
            "timestamp": datetime.now().isoformat(),
            "summary": {
                "total_tests": total_tests,
                "passed_tests": passed_tests,
                "failed_tests": total_tests - passed_tests,
                "success_rate": (passed_tests / total_tests) * 100
            },
            "detailed_results": self.test_results,
            "recommendations": self.generate_recommendations()
        }
        
        return report
    
    def generate_recommendations(self):
        """Generate recommendations based on test results"""
        recommendations = []
        
        for test_name, result in self.test_results.items():
            if not result["passed"]:
                if "Network" in test_name:
                    recommendations.append("Check firewall settings and network connectivity")
                elif "SSL" in test_name:
                    recommendations.append("Verify certificate installation and validity")
                elif "Authentication" in test_name:
                    recommendations.append("Check client credentials and OAuth configuration")
        
        return recommendations

# Usage
tester = NPHIESConnectivityTester(
    base_url="https://sandbox.nphies.sa",
    cert_manager=cert_manager
)

test_report = tester.run_connectivity_tests()
print(json.dumps(test_report, indent=2))
```

---

## 3.5 Compliance Validation | التحقق من الامتثال

### Compliance Framework | إطار الامتثال

**NPHIES Compliance Requirements | متطلبات امتثال NPHIES:**

1. **Data Standards Compliance | امتثال معايير البيانات**
   - FHIR R4 resource validation | التحقق من موارد FHIR R4
   - Saudi-specific profiles adherence | الالتزام بالملفات الشخصية السعودية
   - Terminology binding compliance | امتثال ربط المصطلحات

2. **Security Compliance | امتثال الأمان**
   - Encryption standards (AES-256) | معايير التشفير
   - Authentication protocols (OAuth 2.0) | بروتوكولات المصادقة
   - Audit logging requirements | متطلبات تسجيل المراجعة

3. **Operational Compliance | الامتثال التشغيلي**
   - Uptime requirements (99.9%) | متطلبات وقت التشغيل
   - Response time standards (<2 seconds) | معايير وقت الاستجابة
   - Error handling procedures | إجراءات معالجة الأخطاء

### Compliance Testing Tools | أدوات اختبار الامتثال

```python
class ComplianceValidator:
    def __init__(self):
        self.compliance_rules = self.load_compliance_rules()
        self.validation_results = {}
    
    def validate_fhir_compliance(self, resource):
        """Validate FHIR resource compliance"""
        validation_errors = []
        
        # Check resource type
        if not resource.get("resourceType"):
            validation_errors.append("Missing resourceType")
        
        # Check required fields based on NPHIES profiles
        required_fields = self.get_required_fields(resource.get("resourceType"))
        for field in required_fields:
            if not self.check_field_exists(resource, field):
                validation_errors.append(f"Missing required field: {field}")
        
        # Validate terminology bindings
        terminology_errors = self.validate_terminology(resource)
        validation_errors.extend(terminology_errors)
        
        return {
            "compliant": len(validation_errors) == 0,
            "errors": validation_errors
        }
    
    def validate_security_compliance(self, system_config):
        """Validate security compliance"""
        security_checks = [
            ("TLS Version", self.check_tls_version),
            ("Certificate Validity", self.check_certificate_validity),
            ("Encryption Standards", self.check_encryption_standards),
            ("Access Controls", self.check_access_controls)
        ]
        
        results = {}
        for check_name, check_function in security_checks:
            results[check_name] = check_function(system_config)
        
        return results
    
    def generate_compliance_report(self):
        """Generate comprehensive compliance report"""
        report = {
            "compliance_status": "COMPLIANT" if self.is_fully_compliant() else "NON_COMPLIANT",
            "validation_results": self.validation_results,
            "recommendations": self.generate_compliance_recommendations(),
            "next_review_date": self.calculate_next_review_date()
        }
        
        return report
```

---

## Assessment Questions | أسئلة التقييم

### Practical Assessment | التقييم العملي

**Scenario:** A 200-bed private hospital wants to integrate with NPHIES. Design the complete registration and onboarding process.

**السيناريو:** مستشفى خاص بـ 200 سرير يريد التكامل مع NPHIES. صمم عملية التسجيل والإدراج الكاملة.

**Tasks | المهام:**
1. Create registration checklist | إنشاء قائمة مراجعة التسجيل
2. Design certificate management strategy | تصميم استراتيجية إدارة الشهادات
3. Develop connectivity testing plan | تطوير خطة اختبار الاتصال
4. Implement compliance validation | تطبيق التحقق من الامتثال

### Technical Questions | الأسئلة التقنية

1. **What are the key components of a digital certificate for NPHIES integration?**
   ما هي المكونات الرئيسية للشهادة الرقمية لتكامل NPHIES؟

2. **Explain the mTLS handshake process in NPHIES authentication.**
   اشرح عملية مصافحة mTLS في مصادقة NPHIES.

3. **How do you validate FHIR resource compliance with Saudi profiles?**
   كيف تتحقق من امتثال مورد FHIR مع الملفات الشخصية السعودية؟
