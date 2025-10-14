# Module 4: FHIR R4 Implementation for NPHIES
## الوحدة الرابعة: تطبيق FHIR R4 لـ NPHIES

### Learning Objectives | الأهداف التعليمية

**English:**
- Master FHIR R4 resource creation and validation for Saudi healthcare
- Implement BrainSAIT OID namespace for unique identification
- Map local healthcare data to FHIR standards
- Validate resources against NPHIES-specific profiles

**العربية:**
- إتقان إنشاء والتحقق من موارد FHIR R4 للرعاية الصحية السعودية
- تطبيق مساحة اسم BrainSAIT OID للتعريف الفريد
- ربط بيانات الرعاية الصحية المحلية بمعايير FHIR
- التحقق من الموارد مقابل ملفات NPHIES المحددة

---

## 4.1 FHIR R4 Fundamentals | أساسيات FHIR R4

### What is FHIR? | ما هو FHIR؟

**Fast Healthcare Interoperability Resources (FHIR)** is a standard for exchanging healthcare information electronically, designed to enable healthcare applications to work together.

**موارد قابلية التشغيل البيني السريع للرعاية الصحية (FHIR)** هو معيار لتبادل المعلومات الصحية إلكترونياً، مصمم لتمكين تطبيقات الرعاية الصحية من العمل معاً.

### Core FHIR Concepts | المفاهيم الأساسية لـ FHIR

**Resources | الموارد:**
- Building blocks of FHIR | اللبنات الأساسية لـ FHIR
- Represent healthcare concepts | تمثل مفاهيم الرعاية الصحية
- JSON/XML serialization | تسلسل JSON/XML
- RESTful API interactions | تفاعلات RESTful API

**Key Resource Types for NPHIES:**
```
Patient          → المريض
Organization     → المنظمة  
Practitioner     → الممارس
Coverage         → التغطية
Claim            → المطالبة
Encounter        → المواجهة
Procedure        → الإجراء
Observation      → الملاحظة
```

### BrainSAIT OID Namespace | مساحة اسم BrainSAIT OID

**Object Identifier (OID) Structure:**
```
BrainSAIT Root: 1.3.6.1.4.1.61026
├── Sudan Branch: 1.3.6.1.4.1.61026.1
│   ├── Patients: 1.3.6.1.4.1.61026.1.1
│   ├── Providers: 1.3.6.1.4.1.61026.1.2
│   └── Organizations: 1.3.6.1.4.1.61026.1.3
└── Saudi Branch: 1.3.6.1.4.1.61026.2
    ├── Patients: 1.3.6.1.4.1.61026.2.1
    ├── Providers: 1.3.6.1.4.1.61026.2.2
    └── Organizations: 1.3.6.1.4.1.61026.2.3
```

---

## 4.2 Patient Resource Implementation | تطبيق مورد المريض

### Saudi Patient Profile | ملف المريض السعودي

