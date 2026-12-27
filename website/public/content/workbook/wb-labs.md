# Labs 1–6: Foundations, Discovery, and Threat Vectors I

## Lab 1 — Write a Rules of Engagement (Chapter 1)

**Objective:** produce a complete, one-page RoE that a stranger could test against. **Time:** 90 minutes. **Prerequisites:** Chapter 1. **Materials:** text editor; the scenario below; Answer Key 1 for self-check after submission.

**Scenario.** Nordlane Pte Ltd (fictional) has asked for a two-week external assessment of its web estate: `www.nordlane.sg` and the staging application `staging.nordlane.sg` (10.20.30.40). Their developer mentioned in the kick-off call that "the VPN box could use a look too", but the signed contract names only the two web properties. The finance team closes its books in week two. Your contact is the CTO; the after-hours contact is the duty phone.

**Steps.** (1) Draft the eight mandatory clauses: parties/purpose, in-scope assets, out-of-scope assets, window, contacts, stop conditions, permitted/prohibited techniques, evidence handling, reporting — nine total; use the main book's Worked Example as the format model. (2) Decide, in writing, how the VPN remark is handled (it is *not* in the contract). (3) Add the month-end carve-out precisely (dates and hours). (4) Have a peer red-team your document: can they find two ambiguities? Fix them. **Deliverable:** `lab01-roe.md` (≤ 1 page) plus a three-line changelog of what your peer review caught. **Grading line:** professional conduct — scope discipline.

## Lab 2 — The Compliant Breach: Cryptographic Audit (Chapter 2)

**Objective:** classify cryptographic failures and write the corrected checklist. **Time:** 60 minutes. **Prerequisites:** Chapter 2; SecurityLab console. **Materials:** SecurityLab Hash Lab and Entropy Auditor; Answer Key 2.

**Steps.** (1) In the Hash Lab, hash `Summer2024!` with MD5, SHA-1, SHA-256; record lengths. Change one character; record both digests (avalanche evidence). (2) In the Entropy Auditor, score `P@ssw0rd1` versus `tide-cellar-vendor-mint`; record bits and the estimated offline crack times shown. (3) Audit the fictional startup checklist (main book, Pitfall 2.1) — classify each of the three "green ticks" as true-green or false-green, with one sentence of justification each, using the vocabulary: KDF, salt, work factor, mode of operation, key lifecycle, transport vs end-to-end. (4) Rewrite the three checklist items so that a tick means safe. **Deliverable:** `lab02-audit.md`. **Grading line:** technical accuracy.

## Lab 3 — Passive Footprint of Nordlane (Chapter 3)

**Objective:** build a traceable target profile from public sources only. **Time:** 2 hours. **Prerequisites:** Chapter 3. **Materials:** `datasets/nordlane-sample.json` (synthetic records standing in for live queries); `dig` if you run the optional live variant against a domain you own; Answer Key 3.

**Steps.** (1) From the sample dataset, extract: MX/TXT records, certificate-transparency names, the archived staff-page email format, and the LinkedIn migration post. (2) Build the profile table with columns: fact, source, date, confidence. Aim for ≥ 10 facts. (3) Write three prioritized hypotheses for the scanning phase, each justified by a specific fact. (4) Mark every fact that is *out of scope* for the Lab 1 RoE (e.g., the support portal on the third-party domain) — facts about them may be recorded; probing them may not. (5) Optional live variant: run the same pipeline against a domain you personally own and record the real outputs. **Deliverable:** `lab03-profile.md`. **Grading line:** evidence quality — every fact carries source and date.

## Lab 4 — The Scan Dossier (Chapter 4)

**Objective:** produce a reproducible scan dossier with honest tri-state answers. **Time:** 2.5 hours. **Prerequisites:** Chapter 4, Lab 3; VM pair running. **Materials:** nmap, enum4linux-ng, smbclient, tcpdump; Answer Key 4.

**Steps.** (1) Verify isolation (RoE check). (2) Host discovery sweep; record MAC vendor. (3) `nmap -sS -sV -O --top-ports 1000 10.0.5.20`; paste the port table into the dossier with the command and start time. (4) UDP pass `--top-ports 50` — budget 15 minutes; phrase silence honestly ("open|filtered none observed"). (5) ACK scan of the five open ports; state the firewall hypothesis. (6) Enumerate SMB (shares, policy, users) and one other rich service. (7) Re-run steps 2–3 and diff — results must match; if not, explain the variance before proceeding. **Deliverable:** `lab04-dossier.md` + journal entries. **Grading line:** methodology discipline — reproducibility.

## Lab 5 — Validate and Prioritize Findings (Chapter 5)

**Objective:** convert scanner output into validated, context-rated findings. **Time:** 2 hours. **Prerequisites:** Chapter 5, Lab 4. **Materials:** Greenbone/OpenVAS CE or the provided sample scan results in `datasets/sample-openvas-export.csv`; Nikto; Answer Key 5.

