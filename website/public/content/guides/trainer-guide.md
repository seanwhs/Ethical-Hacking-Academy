# Trainer Guide — Ethical Hacking Academy

**Format:** 6-week cohort (one 3-hour session per week) or an intensive 2-day workshop (12 contact hours). **Audience:** working professionals — developers, sysadmins, support engineers moving into security (8–16 learners ideal). **Prerequisites for learners:** comfort with a terminal, basic networking vocabulary, no prior security experience assumed. **Room setup:** projector, learners' laptops with the lab VM pair or (minimum viable) a browser for the SecurityLab console; instructor machine with the full estate (Kali + Metasploitable 2 + DVWA container).

## How to Teach This Course

Every session follows the same rhythm, and the rhythm *is* the pedagogy: (1) open with the chapter's Four Questions on screen and take 60-second learner answers before correcting any; (2) lecture in 12–15 minute blocks, each ending in a checkpoint question; (3) demo — scripted below, rehearse once; (4) lab block from the Companion Workbook with you circulating; (5) close with the Misconception Clinic (below) and the mastery quiz on the portal. Rigor toggles on the portal let mixed-level cohorts self-select depth: announce that *Analytical* is the default track, *Applied* is the hands-on minimum, *Deep-Dive* is for the restless.

**Non-negotiables.** Authorization framing is repeated in every session — not as a legal disclaimer, but as the professional identity of the room. No technique demo ever runs against anything outside the lab ranges. When a learner asks "could you do this to X?", the answer format is always: "yes, and that is exactly why it needs a signature first — here is what the RoE clause looks like."

## 6-Week Timetable (3-hour sessions)

| Week | Book | Session content (minutes) | Labs |
| --- | --- | --- | --- |
| 1 | Ch 1–2 | Four Questions + attacker taxonomy (30) · CIA triad on the whiteboard (20) · **Demo 1.1** (15) · law & RoE clinic (25) · break · crypto primitives (30) · **Demo 2.1** (20) · Lab 1 + Lab 2 block (60) · quiz + close (20) | 1, 2 |
| 2 | Ch 3–4 | OSINT demo-driven lecture (35) · **Demo 3.1** (20) · break · TCP mechanics with packet captures (40) · **Demo 4.1** (25) · Lab 3 start + Lab 4 block (70) · quiz + close (20) | 3, 4 |
| 3 | Ch 5 | Scanner anatomy (30) · **Demo 5.1** (25) · CVSS vector reading drill (20) · break · validation workshop (30) · Lab 5 block (80) · register peer-review (25) | 5 |
| 4 | Ch 6–7 | Kill chain mapping (30) · **Demo 6.1** (20) · break · sniffing mechanics + session flags (35) · **Demo 7.1** (20) · Lab 6 + Lab 7 block (90) · quiz (15) | 6, 7 |
| 5 | Ch 8–9 | Social engineering program design (30) · **Demo 8.1** (15) · break · web mechanics + SQLi + IDOR (45) · **Demo 9.1** (30) · Lab 8 + Lab 9 block (80) · quiz (15) | 8, 9 |
| 6 | Ch 10–12 | Wireless/mobile/IoT/OT survey (30) · cloud + detection (30) · break · **Capstone briefing** (20) · Lab 10 + 11 block (60) · capstone working block (40) · report clinic + debrief (40) | 10, 11, 12 |

**2-day variant:** compress weeks 1–2 into day 1 morning (crypto + law + footprinting lecture only), weeks 2–3 into day 1 afternoon (scanning + vuln analysis with Labs 4–5), weeks 4–5 into day 2 morning (threat vectors with Labs 6–9 selected by cohort interest), and the capstone occupies day 2 afternoon in full. Cut Labs 3, 8, 10 first when time-boxed.

## Demo Scripts (rehearse once; every demo has a failure mode noted)

**Demo 1.1 — The RoE that saved the tester (10 min).** Project the Ch 1 Worked Example. Live-edit one clause badly ("scope: nordlane.sg and related systems"), let the room catch the ambiguity, fix it. *Failure mode:* room says nothing — pre-arm one learner by asking them to play the client's lawyer.

**Demo 2.1 — Entropy honesty (15 min).** SecurityLab Entropy Auditor: score `P@ssw0rd1`, then `tide-cellar-vendor-mint`, then a learner-suggested password. Show the pattern-warning firing. Then Hash Lab: `abc` → `abd`, avalanche count live. *Failure mode:* browser cached an old bundle — hard-refresh before class.