```python
from fhir.resources.patient import Patient
from fhir.resources.identifier import Identifier
from fhir.resources.humanname import HumanName
from fhir.resources.contactpoint import ContactPoint
from fhir.resources.address import Address
from fhir.resources.extension import Extension

class SaudiPatientBuilder:
    def __init__(self):
        self.brainsait_oid_base = "urn:oid:1.3.6.1.4.1.61026.2"
    
    def create_saudi_patient(self, patient_data):
        """Create FHIR Patient resource for Saudi patient"""
        
        # Create identifiers with BrainSAIT OID
        identifiers = [
            Identifier(
                use="official",
                system=f"{self.brainsait_oid_base}.1",  # Patient OID
                value=patient_data["national_id"]
            )
        ]
        
        # Add Iqama number if available
        if patient_data.get("iqama_number"):
            identifiers.append(
                Identifier(
                    use="secondary",
                    system="http://nphies.sa/identifier/iqama",
                    value=patient_data["iqama_number"]
                )
            )
        
        # Create bilingual names
        names = [
            # Arabic name
            HumanName(
                use="official",
                family=patient_data["family_name_ar"],
                given=patient_data["given_names_ar"],
                text=patient_data["full_name_ar"]
            ),
            # English name
            HumanName(
                use="usual",
                family=patient_data["family_name_en"],
                given=patient_data["given_names_en"],
                text=patient_data["full_name_en"]
            )
        ]
        
        # Create contact information
        telecom = []
        if patient_data.get("mobile_phone"):
            telecom.append(
                ContactPoint(
                    system="phone",
                    value=patient_data["mobile_phone"],
                    use="mobile"
                )
            )
        
        if patient_data.get("email"):
            telecom.append(
                ContactPoint(
                    system="email",
                    value=patient_data["email"]
                )
            )
        
        # Create address
        addresses = []
        if patient_data.get("address"):
            addresses.append(
                Address(
                    use="home",
                    text=patient_data["address"]["text_ar"],
                    city=patient_data["address"]["city"],
                    state=patient_data["address"]["province"],
                    country="SA",
                    postalCode=patient_data["address"]["postal_code"]
                )
            )
        
        # Create extensions for Saudi-specific data
        extensions = []
        
        # Nationality extension
        if patient_data.get("nationality"):
            extensions.append(
                Extension(
                    url="http://nphies.sa/fhir/StructureDefinition/nationality",
                    valueCodeableConcept={
                        "coding": [{
                            "system": "http://nphies.sa/terminology/nationality",
                            "code": patient_data["nationality"],
                            "display": self.get_nationality_display(patient_data["nationality"])
                        }]
                    }
                )
            )
        
        # Sponsor type extension (for non-Saudis)
        if patient_data.get("sponsor_type"):
            extensions.append(
                Extension(
                    url="http://nphies.sa/fhir/StructureDefinition/sponsor-type",
                    valueCodeableConcept={
                        "coding": [{
                            "system": "http://nphies.sa/terminology/sponsor-type",
                            "code": patient_data["sponsor_type"],
                            "display": self.get_sponsor_type_display(patient_data["sponsor_type"])
                        }]
                    }
                )
            )
        
        # Create Patient resource
        patient = Patient(
            identifier=identifiers,
            name=names,
            telecom=telecom if telecom else None,
            gender=patient_data["gender"],
            birthDate=patient_data["birth_date"],
            address=addresses if addresses else None,
            extension=extensions if extensions else None
        )
        
        return patient
    
    def get_nationality_display(self, nationality_code):
        """Get nationality display name"""
        nationality_map = {
            "SA": "Saudi",
            "EG": "Egyptian", 
            "IN": "Indian",
            "PK": "Pakistani",
            "BD": "Bangladeshi"
        }
        return nationality_map.get(nationality_code, nationality_code)
    
    def get_sponsor_type_display(self, sponsor_type_code):
        """Get sponsor type display name"""
        sponsor_map = {
            "GOVT": "Government",
            "PRIV": "Private Company",
            "INDV": "Individual"
        }
        return sponsor_map.get(sponsor_type_code, sponsor_type_code)

# Usage Example
patient_builder = SaudiPatientBuilder()

patient_data = {
    "national_id": "1234567890",
    "iqama_number": "2345678901",
    "family_name_ar": "الأحمد",
    "given_names_ar": ["محمد", "عبدالله"],
    "full_name_ar": "محمد عبدالله الأحمد",
    "family_name_en": "Al-Ahmad",
    "given_names_en": ["Mohammed", "Abdullah"],
    "full_name_en": "Mohammed Abdullah Al-Ahmad",
    "gender": "male",
    "birth_date": "1985-03-15",
    "nationality": "SA",
    "mobile_phone": "+966501234567",
    "email": "mohammed.ahmad@example.com",
    "address": {
        "text_ar": "الرياض، المملكة العربية السعودية",
        "city": "Riyadh",
        "province": "Riyadh Province",
        "postal_code": "12345"
    }
}

patient_resource = patient_builder.create_saudi_patient(patient_data)
print(patient_resource.json(indent=2))
```

---

## 4.3 Organization Resource | مورد المنظمة

