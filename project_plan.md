# Project Plan: LocalLens – CivicTech & Smart Digital Infrastructure

**Course:** Software Engineering (CCA)  
**UN SDG Alignment:** SDG 9 – Industry, Innovation, and Infrastructure  
**Process Model:** Incremental Process Model (3 Increments)  
**Project Management Tool:** Trello (`LocalLens – Software Engineering CCA`)

---

## 1. Work Breakdown Structure (WBS)

```text
1.0 LocalLens Software Engineering Project
├── 1.1 Project Initiation & Planning
│   ├── 1.1.1 Problem Identification & UN SDG 9 Mapping
│   ├── 1.1.2 Process Model Selection (Incremental Model)
│   ├── 1.1.3 Work Breakdown Structure (WBS) & Gantt Schedule
│   ├── 1.1.4 Risk Identification & Mitigation Register
│   └── 1.1.5 Trello Kanban Board Setup & Task Allocation
│
├── 1.2 Requirements & System Design
│   ├── 1.2.1 Software Requirements Specification (FR & NFR)
│   ├── 1.2.2 3-Tier System Architecture Design
│   ├── 1.2.3 Data Flow Diagrams (DFD Level 0, Level 1, Level 2)
│   ├── 1.2.4 Database Schema & Data Dictionary (PostgreSQL + Storage)
│   └── 1.2.5 UML Sequence & Incremental Process Diagrams
│
├── 1.3 Iterative Implementation (Incremental Model)
│   ├── 1.3.1 Increment 1: Resident Reporting & Live Community Feed
│   │   ├── Responsive UI Layout (HTML5 + Tailwind CSS)
│   │   ├── Supabase PostgreSQL (`public.issues`) & Storage (`issue-images`) Setup
│   │   └── Public Issue Submission & Live Feed Rendering (`src/app.js`)
│   ├── 1.3.2 Increment 2: Municipal Admin Authentication & Workflow
│   │   ├── Supabase Auth Email/Password Login Integration
│   │   ├── Row-Level Security (RLS) Policy Configuration
│   │   └── Admin Status Updates (`Submitted` → `In Progress` → `Resolved`) & Spam Deletion
│   └── 1.3.3 Increment 3: Multilingual i18n, Filtering & Safety Guardrails
│       ├── Client-Side i18n Switcher (English, Hindi, Kannada)
│       ├── Real-Time Category/Status Filtering & Summary Counters
│       └── Client-Side Image Size Validation (< 5 MB) & Emergency 112 Banner
│
└── 1.4 Ethics, Documentation & Final Delivery
    ├── 1.4.1 Software Engineering Ethics & Accountability Report
    ├── 1.4.2 Final Presentation Deck (`LocalLens_CCA.pptx`)
    └── 1.4.3 End-to-End Integration Testing & Viva Preparation
```

---

## 2. Project Schedule & Gantt Table

| Task ID | Task Name | Owner | Duration | Dependencies | Deliverable / Milestone |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **T1** | Problem Framing, SDG 9 Alignment & SRS Summary | Teammate 3 | 2 Days | None | `requirements/srs_summary.md` |
| **T2** | Trello Board Setup, WBS, Schedule & Risk Register | Teammate 2 | 2 Days | T1 | Live Trello Board + `planning/project_plan.md` |
| **T3** | System Architecture, DFDs (0, 1, 2) & Data Dictionary | Teammate 1 | 2 Days | T1 | **M1: Design Freeze** (`/diagrams`) |
| **T4** | Increment 1: Resident Submission Form, Image Upload & Live Feed | Teammate 1 | 3 Days | T3 | Core Supabase DB + Storage live (`src/`) |
| **T5** | Increment 2: Admin Login (Supabase Auth), RLS & Status Updates | Teammate 1 | 2 Days | T4 | **M2: Core MVP Complete** (Role-based access) |
| **T6** | Increment 3: EN/HI/KN i18n Switcher, Filters & < 5 MB Guardrails | Teammate 1 | 2 Days | T5 | **M3: Feature Complete Build** |
| **T7** | Ethics & Accountability Report (Privacy, Security, Fairness) | Teammate 3 | 2 Days | T5 | `report/ethics_and_accountability.md` |
| **T8** | Incremental Process & UML Sequence Diagrams (`diagrams.net`) | Teammate 4 | 2 Days | T3, T6 | PNG exports in `/diagrams` |
| **T9** | Final CCA Presentation Deck (8–10 Slides) | Teammate 4 | 2 Days | T6, T7, T8 | `presentation/LocalLens_CCA.pptx` |
| **T10** | Full Repo Audit, Cross-Browser Testing & Viva Rehearsal | All Members | 1 Day | T2, T7, T8, T9 | **M4: Final Project Submission** |

