# Ethical, Legal & Professional Considerations — LocalLens

## 1. Ethical & Professional Risk Matrix

| Mandatory Area | Specific Risk in LocalLens | How LocalLens Mitigates the Risk |
| :--- | :--- | :--- |
| **1. Privacy & Consent** | Uploaded street photos may accidentally capture bystanders' faces, vehicle license plates, or private residential interiors. Collecting citizen profiles could also expose complainants to retaliation. | **Data Minimization:** LocalLens requires **zero citizen accounts** and collects no names, phone numbers, or emails from residents. Clear UI guidance instructs users to photograph only public infrastructure and avoid capturing personal faces or sensitive details. |
| **2. Security** | Unauthorized users could tamper with issue statuses, delete legitimate complaints, upload oversized payloads, or exploit exposed API credentials in a public GitHub repository. | **Defense-in-Depth Access Control:** Supabase PostgreSQL **Row-Level Security (RLS)** strictly limits anonymous users to `SELECT` and `INSERT`, reserving `UPDATE` and `DELETE` exclusively for authenticated Municipal Admins (`auth.users`). Only the public `anon` key is used client-side, while `service_role` secrets are excluded from GitHub. |
| **3. Fairness & Accessibility** | An English-only interface or complex desktop form would exclude non-English-speaking residents and mobile-first citizens from reporting neighborhood problems. | **Inclusive Multilingual & Responsive Design:** Built-in client-side i18n switcher supports **English, Hindi, and Kannada** seamlessly. High-contrast Tailwind CSS components ensure readability and mobile usability across low- and high-end devices. |
| **4. Intellectual Property (IP)** | Unattributed use of third-party frontend frameworks/SDKs or unclear ownership of resident-uploaded photographs could create licensing conflicts. | **Open-Source Attribution & User Content Terms:** Properly attributes open-source dependencies (**Tailwind CSS** via CDN and **Supabase JS SDK** under MIT/Apache licenses). User-submitted photos are scoped strictly to civic issue verification within the public `issue-images` bucket. |
| **5. Accuracy & Safety** | Citizens might mistakenly report life-threatening emergencies (fires, medical crises, live downed wires) expecting immediate rescue, or submit fake/spam reports that distort municipal priorities. | **Safety Guardrails & Moderation:** A prominent top disclaimer banner directs citizens to dial **112** for emergencies. Client-side validation restricts image uploads to **less than 5 MB**, and Municipal Admins have `DELETE` moderation privileges to remove spam or false reports. |
| **6. Transparency & Accountability** | Users might assume reports trigger automated GPS dispatch to field crews, or team accountability during development could become unclear. | **Explicit System Boundaries & Role Ownership:** Documentation clearly states current limitations (manual location text rather than automated GPS routing, and manual admin verification). All four team members maintain traceable GitHub commits and Trello task ownership. |

---

## 2. Known System Limitations & Future Safeguards
1. **Manual Location Entry:** Locations are currently entered as text descriptions rather than verified GPS coordinates; future versions should integrate map pin verification and duplicate-report detection.
2. **Manual Photo Moderation:** Image privacy relies on user compliance and post-submission admin review; future iterations can add automated face and license-plate blurring prior to storage upload.
3. **Simulated Municipal Workflow:** In this academic prototype, admin credentials represent municipal officers; production deployment would require role-based municipal department routing and audit logging.

---

## 3. Team Accountability Split (4-Member Engineering Team)
* **Teammate 1 (Lead Implementation & Core Diagrams):** System architecture, Supabase schema/RLS/Storage setup, `src/index.html` & `src/app.js` implementation, DFDs, and Data Dictionary.
* **Teammate 2 (Project Planning & Management):** Trello Kanban board setup (`Backlog / To Do`, `In Progress`, `Review`, `Done`) and `planning/project_plan.md` (WBS, schedule, risk register).
* **Teammate 3 (Requirements & Ethics):** `requirements/srs_summary.md` (problem statement, SDG 9, stakeholders, FR/NFRs) and `report/ethics_and_accountability.md` (6-area ethical risk matrix and limitations).
* **Teammate 4 (Process/UML Modeling & Presentation):** Incremental Process Model diagram, UML Sequence Diagram (normal & greater than 5 MB error flow), and final slide deck (`presentation/LocalLens_CCA.pptx`).