# About This Workbook

This Companion Workbook is the hands-on half of **Ethical Hacking: From Footprinting to Fortification**. Where the main book explains, this workbook makes you do: twelve labs mapped one-to-one onto the twelve chapters, two architecture worksheets, six debugging challenges, the full capstone rubric, and complete worked answer keys for every exercise — including Answer Key A for the main book's self-check questions. Everything runs against the private lab estate defined in the main book (10.0.5.0/24 and 192.168.56.0/24) or against the FOSS SecurityLab console bundled with this repository; no lab in this book ever requires touching a system you do not own.

**Draft Edition**, like the main book: the content is complete and every answer key is filled in, while editorial polish continues between drafts. If a step and an answer key ever disagree, the answer key is graded as correct — and the disagreement itself is worth reporting to your trainer, because troubleshooting your own tools is half the craft.

## How to Use This Workbook

Work each lab in order on your first pass — later labs assume earlier skills and, in several cases, earlier artifacts (the Lab 3 target profile feeds Lab 4's scan plan; Lab 5's register feeds Lab 12's report). Each lab follows the same shape:

- **Objective** — the single capability the lab builds.
- **Time budget** — the realistic clock time for a first pass; add 50% if the environment is new to you.
- **Prerequisites** — chapters and prior labs to complete first.
- **Materials** — exact tools and files; every one is FOSS or bundled.
- **Steps** — the procedure, with checkpoints so you can verify progress before moving on.
- **Deliverable** — the artifact you must produce (a document, a screenshot pair, a diff).
- **Grading line** — the rubric criterion this lab exercises; the same criteria scale up to the capstone.

Keep a **lab journal** from day one: one markdown file per lab, each command you ran with a one-line purpose, every screenshot named by convention (`lab04-step3-open-ports.png`). The capstone grades evidence discipline, and the habit starts here.

## Lab Environment Reference

| Asset | Role | Typical address |
| --- | --- | --- |
| Kali Linux VM (attacker) | Your workstation | 10.0.5.10 |
| Metasploitable 2 VM (target) | Deliberately vulnerable Linux host | 10.0.5.20 |
| DVWA container (target) | Web application lab | http://10.0.5.20/dvwa |
| SecurityLab console (browser) | Hash, entropy, cipher, subnet, log labs | bundled with this repo |
| Sample datasets | Synthetic data cited by the main book | website/public/content/datasets/ |

Set up the network as **host-only or internal** so nothing leaks to your real LAN. Verify isolation before Lab 4: from the Kali VM, `ping 8.8.8.8` should *fail* unless you deliberately attach a NAT interface for package installation.

## Safety Rules for Every Lab

1. Test only the addresses in your RoE — the labs' fictional scope documents exist so you practice scope discipline, not to decorate the page.
2. Capture evidence as you go; recreated evidence is worth zero in the capstone rubric.
3. If a lab step could affect a shared network, stop and re-read the isolation note first.
4. When you finish a lab, write three sentences in the journal: what you did, what surprised you, what you would check first next time. These become your capstone "lessons learned" raw material.

## Grading and Rubrics

Labs are graded against the same five criteria as the capstone, scaled down: methodology discipline, technical accuracy, evidence quality, communication quality, and professional conduct. The full capstone rubric with point allocation is printed at the end of this workbook (Lab 12 section) and should be read before you begin Lab 1 — knowing how the journey is scored changes how you walk it.

## About the Author

Sean Wong is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified Technical Trainer based in Singapore. He works at the intersection of agentic AI engineering and cybersecurity operations, designing secure, AI-augmented systems for high-stakes environments. Through training in Singapore and regulated industries, he helps engineers and technical leaders move from experimental AI pilots to resilient production systems.
