# NPHIES Stakeholder Cheatsheet (EN/AR)

Core sequence: Eligibility → Pre-Auth → Encounter → Claim → ClaimResponse → Remit.

Key codes:
- Eligibility: CoverageEligibilityRequest/Response
- Claims: Claim/ClaimResponse
- Common HTTP: 200 ok, 400 bad request, 401/403 auth/permission, 422 validation.

AR المختصر:
- التسلسل: أهلية → تفويض مسبق → زيارة → مطالبة → استجابة → تسوية.
- التحقق: الترميز، الهوية (OID)، الفترات، البروفايلات.