**Demo 3.1 — The silent profile (15 min).** Build 5 facts about Nordlane from the sample dataset in under 5 minutes, narrating source/date/confidence per fact. Then reveal the defensive mirror: the same 5 lines as a leak list. *Failure mode:* internet down — the sample dataset exists precisely for this; say so.

**Demo 4.1 — Three scans, three stories (25 min).** On the lab pair: `-sn`, then `-sS -sV`, then `-sA`. Wireshark open beside nmap the whole time; count packets aloud. Deliberately run the "scan that lied" from Pitfall 4.1 against the rate-limited host and rescue it live. *Failure mode:* VM network bridged to the real LAN by a learner — check isolation *on their machine* at session start; make it a ritual.

**Demo 5.1 — The false positive autopsy (20 min).** Open the sample scan export; find the nginx banner trap; validate against the dataset's package list; rewrite the finding honestly. Timebox visibly — validation should look *fast*, because it is.

**Demo 6.1 — Kill chain on the whiteboard (15 min).** Learners place the EDR sample events on the printed kill-chain figure; you draw the blocking control at the earliest stage. Then Lab 6's hash bench results, read as policy.

**Demo 7.1 — Six checks in ten minutes (15 min).** Run the Lab 7 audit live against the demo app; every check outputs pass-or-finding. End on the corrected `Set-Cookie` line.

**Demo 8.1 — Lure autopsy (10 min).** Analyze the sample phish specimens; annotate the tells. Never demonstrate live lure-sending to the room; the simulation kit is *designed*, not fired, in class.

**Demo 9.1 — Injection and the fix (25 min).** DVWA SQLi low → evidence pair; fix to parameterized; same payload → structured rejection. Then the IDOR sweep. End on Pitfall 9.1: the blocklist "fix" that isn't. *Failure mode:* DVWA container down — restart command is in the Troubleshooting Matrix below.

**Capstone briefing (Week 6).** Read the rubric aloud, line by line. Show the two-paragraph "reproducible beats spectacular" story from Ch 12. Release the estate, start the clock, circulate.

## Misconception Clinic (close every session with 2–3, taken from the chapter pages)

Read the myth aloud; ask who believed it (hands, no shame — you believed them too once); give the one-sentence correction; name the chapter section it lives in. The recurring six: "SYN scans are invisible" (Ch 4); "clean scan = secure" (Ch 5); "antivirus = anti-malware strategy" (Ch 6); "internal networks are safe" (Ch 7, 9); "awareness training ends phishing" (Ch 8); "the cloud provider keeps us secure" (Ch 11).

## Troubleshooting Matrix

| Symptom | Likely cause | Fix (time) |
| --- | --- | --- |
| Learner's nmap shows no hosts | VM network bridged to real LAN, or host-only adapter not on 10.0.5.0/24 | VirtualBox/VMware network settings → host-only (5 min) |
| `npm ci` fails in SecurityLab | Node < 22 or lockfile drift | `node --version`; re-sync lockfile from repo (3 min) |
| DVWA container won't serve | Port conflict on 80 or container exited | `docker ps -a`; remap to 8080, update lab URL (5 min) |
| Sandbox banner "won't go away" | Storage partitioned in iframe — expected behavior | Explain; state clears on reload only in persistent mode (1 min, teachable moment) |
| Metasploitable session lost after reboot | IP changed (DHCP) | Ping sweep first (`-sn`); it is also a lesson in Lab 4 (2 min) |
| Hash bench "cracked instantly" | Wordlist contained the plaintext (of course) | That is the lesson: dictionary space first; show the wordlist line (2 min) |
| Learner scanned something out of scope | RoE not read; terminal history proves it | Stop. Log it as a conduct event, re-read RoE clauses, continue — the document worked as designed (10 min, no shaming) |
| Quiz scores clustered below 60% | Pacing overran lecture blocks | Cut next session's second demo; the checkpoint questions diagnose which block (5 min review) |

## Assessment and Rubric Handling

Grades come from Lab deliverables (50% weight across Labs 1–11), the Capstone (40%), and portal mastery quizzes (10%). Use the workbook's rubric verbatim — it mirrors the capstone rubric on purpose, so the course's grading language never changes. Peer review before self-scoring in Lab 12 is mandatory: the calibration conversation *is* the learning. Keep the last 20 minutes of the final session for the action plan in the Student Guide — every learner leaves with three written next steps and one accountability partner from the room.

## About the Author

Sean Wong is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified Technical Trainer based in Singapore. He works at the intersection of agentic AI engineering and cybersecurity operations, designing secure, AI-augmented systems for high-stakes environments. Through training in Singapore and regulated industries, he helps engineers and technical leaders move from experimental AI pilots to resilient production systems.