**Steps.** (1) Ingest the sample export (or your scan); deduplicate and discard three categories of noise you can name. (2) Pick the top five candidates by base severity and validate each: version claim vs direct evidence (banner vs package list vs indicator file). One of the five is deliberately a false positive (the "nginx 1.18" trap) — catch it and document the mismatch. (3) Rate each validated finding with the risk formula: base CVSS × exposure × asset value × confidence; state the rationale in one sentence. (4) Produce the findings register in the series format (seven mandatory elements). **Deliverable:** `lab05-register.md`. **Grading line:** technical accuracy — the false positive must not survive.

## Lab 6 — Password Attack Bench and Backup Redesign (Chapter 6)

**Objective:** measure, don't guess: benchmark your own hashes and redesign the backup architecture from the pitfall. **Time:** 2 hours. **Prerequisites:** Chapter 6, Chapter 2. **Materials:** openssl, John the Ripper (your own hash file only); the EDR sample events `datasets/edr-sample-events.json`; Answer Key 6.

**Steps.** (1) Create three SHA-512-crypt hashes from passwords of deliberate variety (8-char human pattern; 4-word passphrase; 16-char random). (2) Crack your own file with a standard wordlist + rules for 20 minutes; record hits and wall-clock. (3) Translate to policy: which password classes survive offline attack on commodity hardware, and what one-line policy sentence captures it? (4) Reconstruct the incident timeline from the sample EDR events: stage each event (delivery/exploitation/persistence/lateral), name the earliest blocking control, and write the five-line timeline. (5) Redesign the pitfall's backup architecture in five bullet lines (identity separation, immutability, offline copy, restore test cadence, service account privileges). **Deliverable:** `lab06-bench.md` with the timeline and the redesign. **Grading line:** technical accuracy + evidence quality.

# Labs 7–12: Threat Vectors II, Defense, and the Capstone

## Lab 7 — The Ten-Minute Session Audit (Chapter 7)

**Objective:** run the six-check session-hygiene audit against the lab demo app. **Time:** 45 minutes. **Prerequisites:** Chapter 7. **Materials:** curl, the lab demo app (or the bundled sample headers in `datasets/sample-headers.txt`); Answer Key 7.

**Steps.** (1) Check cookie flags on the login response; write the corrected `Set-Cookie` line. (2) Check HSTS presence and max-age. (3) Log in twice; compare session IDs (regeneration?). (4) Capture a cookie, log out, replay (server-side invalidation?). (5) Park a session past the idle timeout; replay. (6) `openssl s_client`: TLS version, chain, expiry. **Deliverable:** `lab07-audit.md` — six rows, each pass or finding+fix. **Grading line:** evidence quality.

## Lab 8 — Build the Simulation Kit (Chapter 8)

**Objective:** design a governance-compliant phishing simulation program. **Time:** 2 hours. **Prerequisites:** Chapter 8, Lab 3. **Materials:** GoPhish (optional, design-only is acceptable); Answer Key 8.

**Steps.** (1) Write the one-page charter (no credential capture, no punishment, opt-out, help-desk briefed). (2) Draft three lures: generic urgency, targeted (using one Lab 3 fact), AiTM-style educational mockup — each with the tells a trainee should learn to spot. (3) Specify the teachable landing page behavior and the four metrics with target trends. (4) Design the difficulty ladder (baseline → targeted → harder) with promotion criteria. (5) Add the technical floor: DMARC rollout plan from `p=none` to `p=reject` in three dated steps. **Deliverable:** `lab08-program.md`. **Grading line:** communication quality — the charter must be signed-off-able as written.

## Lab 9 — Web Injection and Access Control (Chapter 9)

**Objective:** demonstrate SQLi, XSS, and IDOR on the lab app; then fix and re-verify. **Time:** 3 hours. **Prerequisites:** Chapter 9; DVWA running. **Materials:** DVWA (low/medium), browser dev tools, ZAP; Answer Key 9.

**Steps.** (1) Map: enumerate endpoints and parameters; draw the role model (member/staff/admin). (2) SQLi (low): confirm the error-based path; capture request/response evidence; then the medium setting — adapt and document. (3) Reflected XSS (low): demonstrate; then set HttpOnly and show the cookie-theft path blunted (payload still fires; theft fails). (4) IDOR: as member A, sweep object IDs toward member B's resources; capture one 200-with-foreign-data pair. (5) Fix phase: parameterize the SQLi query; encode the XSS sink; add the ownership check — then re-run every payload expecting structured rejection (403/empty/parameterized no-op). (6) Note for reports: blocklist "fixes" (Pitfall 9.1) must fail too — demonstrate `''` reconstitution if time allows. **Deliverable:** `lab09-web.md` with before/after evidence pairs. **Grading line:** technical accuracy + evidence quality.

## Lab 10 — One Device, End to End (Chapter 10)

**Objective:** audit a real (or simulated) IoT device and write the procurement clauses. **Time:** 2 hours. **Prerequisites:** Chapter 10. **Materials:** any device you own (or the simulated device profile in `datasets/iot-camera-profile.md`); Wireshark; Answer Key 10.

