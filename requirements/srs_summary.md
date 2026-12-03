# Software Requirements Specification (SRS) Summary — LocalLens

## 1. Problem Statement
Urban residents frequently encounter non-emergency neighborhood infrastructure issues—such as broken streetlights, road potholes, overflowing garbage, and water leaks—but face high friction when reporting them due to fragmented municipal portals, mandatory account sign-ups, language barriers, and zero visibility into whether complaints are acted upon. Municipal teams also lack a lightweight, centralized feed to triage and update resolution statuses transparently.

**LocalLens** solves this by providing an account-free, multilingual civic reporting web application where residents submit geotagged/described complaints with photo evidence in seconds, and authenticated municipal administrators track and update resolution progress in real time.

---

## 2. UN SDG 9 Alignment
* **Goal:** UN Sustainable Development Goal 9 — *Industry, Innovation, and Infrastructure* ("Build resilient infrastructure, promote inclusive and sustainable industrialization and foster innovation").
* **Target 9.1 (Reliable & Resilient Infrastructure):** Enables faster detection and maintenance of essential civic infrastructure (streetlights, roads, sanitation, water supply) through crowdsourced citizen reporting.
* **Target 9.c (Inclusive Digital Access):** Lowers digital barriers by requiring zero citizen registration, loading quickly on mobile browsers, and supporting local languages (**English, Hindi, and Kannada**).

---

## 3. Stakeholders
| Stakeholder | Role & Interaction with LocalLens |
| :--- | :--- |
| **Residents / Citizens (Public Users)** | Unauthenticated public users who submit neighborhood infrastructure complaints, attach optional photo evidence, browse/filter the live community feed, view resolution statistics, and switch UI languages. |
| **Municipal Administrators (Authenticated Staff)** | Authorized civic officials who sign in via Supabase Auth to review incoming reports, transition issue statuses (`Submitted` → `In Progress` → `Resolved`), and remove spam or invalid entries. |
| **Student Engineering Team (4 Members)** | Developers responsible for requirements engineering, incremental full-stack implementation, database security, testing, and documentation. |

---

## 4. Functional Requirements (FR)
* **FR-1 (Account-Free Issue Submission):** The system shall allow any public user to submit an issue report containing a Title, Category, Location, Description, and an optional image attachment without logging in.
* **FR-2 (Image Validation & Cloud Upload):** The system shall validate uploaded photos on the client side to ensure file size is strictly less than 5 MB and upload valid files to the Supabase `issue-images` storage bucket (`<timestamp>-<random>.<ext>`).
* **FR-3 (Live Community Feed & Statistics):** The system shall fetch records from `public.issues` and display all reported issues alongside real-time summary counts (Total, Submitted, In Progress, Resolved).
* **FR-4 (Category & Status Filtering):** The system shall allow users to filter the displayed issue feed by issue category and current resolution status.
* **FR-5 (Multilingual UI Switching — i18n):** The system shall provide a client-side language switcher supporting **English, Hindi, and Kannada** without reloading the page.
* **FR-6 (Emergency Guardrail Banner):** The system shall display a persistent top banner instructing users to dial **112** for life-threatening emergencies instead of submitting a web report.
* **FR-7 (Admin Authentication):** The system shall allow Municipal Admins to log in and log out securely using email and password via Supabase Auth (`auth.users`).
* **FR-8 (Admin Status Management & Moderation):** Authenticated admins shall be able to update an issue's status (`Submitted` → `In Progress` → `Resolved`) and delete spam or invalid reports.

---

## 5. Non-Functional Requirements (NFR)
* **NFR-1 (Security & Access Control):** PostgreSQL Row-Level Security (RLS) shall enforce that unauthenticated users can only execute `SELECT` and `INSERT` on `public.issues`, restricting `UPDATE` and `DELETE` strictly to authenticated admins. Service-role keys must never be committed to version control.
* **NFR-2 (Usability & Accessibility):** The interface shall use responsive Tailwind CSS layouts and high-contrast typography so residents can submit reports easily on both mobile phones and desktop browsers.
* **NFR-3 (Performance & Lightweight Architecture):** Static frontend assets (`index.html`, `app.js`) and client-side i18n shall load rapidly over standard mobile connections without heavy server-side rendering overhead.
* **NFR-4 (Reliability & Data Integrity):** Database defaults (`status = 'Submitted'`, automatic `created_at` timestamps) and client-side input checks shall prevent malformed or incomplete records from entering `public.issues`.
* **NFR-5 (Maintainability):** The codebase shall maintain clean separation between presentation (`index.html`), client logic/translations (`app.js`), and managed backend services (Supabase PostgreSQL, Storage, and Auth).