### Healthcare Provider Organization | منظمة مقدم الرعاية الصحية

```python
from fhir.resources.organization import Organization
from fhir.resources.codeableconcept import CodeableConcept
from fhir.resources.coding import Coding

class HealthcareOrganizationBuilder:
    def __init__(self):
        self.brainsait_oid_base = "urn:oid:1.3.6.1.4.1.61026.2"
    
    def create_healthcare_organization(self, org_data):
        """Create FHIR Organization resource for healthcare provider"""
        
        # Create identifiers
        identifiers = [
            # BrainSAIT OID identifier
            Identifier(
                use="official",
                system=f"{self.brainsait_oid_base}.3",  # Organization OID
                value=org_data["brainsait_id"]
            ),
            # MOH License Number
            Identifier(
                use="secondary",
                system="http://nphies.sa/identifier/moh-license",
                value=org_data["moh_license"]
            ),
            # Commercial Registration
            Identifier(
                use="secondary", 
                system="http://nphies.sa/identifier/commercial-registration",
                value=org_data["commercial_registration"]
            )
        ]
        
        # Organization type
        org_type = [
            CodeableConcept(
                coding=[
                    Coding(
                        system="http://terminology.hl7.org/CodeSystem/organization-type",
                        code="prov",
                        display="Healthcare Provider"
                    )
                ]
            )
        ]
        
        # Create contact information
        telecom = []
        if org_data.get("phone"):
            telecom.append(
                ContactPoint(
                    system="phone",
                    value=org_data["phone"],
                    use="work"
                )
            )
        
        if org_data.get("email"):
            telecom.append(
                ContactPoint(
                    system="email",
                    value=org_data["email"],
                    use="work"
                )
            )
        
        if org_data.get("website"):
            telecom.append(
                ContactPoint(
                    system="url",
                    value=org_data["website"]
                )
            )
        
        # Create address
        addresses = []
        if org_data.get("address"):
            addresses.append(
                Address(
                    use="work",
                    text=org_data["address"]["text_ar"],
                    line=[org_data["address"]["street"]],
                    city=org_data["address"]["city"],
                    state=org_data["address"]["province"],
                    country="SA",
                    postalCode=org_data["address"]["postal_code"]
                )
            )
        
        # Create Organization resource
        organization = Organization(
            identifier=identifiers,
            active=True,
            type=org_type,
            name=org_data["name_en"],
            alias=[org_data["name_ar"]] if org_data.get("name_ar") else None,
            telecom=telecom if telecom else None,
            address=addresses if addresses else None
        )
        
        return organization

# Usage Example
org_builder = HealthcareOrganizationBuilder()

org_data = {
    "brainsait_id": "ORG_KFH_001",
    "moh_license": "MOH-12345-2025",
    "commercial_registration": "1010123456",
    "name_en": "King Faisal Specialist Hospital",
    "name_ar": "مستشفى الملك فيصل التخصصي",
    "phone": "+966114647272",
    "email": "info@kfshrc.edu.sa",
    "website": "https://www.kfshrc.edu.sa",
    "address": {
        "text_ar": "الرياض، المملكة العربية السعودية",
        "street": "Zahrawi Street, Al Maather",
        "city": "Riyadh",
        "province": "Riyadh Province",
        "postal_code": "11211"
    }
}

org_resource = org_builder.create_healthcare_organization(org_data)
```

---

## 4.4 Coverage Resource Implementation | تطبيق مورد التغطية

### Insurance Coverage Resource | مورد التغطية التأمينية