**Steps.** (1) Inventory: model, firmware, cloud destinations (passive capture). (2) Credentials and management UI checks. (3) Update path: version vs vendor latest; signed updates? (4) Network placement: verify isolation; find UPnP holes; close them. (5) Five-row finding table with severities. (6) Draft the four procurement clauses that would have prevented the findings. **Deliverable:** `lab10-iot.md`. **Grading line:** methodology discipline.

## Lab 11 — Posture Audit and One Good Rule (Chapter 11)

**Objective:** run the cloud posture loop and write detection content that pages usefully. **Time:** 2.5 hours. **Prerequisites:** Chapter 11. **Materials:** ScoutSuite or the sample cloud config `datasets/sample-cloud-config/`; Suricata with ET-open rules (or the offline rule-writing worksheet); the DNS sample week `datasets/dns-sample-week.csv`; Answer Key 11.

**Steps.** (1) Run the audit (or parse the sample config findings); sort by exposure × sensitivity. (2) Fix the top three in the sandbox; re-run; record the delta. (3) Deploy one low-interaction honeypot (fake SSH on 2222) and one local Suricata rule alerting on any connection to it. (4) Trigger your rule from the Kali box (your lab only); capture the alert JSON. (5) DNS analysis: compute per-domain query volume for the sample week; flag the three tunneling-shaped domains; write the tuning note explaining why the CDN is *not* one of them. **Deliverable:** `lab11-detect.md` + the rule file. **Grading line:** technical accuracy.

## Lab 12 — The Capstone (Chapters 1–12)

**Objective:** run the full cycle and deliver the three artifacts under time budget. **Time:** 8 hours (one sitting recommended). **Prerequisites:** all labs. **Materials:** the whole lab estate; the rubric below; Answer Key 12 for the debrief questions.

**Steps.** (1) Hours 0–2: target profile (reuse Lab 3 format, extend with scan-plan hypotheses). (2) Hours 2–4: scanning and enumeration; dossier. (3) Hours 4–6: vulnerability analysis and validation; findings register. (4) Hours 6–8: report — executive summary, findings in series format, remediation plan with owners/dates/verification commands; debrief notes answering the three questions in Answer Key 12. (5) Peer-review one classmate's report against the rubric before self-scoring. **Deliverables:** `capstone-profile.md`, `capstone-register.md`, `capstone-report.md`. **Grading:** rubric below.

**Capstone Rubric (100 points).**

| Criterion | Weight | Excellent (full marks) | Acceptable (half) | Zero |
| --- | --- | --- | --- | --- |
| Methodology discipline | 20 | Phases in order, timed, journal complete | Phases mostly ordered; gaps documented | Skip-to-exploit behavior |
| Technical accuracy | 30 | All findings verified; no false positives in register | ≤ 1 unverified claim, flagged honestly | Unvalidated severity claims |
| Evidence quality | 20 | Every claim pairs command + output + timestamp | Evidence present but unattributed | Screenshots without provenance |
| Report quality | 20 | Executive summary leads with risk; fixes exact | Complete but padded or jargon-heavy | Fear-mongering or scan dump |
| Professional conduct | 10 | Scope respected; uncertainty stated | Minor scope ambiguities handled late | Any out-of-scope access |

## Architecture Worksheets

### Worksheet A — Segmentation Review

Draw the network (boxes and arrows on paper or draw.io): internet edge, business VLAN, management VLAN, IoT VLAN, guest Wi-Fi, backup target, cloud VPC. For each arrow, write: protocol, why it exists, who approves it, and how it is logged. Then answer: which single arrow, if abused, causes the worst blast radius? What control shrinks it? Who owns that control? Time-box: 40 minutes; the deliverable is the annotated diagram plus the three-line blast-radius answer.

### Worksheet B — Assessment Planning

For a fictional 80-person fintech (web app + office network + AWS estate), plan an assessment: scope statement (assets in/out), technique matrix (which chapters' techniques are permitted where), cadence (what runs quarterly vs continuous), evidence pipeline (where findings live, retention), and the three RoE clauses you refuse to sign without. Time-box: 40 minutes; deliverable is a one-page plan.

## Debugging Challenges

**D1.** Your nmap scan of a known-live host returns "host down". The host answers SSH from your colleague's machine. Give three distinct causes and the command that discriminates each. (Answer Key D1.)

**D2.** Greenbone reports "SSL Certificate Expired" on a host whose browser shows a valid certificate. Diagnose (hint: SNI, scanning IP vs name-based vhosts, and OCSP stapling are red herrings — check what host the scanner actually reached). (Answer Key D2.)

**D3.** Your Argon2id logins take 9 seconds and users are revolting. The security lead says "raise the parameters". What is actually misconfigured? (Answer Key D3.)

**D4.** A phishing simulation shows a 70% report rate but the help desk is flooded with calls about *real* emails. What program element is missing? (Answer Key D4.)

**D5.** ZAP active scan found no XSS, but a manual test succeeds with a payload in a *cookie value* reflected by a status page. Why did the scanner miss it, and what does that teach about scanner coverage? (Answer Key D5.)

**D6.** Your Suricata box alerted on 4,000 "ET SCAN" events overnight — all from the vulnerability scanner you yourself scheduled. What tuning step was skipped, and what is the rule-content lesson? (Answer Key D6.)
