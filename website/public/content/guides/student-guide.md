# Student Guide — Ethical Hacking Academy

Welcome to the course. This guide is your companion for the next six weeks (or the two-day intensive): what to prepare before session one, what each week demands of you, the checkpoints that tell you whether you are on track, the glossary you will keep returning to, and the action plan you leave with. Keep it open during every session.

## Before Session 1 — Preparation Checklist

Complete every line; the first session assumes all of it.

1. **Terminal comfort:** you can navigate directories, run commands with flags, and read basic error output. If not, spend an evening with any command-line tutorial before the course — Session 1 will not slow down for this.
2. **Install the lab pair:** VirtualBox (FOSS) or your preferred hypervisor; import Kali Linux and Metasploitable 2; attach both to a **host-only** network. Verify isolation: from Kali, `ping 8.8.8.8` should fail.
3. **Minimum viable path (no VMs yet):** install Node.js 22 LTS and run the SecurityLab console from the course repository (`cd app && npm ci && npm run dev`). All analytical labs work in the browser console alone.
4. **Accounts:** create your portal account; you will find the Mastery Tracker, quizzes, and the reader there.
5. **Read:** the main book's front matter and Chapter 1 sections "The Four Questions" and "Law, Ethics, and the Singapore Context". Come with one question written down — you will be asked for it.
6. **Bring:** a laptop with 25 GB free disk, a lab journal file (markdown, any FOSS editor), and the one question.

## Weekly Flow and What Each Week Asks of You

**Week 1 — Mindset and crypto foundations.** You will leave able to explain the CIA triad with concrete controls, write a one-page Rules of Engagement, and argue why `sha256(password)` is not password storage. Labs 1–2. Checkpoint: *without notes, name the four things that make testing ethical, and the two properties a password store needs beyond hashing.*

**Week 2 — Recon and scanning.** Footprinting (passive first), the TCP mechanics behind every scan type, enumeration basics. Labs 3–4. Checkpoint: *your scan dossier reproduces exactly, and you can explain why a filtered port and a closed port look identical to the wrong scan.*

**Week 3 — Vulnerability analysis.** CVE/CVSS literacy, scanner anatomy, validation discipline. Lab 5. Checkpoint: *your register contains one caught false positive with evidence, and every finding has all seven elements.*

**Week 4 — System attacks, malware, sniffing, sessions.** The kill chain as a map, defenses at every stage, the six-check session audit. Labs 6–7. Checkpoint: *you can reconstruct the sample EDR timeline and name the earliest blocking control; your six checks each output pass or finding+fix.*

**Week 5 — Social engineering, DoS, web applications.** Simulation program governance, the three DoS layers, injection and access control with fixes you wrote yourself. Labs 8–9. Checkpoint: *your parameterized query survives your own payload, and your IDOR evidence pair shows 200-before, 403-after.*

**Week 6 — Wireless/mobile/IoT/OT, cloud, detection, capstone.** The estate survey, the posture audit loop, and the full capstone under time budget. Labs 10–12. Checkpoint: *the capstone rubric scores you 80+ and your peer agrees within 10 points.*

## How to Study (the honest version)

Do the lab *before* re-reading the chapter — the failed attempts tell you what to read for. Keep the lab journal from day one; the capstone grades evidence discipline, and recreated evidence scores zero. Use the rigor toggles honestly: Applied is your minimum, Analytical is your default, Deep-Dive is for topics you want to own. In quizzes, read the rationales of every wrong answer before re-attempting — the explanations are the curriculum. Form a study pair in week one; explain one topic to each other weekly, because explaining is where gaps surface.

## Labs — What Good Looks Like

Each lab's deliverable is a document, and documents have qualities: **reproducible** (a stranger can re-run your steps), **traceable** (every fact has source and date), **honest** (uncertainty stated, false positives caught), and **actionable** (every finding has an exact fix). The workbook's rubric line at the end of each lab tells you which quality that lab exercises most. When you finish a lab early, spend the surplus time re-running it — the second pass is where speed comes from, and the capstone is a timed exam.

## Glossary (the twenty terms you must own by week six)

**AES** — symmetric cipher standard; fast bulk encryption with a shared key. **Argon2id** — memory-hard password KDF; the correct answer to "how do we store passwords". **ARP spoofing** — lying on the local network to claim another machine's address; intercepted by dynamic ARP inspection. **CI (Confidentiality/Integrity)** plus **A (Availability)** — the triad every incident maps to. **CIDR** — prefix-length notation for IP ranges; your scoping vocabulary. **CSP** — Content-Security-Policy header that blunts XSS impact. **CVSS** — severity scoring vector; severity, not risk. **DMARC** — email anti-spoofing policy for your domain; enforce to `p=reject`. **EDR** — endpoint detection and response; behavioral telemetry, not signatures. **EVIL TWIN** — attacker's clone access point; defeated by 802.1X validation and VPN. **Forward secrecy** — past sessions stay private even if the static key leaks later. **HSTS** — browser-enforced HTTPS-only policy for your domain. **IDOR** — insecure direct object reference; the #1 manual-test finding. **Kill chain** — the seven-stage attack model with a defense at every stage. **KDF** — key derivation function; salt + work factor make cracking expensive. **OSINT** — open-source intelligence; passive footprinting's raw material. **Parameterized query** — the structural fix for injection; parsing before binding. **RoE** — Rules of Engagement; the signed scope, window, contacts, and stop conditions. **SYN scan** — half-open port scan; quieter, not invisible. **Zero day** — a vulnerability without a published fix; why detection matters as much as patching.

## Checkpoints and the Mastery Tracker

The portal's Mastery Tracker records what you have visited, which labs you have marked complete, and your quiz scores, with export/import for your own records — use the export after week 3 as a backup habit. The quizzes are formative: wrong answers with read rationales are the fastest learning event in the course. Retake them; the tracker keeps your best score and your trend.

## Action Plan (complete this in the final session)

Write three next steps, dated, with an accountability partner from your cohort. Proven templates: **(1) The home lab upgrade** — add one new vulnerable-by-design target (Juice Shop container) and run the full capstone cycle against it within 30 days. **(2) The workplace scan** — take the Chapter 3 self-footprint checklist to your own organization's marketing/site owner and close one finding within 60 days. **(3) The certification runway** — pick your next certification from Chapter 12's ladder, book the exam date, and schedule two study blocks per week with your partner. Then keep the lab running: it is the portfolio that makes the next opportunity say yes.

## About the Author

Sean Wong is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified Technical Trainer based in Singapore. He works at the intersection of agentic AI engineering and cybersecurity operations, designing secure, AI-augmented systems for high-stakes environments. Through training in Singapore and regulated industries, he helps engineers and technical leaders move from experimental AI pilots to resilient production systems.