### Visual Timeline Overview

```text
Task ID | Phase / Deliverable               | D1 | D2 | D3 | D4 | D5 | D6 | D7 | D8 | D9 | D10 | D11 | D12 |
--------|-----------------------------------|----|----|----|----|----|----|----|----|----|-----|-----|-----|
T1      | SRS & Requirements                | ██ | ██ |    |    |    |    |    |    |    |     |     |     |
T2      | Project Plan & Trello Setup       | ██ | ██ |    |    |    |    |    |    |    |     |     |     |
T3      | Architecture & DFDs (M1)          |    | ██ | ██ |    |    |    |    |    |    |     |     |     |
T4      | Increment 1: Resident Portal      |    |    |    | ██ | ██ | ██ |    |    |    |     |     |     |
T5      | Increment 2: Admin & RLS (M2)     |    |    |    |    |    |    | ██ | ██ |    |     |     |     |
T6      | Increment 3: i18n & Filters (M3)  |    |    |    |    |    |    |    | ██ | ██ |     |     |     |
T7      | Ethics & Accountability Doc       |    |    |    |    |    |    |    | ██ | ██ |     |     |     |
T8      | UML Sequence & Process Diagrams   |    |    |    |    |    |    |    |    | ██ | ██  |     |     |
T9      | Final PPT Presentation Deck       |    |    |    |    |    |    |    |    |    | ██  | ██  |     |
T10     | Repo Audit & Viva Rehearsal (M4)  |    |    |    |    |    |    |    |    |    |     |     | ██  |
```

---

## 3. Risk Register & Mitigation Plan

| Risk ID | Risk Description | Category | Likelihood | Impact | Mitigation & Contingency Strategy |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **R1** | **Supabase Anon API Key Exposure in Frontend JS:** Because `app.js` runs in the browser, the public `anon` key is visible in client source code, risking unauthorized database modification. | Security | High | High | Enabled strict PostgreSQL **Row-Level Security (RLS)** on `public.issues`. Anonymous users are restricted strictly to `SELECT` and `INSERT`; `UPDATE` and `DELETE` require an authenticated Municipal Admin JWT token. |
| **R2** | **Spam, Fake Reports & Oversized File Uploads:** Open anonymous reporting without login lowers friction for citizens, but exposes the feed to spam submissions or large media files exhausting Supabase Storage. | Operational / Data | Medium | Medium | Enforced client-side file size validation (**< 5 MB** limit) and MIME type checks (`image/*`) before upload, paired with an Admin **Delete** action to purge spam entries immediately. |
| **R3** | **Misuse for Life-Threatening Emergencies:** Residents might submit urgent hazards (e.g., live fallen power lines, major gas leaks, fires) instead of contacting emergency responders. | Safety / Ethical | Low | High | Added a prominent, high-contrast **Non-Emergency Disclaimer Banner** at the top of the UI instructing citizens to call **112** immediately for life-threatening emergencies. |
| **R4** | **Scope Creep During Short CCA Timeline:** Adding complex features (e.g., interactive GIS heatmaps, SMS OTP login, automated ML image classification) could delay core stability. | Schedule | Medium | Medium | Adopted the **Incremental Process Model**, locking core CRUD + Admin workflow in Increments 1–2 before adding high-value enhancements (EN/HI/KN i18n and filters) in Increment 3. |
| **R5** | **Unstable Wi-Fi / Internet Failure During Live Viva Demo:** Live calls to Supabase cloud endpoints could stall or fail if classroom network connectivity drops during evaluation. | Technical / Demo | Medium | High | Pre-populated the Supabase database with realistic sample civic issues and images beforehand, and prepared a local offline backup recording/screenshots of end-to-end submission and admin login flows. |