# CascadeGuard Project Conversation Memory

**Last updated:** Dec 9, 2026
**Purpose:** Reference log of our planning and discussion about the CascadeGuard project
**Note:** This file serves as a conversation log and reference. It does not automatically make the AI "remember" across sessions — each OpenCode execution is fresh. When returning, reference this file and explicitly remind the AI what to focus on.

---

## 📋 Project Overview

**Project:** CascadeGuard — MERN-based microservice failure simulation platform
**Goal:** Model interdependent microservices, inject configurable timeouts/retries/failures, compute request amplification, deadline-budget violations, and capacity overload
**Phase:** MVP planning + implementation roadmap

---

## 🎯 Key Decisions (Resolved & Agreed)

| Decision | Value | When Decided |
| --- | --- | --- |
| **Cloud Budget** | Local development with Kind/minikube; thin AWS demo at end | Dec 9, 2026 |
| **Timeline** | 12 weeks to MVP demo-ready; Phase 2 extends to 20 weeks | Dec 9, 2026 |
| **TypeScript/JS** | TypeScript for frontend; JavaScript for backend | Dec 9, 2026 |
| **MongoDB hosting** | MongoDB Atlas free tier | Dec 9, 2026 |
| **Graph visualization library** | React Flow | Dec 9, 2026 |
| **Infra stack (MVP)** | Terraform → single Ansible → Docker Compose on single EC2 | Dec 9, 2026 |
| **Auth** | JWT + Passport.js (local strategy) with per-user isolation | Dec 9, 2026 |
| **Simulation engine** | Deterministic mathematical core with seed-based reproducibility | Dec 9, 2026 |
| **Experiment schema** | Full MongoDB document with comparison metadata | Dec 9, 2026 |

---

## 📁 Files Created

| File | Path | Lines | Purpose |
| --- | --- | --- | --- |
| **Original planning** | `/home/dante/Documents/DEVOPS PROJECT/CascadeGuard — Planning Phase 1.md` | 244 | Original comprehensive planning document |
| **Improved planning** | `/home/dante/Documents/DEVOPS PROJECT/cascade2.md` | 385 | Improved MVP-focused planning |
| **Conversation memory** | `/home/dante/Documents/DEVOPS PROJECT/conversation_memory.md` | ~200 | This file — reference log |

---

## 🛠️ Technology Stack (MVP)

| Layer | Technology | Key Decisions |
| --- | --- | --- |
| **Frontend** | React + Vite + TypeScript + Tailwind + React Router + React Flow | React Flow chosen for graph visualization |
| **Backend API** | Node.js + Express (JavaScript) | Reduced setup overhead; can migrate to TS later |
| **Database** | MongoDB Atlas (free tier) | Zero ops; DevOps story through infra provisioning |
| **ORM** | Mongoose | Mature, well-documented |
| **Containerization** | Docker | Standard for app and dummy services |
| **Orchestration (MVP)** | Docker Compose on single EC2 | Replaces K8s for MVP; same images upgradeable |
| **IaC** | Terraform | Provisions EC2, SG, remote state (S3 + DynamoDB lock) |
| **Configuration Mgmt** | Ansible (only) | Single playbook replaces Ansible+Puppet+K8s trio |
| **CI/CD** | GitHub Actions: lint/test/build/push → Docker push → deploy | Deployment triggers only on main branch |
| **Monitoring (MVP)** | Basic app metrics display; Nagios deferred to Phase 2 | Core simulation metrics visible |
| **Auth** | JWT + Passport.js (local strategy) | Simple, effective; no secrets in source control |

---

## 📅 Implementation Roadmap (12 Weeks to MVP)

| Week | Focus | Key Deliverables |
| --- | --- | --- |
| **1-2** | Foundation & Auth | Repo setup, TypeScript config, MongoDB Atlas, JWT auth, basic CRUD, Dockerize API |
| **3-4** | Graph & Policy Engine | Dependency Graph Engine (CRUD), Policy Editor UI, dangerous-config detection, React Flow visualization, Docker Compose local setup |
| **5-6** | Simulation Engine | Mathematical core: `computeAmplification()`, `computeDeadlineBudget()`, `computeCapacity()`; seed-based deterministic runs; API endpoints; test against sample scenarios; results storage in MongoDB |
| **7-8** | Experiments & Comparison | Experiment creation API + UI; experiment execution (trigger simulation, store results); side-by-side comparison view; Recharts results charts; comparison metadata in experiment schema |
| **9-10** | Dashboard & Reports | Dashboard layout (metrics/graph/experiments panels); real-time metrics updates; experiment report generation (JSON/download); user project isolation validation |
| **11-12** | Terraform, Ansible, CI & Polish | Terraform: EC2, SG, S3 remote state, DynamoDB lock; Ansible: Docker install, Docker Compose setup, env vars handoff; GitHub Actions: lint → test → build → Docker push → deploy; end-to-end test on EC2; bug squash; performance optimization (<300ms interactions); README, DECISION_LOG.md, architecture docs |
| **Post-MVP (Weeks 13-20)** | Phase 2 Advanced | Kubernetes deployment manifests; Phase 2 live-injection dummy services; Puppet steady-state enforcement; Nagios integration; Experiment PDF export/sharing; Horizontal scaling demo |