```python
from fhir.resources.coverage import Coverage
from fhir.resources.period import Period
from fhir.resources.reference import Reference

class InsuranceCoverageBuilder:
    def create_insurance_coverage(self, coverage_data):
        """Create FHIR Coverage resource for insurance"""
        
        # Coverage status
        status = "active" if coverage_data["is_active"] else "cancelled"
        
        # Coverage type
        coverage_type = CodeableConcept(
            coding=[
                Coding(
                    system="http://nphies.sa/terminology/coverage-type",
                    code=coverage_data["coverage_type"],
                    display=self.get_coverage_type_display(coverage_data["coverage_type"])
                )
            ]
        )
        
        # Coverage period
        period = Period(
            start=coverage_data["start_date"],
            end=coverage_data["end_date"]
        )
        
        # Subscriber and beneficiary references
        subscriber_ref = Reference(reference=f"Patient/{coverage_data['subscriber_id']}")
        beneficiary_ref = Reference(reference=f"Patient/{coverage_data['beneficiary_id']}")
        
        # Payor (insurance company)
        payor = [Reference(reference=f"Organization/{coverage_data['insurance_company_id']}")]
        
        # Coverage class (plan details)
        coverage_class = []
        if coverage_data.get("plan_code"):
            coverage_class.append({
                "type": CodeableConcept(
                    coding=[
                        Coding(
                            system="http://nphies.sa/terminology/coverage-class",
                            code="plan",
                            display="Plan"
                        )
                    ]
                ),
                "value": coverage_data["plan_code"],
                "name": coverage_data.get("plan_name", "")
            })
        
        # Create Coverage resource
        coverage = Coverage(
            identifier=[
                Identifier(
                    system="http://nphies.sa/identifier/coverage",
                    value=coverage_data["policy_number"]
                )
            ],
            status=status,
            type=coverage_type,
            subscriber=subscriber_ref,
            beneficiary=beneficiary_ref,
            period=period,
            payor=payor,
            **{"class": coverage_class} if coverage_class else {}
        )
        
        return coverage
    
    def get_coverage_type_display(self, coverage_type):
        """Get coverage type display name"""
        type_map = {
            "EHCPOL": "Employee Healthcare Policy",
            "PUBLICPOL": "Public Healthcare Policy", 
            "DENTPOL": "Dental Policy",
            "VISPOL": "Vision Policy"
        }
        return type_map.get(coverage_type, coverage_type)
```

---

## 4.5 Resource Validation | التحقق من الموارد

### FHIR Validation Framework | إطار التحقق من FHIR

