# NPHIES Stakeholder Course - Instructor Guide

**Powered by BRAINSAIT برينسايت**

---

## 📚 Course Overview

**Target Audience:** Healthcare insurance stakeholders (payers, providers' leadership, RCM teams, HIT/IT leads, compliance officers)  
**Duration:** 8-16 hours (1-day or 2-day formats)  
**Languages:** Arabic/English bilingual  
**Delivery:** Instructor-led with hands-on exercises

---

## 🎯 Instructor Preparation Checklist

### Pre-Course (1 week before)
- [ ] Review all 4 module content thoroughly
- [ ] Test NPHIES sandbox access (credentials for participants)
- [ ] Prepare participant materials (workbooks, cheat sheets)
- [ ] Set up Moodle course and test quizzes
- [ ] Configure breakout rooms (if virtual) or tables (if in-person)
- [ ] Print RACI templates, KPI dashboards, checklists
- [ ] Prepare case study handouts
- [ ] Test all demo APIs and code examples

### Day Before
- [ ] Send welcome email with pre-work (read Module 1 intro)
- [ ] Test AV equipment and screen sharing
- [ ] Prepare flip charts for exercises
- [ ] Print certificates (blank, to be filled after completion)
- [ ] Confirm catering (if in-person)

### Day Of
- [ ] Arrive 30 min early to set up
- [ ] Test microphone, projector, internet
- [ ] Display welcome slide with WiFi password
- [ ] Prepare sign-in sheet
- [ ] Set up materials table (workbooks, cheat sheets, pens)

---

## 📖 Module-by-Module Facilitation Guide

### Module 1: Stakeholder Essentials (2 hours)

**Learning Objectives:**
- Map stakeholder roles to NPHIES processes
- Identify quick wins for denial prevention
- Understand Vision 2030 impact on NPHIES

**Facilitation Tips:**

**Opening (15 min):**
- Icebreaker: "What's your biggest NPHIES pain point?" (quick poll)
- Overview of course agenda and learning outcomes
- Set expectations: hands-on, safe to ask questions

**Content Delivery (60 min):**
- **Saudi Healthcare Landscape (20 min):**
  - Use stakeholder ecosystem diagram (show on screen)
  - Ask: "Who here has interacted with CCHI?" (show of hands)
  - Share Vision 2030 stats, emphasize digital transformation
  
- **Regulatory Framework (20 min):**
  - Walk through CCHI/MOH/SFDA roles
  - Bilingual slides: alternate Arabic/English every 2-3 slides
  - Real example: Show CCHI unified policy screenshot
  
- **Market Dynamics (20 min):**
  - Discuss Bupa, Tawuniya, Malath market shares
  - Engage participants: "Which insurer is most tech-savvy in your experience?"
  - Highlight quick wins for denial reduction

**RACI Exercise (30 min):**
- Distribute RACI template printouts
- Form groups of 4-5 (mix roles: clinical, billing, IT)
- Instruct: "Fill RACI for Eligibility, Pre-Auth, Claims, Reconciliation"
- Circulate to answer questions
- Debrief: 2-3 groups share their RACI, discuss differences

**Case Study (15 min):**
- Present emergency department scenario (slides)
- Ask: "Where could delays occur?" (pair-share, then class discussion)
- Link back to RACI roles and touchpoints

**Assessment (10 min):**
- Quick quiz on Moodle (5 questions)
- Review answers as a group
- Address misconceptions

**Arabic Language Note:** For bilingual groups, deliver content in English with Arabic slides. For Arabic-only groups, deliver in Arabic with English terminology explained.

---

### Module 2: NPHIES Core Flows (2 hours)

**Learning Objectives:**
- Execute end-to-end NPHIES workflows
- Troubleshoot common API errors
- Calculate and track operational KPIs

**Facilitation Tips:**

**Opening (10 min):**
- Recap Module 1: Quick wins and RACI
- Preview: "Now we'll dive into HOW NPHIES actually works"

**Content Delivery (70 min):**
- **Workflow Overview (15 min):**
  - Walk through swimlane diagram step-by-step
  - Use animation (if available) to show data flow
  - Emphasize: "Eligibility BEFORE service, pre-auth for >SAR 15K"
  
- **Eligibility API (20 min):**
  - Show live demo: Call eligibility API (sandbox)
  - Display request JSON on screen, explain key fields
  - Show response, highlight `inforce: true`, copay amount
  - Common error demo: 403 coverage-not-active
  
- **Pre-Authorization (15 min):**
  - Present pre-auth workflow diagram
  - Real example: Laparoscopic cholecystectomy scenario
  - Discuss SLA benchmarks (4-6h urgent, 24h standard)
  
- **Claims & Adjudication (20 min):**
  - Show ClaimResponse JSON, explain adjudication categories
  - Walk through payment calculation: Submitted → Eligible → Copay → Benefit
  - Use visual: Adjudication flow diagram

**Error Troubleshooting (20 min):**
- Distribute error code reference card
- Interactive activity: "Error Code Jeopardy"
  - Show error message on screen
  - Teams identify error and solution
  - First correct answer gets point
- Review top 10 error codes with fixes

**KPI Framework (20 min):**
- Present KPI dashboard mockup
- Discuss targets: Clean claim rate >92%, Denial rate <8%
- Calculation exercise: "Your hospital submitted 500 claims..." (on slide)
- Participants calculate clean claim rate (use calculators or paper)
- Review correct answer and formula

**Mini-Simulation (15 min):**
- Surgical procedure walkthrough (guided)
- Participants follow along on paper or laptop
- Check eligibility → Pre-auth → Service → Claim → Track status
- Debrief: "What could go wrong at each step?"

**Assessment (15 min):**
- Practical quiz: 4 scenarios on Moodle
- Allow participants to refer to cheat sheet
- Review challenging questions

---

### Module 3: FHIR R4 Essentials (2 hours)

**Learning Objectives:**
- Decode FHIR resources critical to NPHIES
- Map local data to FHIR standards
- Validate resources using tools

**Facilitation Tips:**

**Opening (10 min):**
- Dispel myths: "FHIR is not just for developers!"
- Analogy: "Think of FHIR as a filing cabinet—each drawer is a resource"

**Content Delivery (60 min):**
- **FHIR Fundamentals (15 min):**
  - Show FHIR resource anatomy diagram
  - Explain: resourceType, identifier, references
  - Bilingual emphasis: "Arabic + English names required for Saudis"
  
- **Patient Resource (20 min):**
  - Display Patient JSON on screen
  - Annotate key fields live (circle, highlight)
  - Discuss BrainSAIT OID: `urn:oid:1.3.6.1.4.1.61026.2.1`
  - Extensions: nationality, sponsor type
  
- **Coverage Resource (10 min):**
  - Show Coverage JSON
  - Focus on: status, period, payor, class[plan]
  - Link to eligibility response from Module 2
  
- **Claim & ClaimResponse (15 min):**
  - Walk through Claim structure: diagnosis, items, insurance
  - Show ClaimResponse adjudication
  - Use visual: Payment split diagram (Provider vs. Patient)

**Data Mapping Exercise (30 min):**
- Distribute data mapping template
- Scenario: "Your system has these fields—map to FHIR"
- Participants fill table: Local Field → FHIR Resource → FHIR Path
- Instructor circulates to assist
- Group shares: 2-3 participants show their mappings

**Hands-On: Build Patient Resource (30 min):**
- Provide scenario: Khalid Mohammed Al-Otaibi (details on slide)
- Participants create Patient JSON (laptop or paper)
- Option 1: Use JSON editor (jsoneditoronline.org)
- Option 2: Fill template provided in workbook
- Validate using NPHIES sandbox validator (if time allows)
- Debrief: Common mistakes (missing Arabic name, wrong OID)

**Assessment (20 min):**
- Quiz: 5 questions (field ID, mapping, validation, adjudication, JSON)
- Hands-on grading: Review 3-4 participant Patient JSONs
- Provide feedback on common errors

---

### Module 4: Compliance, KPIs & Operations (2 hours)

**Learning Objectives:**
- Ensure CCHI/MOH compliance
- Design KPI dashboards
- Execute denial prevention and appeals
- Respond to incidents

**Facilitation Tips:**

**Opening (10 min):**
- Recap Modules 1-3: "You've learned WHY, HOW, WHAT—now let's excel!"
- Preview: Compliance, KPIs, and operational playbooks

**Content Delivery (60 min):**
- **Compliance Framework (20 min):**
  - CCHI/MOH/SFDA requirements (use checklist)
  - Data privacy (PDPL): consent, breach notification
  - Audit readiness: 7-year retention, documentation
  - Real story: "Hospital fined SAR 100K for missing audit trail"
  
- **Denial Prevention (20 min):**
  - Top 10 denial reasons (distribute reference card)
  - Prevention strategies for each
  - Appeal workflow diagram
  - Success factors: timeliness, documentation, persistence
  
- **Payment Reconciliation (10 min):**
  - Daily reconciliation process (show flowchart)
  - Variance investigation: partial denials, copay adjustments
  - Tools: Excel template, automated scripts
  
- **Incident Response (10 min):**
  - NPHIES downtime playbook
  - High denial rate incident response
  - Escalation paths

**KPI Dashboard Design (30 min):**
- Activity: "Design Your Dashboard"
- Provide KPI list (clean claim rate, denial rate, DSO, etc.)
- Participants sketch dashboard layout on paper or flipchart
- Include: Metrics, targets, trend charts, action items
- Gallery walk: Display dashboards around room, participants view
- Vote on best design (sticky dots)

**Staff Training Plan (15 min):**
- Discuss training paths by role (admissions, billing, compliance)
- Competency assessment methods
- Participants draft training plan for one role (5 min quick write)
- Share: 2-3 participants read their plans

**Capstone Project Introduction (15 min):**
- Present capstone brief: "90-Day Action Plan"
- Review deliverables: KPI dashboard, denial strategy, training, audit checklist, playbook
- Provide rubric and timeline (if 2-day course: present tomorrow)
- Answer questions

**Assessment (20 min):**
- Quiz: 5 questions on compliance, KPIs, reconciliation
- If 2-day course: Assign capstone as homework for next day

---

## 🎓 2-Day Course Schedule (16 hours)

### Day 1 (9:00 AM - 5:00 PM with breaks)

| Time | Activity | Duration |
|------|----------|----------|
| 09:00-09:30 | Registration, Welcome, Icebreaker | 30 min |
| 09:30-11:30 | Module 1: Stakeholder Essentials | 2 hours |
| 11:30-11:45 | Break ☕ | 15 min |
| 11:45-13:45 | Module 2: NPHIES Core Flows | 2 hours |
| 13:45-14:45 | Lunch Break 🍽️ | 1 hour |
| 14:45-16:45 | Module 3: FHIR R4 Essentials | 2 hours |
| 16:45-17:00 | Break ☕ | 15 min |
| 17:00-18:00 | Module 4 (Part 1): Compliance & Denial Mgmt | 1 hour |
| 18:00 | Day 1 Wrap-Up, Homework: Review Capstone Brief | |

### Day 2 (9:00 AM - 4:00 PM)

| Time | Activity | Duration |
|------|----------|----------|
| 09:00-09:15 | Day 1 Recap, Q&A | 15 min |
| 09:15-11:00 | Module 4 (Part 2): KPIs, Operations, Playbooks | 1h 45m |
| 11:00-11:15 | Break ☕ | 15 min |
| 11:15-12:00 | Capstone Project Work (Individual/Groups) | 45 min |
| 12:00-13:00 | Lunch Break 🍽️ | 1 hour |
| 13:00-15:00 | Capstone Presentations (5-10 min each) | 2 hours |
| 15:00-15:15 | Break ☕ | 15 min |
| 15:15-15:45 | Peer Feedback & Instructor Review | 30 min |
| 15:45-16:00 | Course Evaluation, Certificates, Closing | 15 min |

---

## 💬 Engagement Strategies

### For Virtual Delivery:
- **Polls & Quizzes:** Use Zoom polls or Mentimeter every 20 minutes
- **Breakout Rooms:** 3-4 people for exercises (RACI, data mapping, capstone)
- **Chat Monitoring:** Assign co-facilitator to answer questions in chat
- **Screen Sharing:** Participants share Patient JSON or dashboards
- **Energizers:** 2-minute stretch break every hour

### For In-Person Delivery:
- **Table Groups:** 4-6 people per table, mixed roles
- **Gallery Walks:** Post exercises on walls, participants circulate
- **Role Play:** Pre-auth phone call simulation (admissions → insurer)
- **Flip Charts:** Each group presents on flip chart (RACI, dashboards)
- **Prizes:** Small rewards for quiz winners, best capstone project

### Bilingual Facilitation:
- **Slide Deck:** Alternate Arabic/English slides every 2-3 slides
- **Vocabulary:** Introduce English terms, then Arabic equivalents
- **Q&A:** Accept questions in Arabic or English, answer in both if time allows
- **Materials:** Provide cheat sheets in both languages

---

## 🛠️ Troubleshooting Tips

**Issue: Participants struggling with FHIR JSON**
- Solution: Provide more visual diagrams, use color-coding for fields
- Simplify: Focus on "fields you need to READ" not "how to code it"

**Issue: Mixed technical levels in class**
- Solution: Pair technical and non-technical participants for exercises
- Adjust depth: Skip code examples if audience is less technical

**Issue: Time running short**
- Priority content: Module 1 (RACI), Module 2 (workflows), Module 4 (KPIs)
- Can shorten: Module 3 (FHIR details), some case studies

**Issue: Low energy after lunch**
- Solution: Start post-lunch with energizer or interactive poll
- Switch to hands-on exercise immediately after break

**Issue: Participant asks off-topic question**
- Response: "Great question! Let's discuss during break or I'll follow up via email"
- Capture: Add to "parking lot" flip chart, address at end if time allows

---

## 📊 Assessment & Evaluation

### Formative Assessment (During Course):
- Module quizzes (19 questions total across 4 modules)
- Exercise completion (RACI, mapping, Patient JSON)
- Participation in discussions

### Summative Assessment (End of Course):
- Capstone project (5 deliverables, rubric provided)
- Peer review (2-day course only)
- Instructor evaluation (rubric: 0-20 points per deliverable)

### Course Evaluation (By Participants):
- Post-course survey (Google Form or Moodle)
- Questions:
  1. Relevance to your role (1-5 scale)
  2. Instructor effectiveness (1-5)
  3. Materials quality (1-5)
  4. Most valuable module (open-ended)
  5. Suggested improvements (open-ended)
- Target: >4.0 average rating, >85% would recommend

### Certification Criteria:
- Attend >90% of sessions (7.2h for 8h course, 14.4h for 16h)
- Complete all module quizzes (minimum 70% score)
- Submit capstone project (minimum 60% score)
- Pass final assessment

---

## 📚 Additional Resources for Instructors

**NPHIES Official Resources:**
- Provider Portal: https://nphies.sa/en/pages/providers
- Technical Specs: https://nphies.sa/technical-documentation
- Sandbox Access: Request at support@nphies.sa

**CCHI Resources:**
- Unified Policy: https://www.cchi.gov.sa
- Circulars & Updates: Check quarterly

**BRAINSAIT Support:**
- Instructor Hotline: +966 XX XXX XXXX (for tech issues during class)
- Content Updates: Check quarterly for new examples, updated stats
- Community: Join BRAINSAIT instructor Slack channel

---

## ✅ Post-Course Follow-Up

**Within 24 Hours:**
- [ ] Email certificates to all participants
- [ ] Share course materials (PDFs, cheat sheets, recordings if virtual)
- [ ] Send course evaluation survey link

**Within 1 Week:**
- [ ] Grade capstone projects (if 2-day course)
- [ ] Provide individual feedback to participants
- [ ] Compile evaluation responses, identify improvement areas

**Within 1 Month:**
- [ ] Follow-up email: "How are you applying NPHIES skills?"
- [ ] Offer office hours for advanced questions
- [ ] Invite to NPHIES community forum

**Quarterly:**
- [ ] Update course content with new CCHI circulars, NPHIES features
- [ ] Refresh case studies with recent examples
- [ ] Review participant feedback, implement improvements

---

**Instructor Certification:**  
Instructors must complete BRAINSAIT train-the-trainer program and hold NPHIES operational experience (2+ years in provider or insurer role).

**Questions?** Contact BRAINSAIT برينسايت at support@brainsait.com

---

**Good luck with your course delivery! 🎉**