---

## ⚠️ Important Caveats

### **Memory Across Sessions**
- This file serves as a **reference log** only
- Each OpenCode execution is **fresh** — no automatic memory persistence
- When returning, **explicitly reference this file** and state what to focus on

### **Security Boundaries**
- **Never share** actual GitHub tokens, AWS keys, or passwords with the AI
- All infrastructure is meant to be set up **in your own accounts**
- The AI can guide, review configs, and help troubleshoot — but you own the accounts

### **Scope Management**
- MVP explicitly deferrs Phase 2 features (live-injection, K8s, Puppet, Nagios, PDF export)
- "Out of scope for MVP" list is strict and enforced
- Weekly scope reviews recommended to prevent creep

---

## 💬 Recent Conversation Highlights

| Topic | Summary |
| --- | --- |
| **Original plan review** | Analyzed 244-line planning document; identified strengths (clear problem statement, separation principles, risk assessment) and areas for improvement (scope reduction, tech decisions, infrastructure simplification) |
| **Critical decisions** | Resolved 5 open questions from original doc: cloud budget, timeline, TS/JS, MongoDB hosting, graph library |
| **Infrastructure simplification** | Reduced from Terraform→Ansible→Puppet→K8s→Nagios to Terraform→single Ansible→Docker Compose on EC2 for MVP |
| **Security boundaries** | Established firm boundary: AI cannot accept credentials; all infrastructure set up in user's own accounts |
| **Roadmap creation** | Detailed 12-week implementation plan with weekly milestones and definition of done criteria |
| **File creation** | Created `cascade2.md` (improved planning) and `conversation_memory.md` (this reference log) |

---

## 🎯 When Returning (How to Restart)

When you come back and want to continue, you can:

1. **Reference this file:** "Continue CascadeGuard work from conversation_memory.md"
2. **State the focus:** "Week 3 focus on Graph & Policy Engine" or "Let's start implementing the simulation engine"
3. **Restate key context:** "We decided on React Flow, MongoDB Atlas, 12-week timeline, local infra"
4. **Check file status:** "What was the status of cascade2.md?" (I'll check and report)

**Example restart message:**
> "Hi, I'm returning to CascadeGuard. Continue from conversation_memory.md, Week 3: implement the Dependency Graph Engine and Policy Editor UI with React Flow. Check the current state of the planning files first."

---

## ✅ Definition of Done (MVP - Reference)

The MVP is "done" when all criteria are met:

- [ ] Service CRUD: Create, edit, delete services with latency/capacity/availability attributes
- [ ] Graph visualization: Interactive dependency graph with React Flow (pan/zoom/select)
- [ ] Policy editor: Configure timeout, retries, backoff, jitter, retryable errors, total deadline per edge
- [ ] Dangerous-config detection: Automatic flagging of retries × services > deadline, no jitter under concurrent load
- [ ] Simulation engine: Deterministic runs with seeded reproducibility; computes amplification, deadline budget, capacity
- [ ] Experiment lifecycle: Create → execute → store results → compare two experiments side by side
- [ ] Dashboard: Metrics charts (amplification, deadline budget, capacity) with <300ms interaction latency
- [ ] Auth: JWT login/register; per-user project isolation (each user sees only their graphs/experiments)
- [ ] Dockerized app: `docker-compose up -d` works locally; all env config via .env
- [ ] Terraform: `terraform init + apply` provisions EC2 with security groups
- [ ] Ansible: `ansible-playbook site.yml` deploys Docker Compose stack to EC2
- [ ] GitHub Actions: CI passes on every push to main; deployment triggers only on main branch
- [ ] Documentation: README, DECISION_LOG.md, API docs, architecture decisions recorded

---

## 📄 File Information

**This file:** `/home/dante/Documents/DEVOPS PROJECT/conversation_memory.md`
**Updated:** Each time we have a significant conversation about CascadeGuard

**Related files:**
- `/home/dante/Documents/DEVOPS PROJECT/CascadeGuard — Planning Phase 1.md` — Original 244-line planning document
- `/home/dante/Documents/DEVOPS PROJECT/cascade2.md` — Improved 385-line MVP-focused planning

---

*Remember: This is a reference log, not a persistent memory system. Each OpenCode session starts fresh. Explicitly reference this file and your intentions when restarting.*