```python
import json
from fhir.resources.patient import Patient
from fhir.resources.organization import Organization
from fhir.resources.coverage import Coverage

class NPHIESResourceValidator:
    def __init__(self):
        self.validation_rules = self.load_nphies_validation_rules()
        self.errors = []
        self.warnings = []
    
    def validate_resource(self, resource_json, resource_type):
        """Validate FHIR resource against NPHIES profiles"""
        self.errors = []
        self.warnings = []
        
        try:
            # Parse resource using FHIR library
            if resource_type == "Patient":
                resource = Patient.parse_obj(resource_json)
                self.validate_patient_resource(resource)
            elif resource_type == "Organization":
                resource = Organization.parse_obj(resource_json)
                self.validate_organization_resource(resource)
            elif resource_type == "Coverage":
                resource = Coverage.parse_obj(resource_json)
                self.validate_coverage_resource(resource)
            else:
                self.errors.append(f"Unsupported resource type: {resource_type}")
                return False
            
            # Validate against NPHIES-specific rules
            self.validate_nphies_requirements(resource, resource_type)
            
            return len(self.errors) == 0
            
        except Exception as e:
            self.errors.append(f"Resource parsing failed: {str(e)}")
            return False
    
    def validate_patient_resource(self, patient):
        """Validate Patient resource specific requirements"""
        
        # Check required identifiers
        if not patient.identifier:
            self.errors.append("Patient must have at least one identifier")
        else:
            self.validate_patient_identifiers(patient.identifier)
        
        # Check bilingual names
        if not patient.name:
            self.errors.append("Patient must have at least one name")
        else:
            self.validate_bilingual_names(patient.name)
        
        # Check gender
        if not patient.gender:
            self.errors.append("Patient gender is required")
        
        # Check birth date
        if not patient.birthDate:
            self.errors.append("Patient birth date is required")
    
    def validate_patient_identifiers(self, identifiers):
        """Validate patient identifiers"""
        brainsait_oid_found = False
        national_id_found = False
        
        for identifier in identifiers:
            if identifier.system:
                if "1.3.6.1.4.1.61026.2.1" in identifier.system:
                    brainsait_oid_found = True
                if "national-id" in identifier.system:
                    national_id_found = True
        
        if not brainsait_oid_found:
            self.errors.append("Patient must have BrainSAIT OID identifier")
        
        if not national_id_found:
            self.warnings.append("Patient should have national ID identifier")
    
    def validate_bilingual_names(self, names):
        """Validate bilingual name requirements"""
        has_arabic = False
        has_english = False
        
        for name in names:
            if name.text:
                # Check for Arabic characters
                if any('\u0600' <= char <= '\u06FF' for char in name.text):
                    has_arabic = True
                else:
                    has_english = True
        
        if not has_arabic:
            self.warnings.append("Patient should have Arabic name")
        
        if not has_english:
            self.warnings.append("Patient should have English name")
    
    def validate_nphies_requirements(self, resource, resource_type):
        """Validate NPHIES-specific requirements"""
        
        # Check for required extensions
        if resource_type == "Patient" and hasattr(resource, 'extension'):
            nationality_extension_found = False
            
            if resource.extension:
                for ext in resource.extension:
                    if "nationality" in ext.url:
                        nationality_extension_found = True
                        break
            
            if not nationality_extension_found:
                self.warnings.append("Patient should have nationality extension")
    
    def get_validation_report(self):
        """Generate validation report"""
        return {
            "is_valid": len(self.errors) == 0,
            "errors": self.errors,
            "warnings": self.warnings,
            "error_count": len(self.errors),
            "warning_count": len(self.warnings)
        }
    
    def load_nphies_validation_rules(self):
        """Load NPHIES-specific validation rules"""
        # This would load from configuration or external source
        return {
            "required_extensions": {
                "Patient": ["nationality"],
                "Organization": ["facility-type"],
                "Coverage": ["coverage-class"]
            },
            "required_identifiers": {
                "Patient": ["brainsait-oid", "national-id"],
                "Organization": ["brainsait-oid", "moh-license"]
            }
        }

# Usage Example
validator = NPHIESResourceValidator()

# Validate patient resource
patient_json = {
    "resourceType": "Patient",
    "id": "patient-001",
    # ... patient data
}

is_valid = validator.validate_resource(patient_json, "Patient")
report = validator.get_validation_report()

print(f"Validation Result: {'PASSED' if is_valid else 'FAILED'}")
print(f"Errors: {report['error_count']}")
print(f"Warnings: {report['warning_count']}")

for error in report['errors']:
    print(f"ERROR: {error}")

for warning in report['warnings']:
    print(f"WARNING: {warning}")
```

---

## Assessment Questions | أسئلة التقييم

### Practical Exercise | التمرين العملي

**Create a complete FHIR Patient resource for a Saudi patient with the following details:**

أنشئ مورد FHIR Patient كامل لمريض سعودي بالتفاصيل التالية:

- National ID: 1234567890 | الهوية الوطنية
- Name (Arabic): أحمد محمد الخالد | الاسم بالعربية
- Name (English): Ahmed Mohammed Al-Khalid | الاسم بالإنجليزية
- Gender: Male | الجنس: ذكر
- Birth Date: 1990-05-20 | تاريخ الميلاد
- Phone: +966501234567 | الهاتف
- Nationality: Saudi | الجنسية: سعودي

### Technical Questions | الأسئلة التقنية

1. **Explain the BrainSAIT OID namespace structure and its implementation in FHIR resources.**
   اشرح هيكل مساحة اسم BrainSAIT OID وتطبيقها في موارد FHIR.

2. **How do you validate FHIR resources against NPHIES-specific profiles?**
   كيف تتحقق من موارد FHIR مقابل ملفات NPHIES المحددة؟

3. **What are the mandatory extensions for Saudi Patient resources in NPHIES?**
   ما هي الامتدادات الإجبارية لموارد المريض السعودي في NPHIES؟
