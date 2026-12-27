# About This Book

Welcome to **Ethical Hacking: From Footprinting to Fortification**, the main book of the Ethical Hacking Academy series. This book is a complete, self-contained curriculum that takes you from the vocabulary of information security all the way to a full capstone assessment and a professional-grade findings report. It is aligned with the domains of the Certified Ethical Hacker (CEH) body of knowledge, but it is written as a learning journey rather than an exam dump: every concept is introduced through the same four questions — *What is it? Why does it matter? When do you use it? How does it work?* — and every chapter ends in something you can actually do.

**Draft Edition.** This edition is labeled *Draft Edition* on the cover, in the running header, and in the footer of every page. The content is complete and classroom-tested; the label signals that editorial polish, pagination, and cross-references may still change between drafts. Nothing in this book is a placeholder: every lab has steps, every code sample runs as written, and every chapter ends with self-check questions that have verified answers in the Companion Workbook.

## Who This Book Is For

The primary reader is a working professional who is moving into security work: developers who now own the security of the services they build, system and network administrators who have inherited defensive duties, IT support staff moving toward a security analyst role, and students preparing for entry-level security certifications. The secondary reader is the security team lead in a small organization — often in Singapore and the wider Southeast Asian region — who must run an internal assessment program with a small budget and needs a curriculum they can hand to juniors. No prior security experience is assumed, but you should be comfortable installing software, using a command line, and reading basic Python.

## How the Book Is Organized

The twelve chapters are grouped into four phases that mirror both the CEH module sequence and the natural rhythm of a real assessment engagement.

| Phase | Chapters | Focus | Suggested pace (6-week cohort) |
| --- | --- | --- | --- |
| Phase I — Foundations | 1–2 | Mindset, law and ethics, cryptographic building blocks | Week 1 |
| Phase II — Recon and Discovery | 3–5 | Footprinting, scanning, enumeration, vulnerability analysis | Weeks 2–3 |
| Phase III — Threat Vectors | 6–10 | System hacking, malware, sniffing, session attacks, social engineering, DoS, web, wireless, mobile, IoT | Weeks 4–5 |
| Phase IV — Defense and Capstone | 11–12 | Cloud, evasion detection, reporting, capstone assessment | Week 6 |

Each chapter follows the same skeleton so that your brain learns the shape of the material:

1. **Learning Objectives** — what you will be able to do, stated as observable actions.
2. **The Four Questions** — the core concept unpacked as *What, Why, When, How*.
3. **Core content** — the working knowledge, with figures, tables, and runnable examples.
4. **Tools of the Trade** — the specific tools the chapter leans on, with FOSS licensing notes.
5. **Pitfall Trap Lab** — a deliberately broken scenario you must diagnose; one per phase.
6. **Rigor Tracks** — the same topic at three depths: *Applied (Simulation)*, *Analytical (Standard)*, and *Deep-Dive (Formal)*.
7. **Common Misconceptions** — the mistakes we see most often in class, corrected.
8. **Self-Check** — five questions whose scored versions live in the portal's Mastery Tracker.

## Lab Safety and Legality

Everything in this book operates on a private lab that you own. The default lab network uses the reserved address ranges 10.0.5.0/24 and 192.168.56.0/24, which are never routed on the public internet. Before you run any command in this book, confirm three things: the machine you are testing is yours or explicitly delegated to you in writing; the network you are testing from is isolated from production; and the techniques are permitted under the laws of your jurisdiction. In Singapore, the Computer Misuse Act 1993 (as amended) criminalizes unauthorized access to and interference with computer material; equivalents exist in nearly every jurisdiction, such as the Computer Fraud and Abuse Act in the United States and the Computer Misuse Act 1990 in the United Kingdom. Authorization is what separates an ethical hacker from a criminal — not skill, and not intent.

:::keyconcept
**Key Concept — Authorization first.** An ethical hacker is a person who has (1) explicit, written authorization from the system owner, (2) a defined scope and time window, (3) an agreed way to stop immediately, and (4) a commitment to report everything found. Remove any one of the four and the activity is no longer ethical hacking, whatever the skill level involved.
:::

## Your Lab Kit

All software used in this book is free and open-source. The reference stack is Kali Linux (or any Debian-based distribution) as the attacker workstation, Metasploitable 2 and a DVWA container as deliberately vulnerable targets, and the book's own reference application — the **SecurityLab console** — for the browser-based labs. The SecurityLab console ships with this repository and runs entirely client-side: a hash workbench, a password entropy auditor, a classical cipher playground, a subnet calculator, and a log analyzer. It exists so that every reader can complete every analytical lab even before a virtual machine lab is available.

## Conventions

Commands you type into a terminal look like this:

```bash
nmap -sn 10.0.5.0/24
```

Output and file contents are shown in monospaced blocks. **Bold** marks terms defined at first use. Callout boxes carry the following meanings:

| Box | Meaning |
| --- | --- |
| Key Concept | The one idea the chapter must not let you forget |
| Pitfall Trap | A realistic mistake scenario for you to diagnose |
| Rigor Track | The same topic at Applied / Analytical / Deep-Dive depth |
| Misconception | A myth we actively correct in class |

Figures marked *illustrative sample data* show synthetic numbers created for teaching; they are not measurements of any real system. Everything else — entropy curves, protocol behavior, timing logic — is computed or verifiable, and the Companion Workbook shows the verification steps.

## About the Author

Sean Wong is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified Technical Trainer based in Singapore. He works at the intersection of agentic AI engineering and cybersecurity operations, designing secure, AI-augmented systems for high-stakes environments. Through training in Singapore and regulated industries, he helps engineers and technical leaders move from experimental AI pilots to resilient production systems.
