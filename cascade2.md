# CascadeGuard — Phase 2 Planning (Mandatory Tools + Complete Roadmap)

**Dec 9, 2026**

This document represents the improved planning for CascadeGuard, incorporating all **mandatory tools** (Terraform, Ansible, Puppet, Nagios) as required, with a realistic roadmap for a solo B.Tech project. It preserves the core value proposition while properly integrating the full toolchain with clear ownership boundaries and sequencing.

---

## 🎯 1. Critical Decisions (Mandatory Tools Resolved)

| # | Decision | Choice | Rationale | Date |
|---|----------|--------|-----------|------|
| 1 | **Terraform** | Mandatory — infrastructure provisioning | VPC, EC2, SGs, IAM, remote state (S3 + DynamoDB lock); industry-standard IaC; required for reproducible cloud resources | Dec 9, 2026 |
| 2 | **Ansible** | Mandatory — one-time bootstrap & initial deploy | Docker install, Docker Compose setup, initial app deployment, config handoff; runs once after Terraform; idempotent; bridges provisioning to steady-state | Dec 9, 2026 |
| 3 | **Puppet** | Mandatory — steady-state enforcement | Package versions, required services running, baseline OS hardening on long-lived nodes; runs periodically via agent; does NOT deploy the application (Ansible handles that); avoids 3-tool overlap by clear division of labor | Dec 9, 2026 |
| 4 | **Nagios** | Mandatory — host/service monitoring | Host-level checks (CPU, memory, disk), service checks (Docker containers running), alert rules; visibly separate from app simulation metrics; UI panel distinct from dashboard simulation metrics | Dec 9, 2026 |

**Key Principle — Division of Responsibility (from original §7):**
- **Terraform**: Cloud resource provisioning only — VPC, EC2/EKS, security groups, IAM, remote state
- **Ansible**: One-time node bootstrap, Docker/K8s prerequisite install, initial app deployment, config/secrets handoff
- **Puppet**: Ongoing desired-state enforcement on long-lived nodes only — package versions, required services running, baseline OS hardening
- **Nagios**: Host/service-level monitoring and alerting — NOT distributed tracing, NOT app-level amplification/deadline/capacity metrics

**Overlap Prevention:**
- Ansible does NOT do long-term drift enforcement (that's Puppet)
- Puppet does NOT do provisioning or first deploy (that's Terraform + Ansible)
- Nagios does NOT report app-level metrics (those live in MongoDB/the dashboard)
- All four tools documented in DECISION_LOG.md with rationale

---

## 📦 2. MVP Scope (With Mandatory Tools)

| Priority | Feature | Tools Involved | Notes |
| --- | --- | --- | --- |
| **P0** | Service/dependency CRUD + graph visualization | React Flow frontend only | FR-1, FR-2 |
| **P0** | Timeout/retry policy editor with dangerous-config detection | Backend engines only | FR-3, FR-4 |
| **P0** | Deterministic mathematical simulation engine | Backend engines only | FR-5; `computeAmplification()`, `computeDeadlineBudget()`, `computeCapacity()` |
| **P0** | Experiment creation, execution, comparison, stored results | Backend + MongoDB | FR-10, FR-11 |
| **P0** | Dashboard + metrics charts | Backend + Recharts | FR-7, FR-8, FR-9 |
| **P0** | **Dockerized app deployed via Terraform + Ansible** | **Terraform + Ansible** ✅ | Core DevOps pipeline; `terraform apply` + `ansible-playbook` |
| **P0** | JWT auth with per-user project isolation | Auth backend only | FR-13 |
| **P0** | MongoDB Atlas storage for graphs, policies, experiments | Database only | Free tier |
| **P1** | **Pppet steady-state enforcement** | **Puppet** ✅ | Weeks 13-20; package versions, service state on long-lived nodes |
| **P1** | **Nagios host/service monitoring** | **Nagios** ✅ | Weeks 13-20; separate dashboard panel; visibly distinct from simulation metrics |
| **P1** | Phase 2 live-injection mode (deferred) | — | Weeks 13-20; real containerized dummy services on K8s |

**Explicitly out of scope for MVP (strict):**
- K8s cluster with full orchestration (replaced by single EC2 + Docker Compose for MVP, same images upgradeable)
- Puppet application deployment (Ansible handles that)
- Nagios distributed tracing or app-level metrics
- Horizontal scaling demo
- Experiment PDF export (Phase 2)

---

## 🛠️ 3. Technology Stack (Mandatory Tools + Supporting)

| Layer | Technology | Purpose | Mandatory? |
| --- | --- | --- | --- |
| **Frontend** | React + Vite + TypeScript + Tailwind + React Router + React Flow | Graph visualization, dashboard, policy editor | — |
| **Backend API** | Node.js + Express (JavaScript) | API layer, simulation engines, auth | — |
| **Database** | MongoDB Atlas (free tier) | Graph definitions, policies, experiments, results | — |
| **IaC** | **Terraform** ✅ | **Cloud provisioning: VPC, EC2, SGs, IAM, remote state** | **Mandatory** |
| **Configuration Mgmt** | **Ansible** ✅ | **One-time bootstrap: Docker install, Docker Compose setup, initial deploy** | **Mandatory** |
| **Steady-State** | **Puppet** ✅ | **Ongoing enforcement: package versions, service state, OS hardening** | **Mandatory** |
| **Monitoring** | **Nagios** ✅ | **Host/service checks: CPU, memory, disk, container status, alert rules** | **Mandatory** |
| **Containerization** | Docker | Standard for app and dummy services | — |
| **Orchestration (MVP)** | Docker Compose on single EC2 | Same Docker images upgradeable to K8s for Phase 2 | — |
| **CI/CD** | GitHub Actions | lint → test → build → Docker push → deploy (Ansible) | — |
| **Auth** | JWT + Passport.js (local strategy) | Simple, effective; no secrets in source control | — |
| **Graph viz** | React Flow | Purpose-built for node-edge diagrams | — |
| **Charts** | Recharts | Built on D3; responsive; <300ms re-render | — |

---

## 🏗️ 4. Architecture (With All Four Tools)

### A. Infrastructure Workflow (Mermaid — All Four Tools)

```mermaid
flowchart LR
    %% Styles
    classDef terraform fill:#ff6b6b,stroke:#fff,stroke-width:2px;
    classDef ansible fill:#4ecdc4,stroke:#fff,stroke-width:2px;
    classDef puppet fill:#ffe66d,stroke:#fff,stroke-width:2px;
    classDef nagios fill:#1dd100,stroke:#fff,stroke-width:2px;
    classDef infra fill:#7f8c8d,stroke:#fff,stroke-width:2px;
    
    TF[Terraform: VPC/EC2/SG/IAM/remote-state]:::terraform
    ANS[Ansible: Docker install, docker-compose setup, initial deploy]:::ansible
    PUP[Puppet: package versions, service state, OS hardening]:::puppet
    NAG[Nagios: host/service checks, alert rules]:::nagios
    EC2[EC2 instance (t3.micro/small)]:::infra
    DB[(MongoDB Atlas)]:::infra
    
    TF -->|provisions| EC2
    ANS -->|bootstraps| EC2
    PUP -->|periodic enforcement| EC2
    NAG -->|monitors from outside| EC2
    
    EC2 -->|runs| DB
    style TF fill:#ff6b6b
    style ANS fill:#4ecdc4
    style PUP fill:#ffe66d
    style NAG fill:#1dd100
    style EC2 fill:#7f8c8d
    style DB fill:#7f8c8d
```

**Sequencing (MVP):**
1. `terraform apply` → provisions EC2, VPC, S3 remote state, DynamoDB lock
2. `ansible-playbook site.yml` → installs Docker, Docker Compose, pulls images, starts `docker-compose up -d`
3. Puppet agent runs periodically (e.g., via cron or agent loop) → ensures package versions, service states, OS hardening
4. Nagios runs checks → monitors host resources, Docker container status, alerts on failures

### B. Division of Responsibility (Table)

| Tool | Owns | Does NOT own | MVP Scope |
| --- | --- | --- | --- |
| **Terraform** | Cloud resource provisioning: VPC, EC2, security groups, IAM, remote state (S3 + DynamoDB lock) | Package installs, app deploys, drift correction | Provisions the EC2 instance |
| **Ansible** | One-time node bootstrap, Docker/K8s prerequisite install, initial app deployment | Long-term drift enforcement, resource provisioning | Installs Docker, starts Docker Compose stack |
| **Puppet** | Ongoing desired-state enforcement on long-lived nodes (package versions, required services running, baseline OS hardening) | Provisioning, first deploy, app deployment | Runs periodically; ensures Docker/service state |
| **Nagios** | Host/service/infra-level monitoring and alerting | App-level amplification/deadline/capacity metrics, distributed tracing | Basic host checks; separate UI panel |

### C. Request Flow (Simulated Order Request — Mermaid)

```mermaid
sequenceDiagram
    participant GW as API Gateway (modeled)
    participant OS as Order Service (modeled)
    participant PS as Payment Service (modeled, slow)
    participant ENG as Simulation Engine (pure function)
    participant NAG as Nagios (monitoring)
    
    GW->>OS: create order
    OS->>PS: charge (timeout 2s)
    PS--xOS: timeout
    ENG->>ENG: log attempt #1
    OS->>PS: retry 1 (policy configured)
    PS--xOS: timeout
    ENG->>ENG: log attempt #2
    OS->>PS: retry 2 (policy configured)
    PS--xOS: timeout (maxRetries reached)
    ENG->>ENG: computeAmplification(factor=3)
    ENG->>ENG: computeDeadlineBudget(75% consumed)
    ENG->>ENG: computeCapacity(bottleneck=PS)
    Note over GW,OS: Engine logs each attempt -> amplification factor
    NAG->>EC2: host check (CPU < 80%, mem < 80%)
    NAG->>EC2: service check (Docker container running)
    NAG --> UI: alert if check fails
    GW->>API: failure response (3 attempts, 3 downstream requests)
```

---

## 📋 5. Implementation Roadmap (With Mandatory Tools — Complete)

### **Phase 0: Project Initiation (Before Week 1)**

| Task | Owner | Tools | Status | Notes |
| --- | --- | --- | --- | --- |
| **T-0.1** Create repo | You | Git | ⬜ | Add `.gitignore` (node_modules, .env, Docker artifacts) |
| **T-0.2** Set up issue tracker | You | GitHub Projects | ⬜ | Columns: Backlog, In Progress, Ready for Review, Done |
| **T-0.3** Create DECISION_LOG.md | You | — | ⬜ | Document all 4 tool ownership rationale + 10 key decisions |
| **T-0.4** Set up local dev env | You | Node 20, Docker, Terraform CLI, Ansible, Puppet agent, Nagios | ⬜ | Install all 4 tools locally for development testing |
| **T-0.5** Create planning doc | You | — | ✅ | cascade2.md is the living planning document (just rewritten) |

---

### **Phase 1: Weeks 1-2 — Foundation & Infrastructure (Tools: Terraform + Ansible)**

| Week | Task | Tools | Checklist | Deliverable |
| --- | --- | --- | --- | --- |
| **Week 1, Day 1** | **T-1.1** Initialize Terraform configuration | **Terraform** ✅ | ⬜ | `main.tf`: VPC, subnets, security groups; `variables.tf`: env_name, instance_type; `outputs.tf`: instance_ip, ssh_command |
| **Week 1, Day 2** | **T-1.2** Terraform init + plan + apply | **Terraform** ✅ | ⬜ | `terraform init`; `terraform plan` confirms resources; `terraform apply` creates EC2 in user's AWS account; save instance_ip |
| **Week 1, Day 3** | **T-1.3** Set up MongoDB Atlas cluster | MongoDB Atlas | ⬜ | Create free tier M0; get connection string; add to `.env`; test connectivity from local machine |
| **Week 1, Day 4** | **T-1.4** Initialize Ansible inventory | **Ansible** ✅ | ⬜ | `ansible/inventory` file with EC2 public IP; dynamic inventory script optional |
| **Week 1, Day 5** | **T-1.5** Write Ansible playbook (Docker install + docker-compose) | **Ansible** ✅ | ⬜ | `ansible/site.yml`: apt update, docker.io install, docker-compose install, `docker-compose up -d` (dry run locally first) |
| **Week 2, Day 1** | **T-1.6** Terraform + Ansible end-to-end test | **Terraform + Ansible** ✅ | ⬜ | `terraform apply` then `ansible-playbook -i ansible/hosts ansible/site.yml`; verify Docker runs; verify app accessible |
| **Week 2, Day 2** | **T-1.7** Write basic Puppet manifest (ensure Docker package) | **Puppet** ✅ | ⬜ | `manifests/site.pp`: package { 'docker': ensure => installed }; test with `puppet apply --noop` |
| **Week 2, Day 3** | **T-1.8** Write basic Nagios host check | **Nagios** ✅ | ⬜ | `nrpe` or `check_docker` command; configure host in Nagios; test check returns OK |
| **Week 2, Day 4** | **T-1.9** Set up per-user auth (JWT + Passport) | Auth backend | ⬜ | Register/login routes; `{ userId: req.user._id }` isolation on all queries |
| **Week 2, Day 5** | **T-1.10** Week 1-2 demo & retrospect | All 4 tools | ⬜ | Terraform provisioned EC2; Ansible deployed Docker; Puppet manifest test; Nagios check configured; app accessible; user can register |

**Weekly Outcome:** Cloud infrastructure provisioned (Terraform), Docker app deployed (Ansible), baseline state ensured (Puppet initial), monitoring configured (Nagios), authenticated MERN app running on the EC2.

---

### **Phase 2: Weeks 3-4 — Dependency Graph & Policy Engine (No new tools)**

| Week | Task | Checklist | Deliverable |
| --- | --- | --- | --- |
| **Week 3, Day 1** | **T-2.1** Implement Dependency Graph Engine (nodes/edges CRUD) | — | ⬜ | API routes: `GET /api/graph`, `POST /api/graph`, `PUT /api/graph/:id`, `DELETE /api/graph/:id` |
| **Week 3, Day 2** | **T-2.2** Build Policy Editor UI component (React Flow) | React Flow | ⬜ | Graph rendered with React Flow; draggable nodes; connectable edges; property grid for edge config |
| **Week 3, Day 3** | **T-2.3** Implement dangerous-config detection logic | Backend engines | ⬜ | `detectDangerousConfigs(policy, graph)` function; UI displays flags with severity colors |
| **Week 3, Day 4** | **T-2.4** Add edge config editor (timeout, retries, backoff, jitter, deadline) | — | ⬜ | Inline editing per edge; real-time validation; default policy application from Ansible-config'd .env |
| **Week 3, Day 5** | **T-2.5** Connect Graph + Policy to existing auth | Auth backend | ⬜ | Only authenticated user's graphs/policies visible; CRUD restricted to owner |
| **Week 4, Day 1** | **T-2.6** Implement Graph Engine (pure functions for graph ops) | — | ⬜ | `computeDegree()`, `computePath()`, `validateCycle()` as pure functions; unit tested |
| **Week 4, Day 2** | **T-2.7** Test Graph Engine with sample data | — | ⬜ | Unit tests: graph with 3 nodes, 2 edges; cycle detection; degree calculation |
| **Week 4, Day 3** | **T-2.8** Dangerous-config UI integration | — | ⬜ | When policy is saved, auto-detection runs; flags displayed in banner with dismiss option |
| **Week 4, Day 4** | **T-2.8** Docker Compose update (add graph/policy services) | Ansible | ⬜ | Update `docker-compose.yml`; `ansible-playbook` re-deploys with new services |
| **Week 4, Day 5** | **T-2.9** Week 3-4 demo & retrospect | All tools | ⬜ | User can create services, define edges with policy config, see dangerous-config warnings; all deployed via Terraform+Ansible |

**Weekly Outcome:** Interactive dependency graph with policy editing and automatic dangerous-config detection; all data and app deployed via the mandatory toolchain.

---

### **Phase 3: Weeks 5-6 — Simulation Engine (No new tools)**

| Week | Task | Checklist | Deliverable |
| --- | --- | --- | --- |
| **Week 5, Day 1** | **T-3.1** Implement `computeAmplification()` core function | — | ⬜ | Given graph + policy config + scenario; returns `{amplificationFactor, perEdgeAttempts}` |
| **Week 5, Day 2** | **T-3.2** Implement `computeDeadlineBudget()` core function | — | ⬜ | Given graph + policy config + scenario; returns `{deadlineConsumedPct, violations}` |
| **Week 5, Day 3** | **T-3.3** Implement `computeCapacity()` core function | — | ⬜ | Given graph + policy config + scenario; returns `{bottlenecks, utilizationPerService}` |
| **Week 5, Day 4** | **T-3.4** Seed-based deterministic runs | — | ⬜ | Optional `seed` parameter; same seed + same config = identical results; seed stored with experiment |
| **Week 5, Day 5** | **T-3.5** Write unit tests for all 3 core functions | — | ⬜ | Test cases: simple 2-service linear graph, 3-service fan-out, 5-service mesh; edge cases (0 retries, jitter=0, etc.) |
| **Week 5, Day 6** | **T-3.6** API endpoint: `POST /api/simulate` | — | ⬜ | Accepts `{graphId, policyConfig, scenario}`; returns simulation results; stores in MongoDB |
| **Week 5, Day 6** | **T-3.7** Validate math against hand-calculated scenarios | — | ⬜ | Example: 2-service cascade with 2 retries each → expected amplification = 3 (1 original + 2 retries); verify output |
| **Week 6, Day 1** | **T-3.8** Add results storage to MongoDB (experiment doc update) | MongoDB | ⬜ | After simulation, update experiment doc with `results.*` fields |
| **Week 6, Day 2** | **T-3.8** Performance test: 50 services × 1000 simulated requests | — | ⬜ | Must complete in "a few seconds" per FR-49 (non-functional requirement) |
| **Week 6, Day 3** | **T-3.9** Simulation engine Docker integration | Docker | ⬜ | Can run `docker-compose up -d` with all services including sim engine; Ansible playbook handles deploy |
| **Week 6, Day 4** | **T-3.9** Week 5-6 demo & retrospect | All tools | ⬜ | User can run simulation on their graph+policy; results displayed with charts; seed reproducibility verified; all via mandatory toolchain |

**Weekly Outcome:** Deterministic simulation engine working; can run simulations on user-created graphs; results stored and displayable; deployed via existing Ansible/Terraform pipeline.

---

### **Phase 4: Weeks 7-8 — Experiments & Comparison (No new tools)**

| Week | Task | Checklist | Deliverable |
| --- | --- | --- | --- |
| **Week 7, Day 1** | **T-4.1** Implement Experiment creation API + UI | — | ⬜ | Form to name experiment, select graph + policy config; save to MongoDB with `status: "pending"` |
| **Week 7, Day 2** | **T-4.2** Implement Experiment execution (trigger simulation) | — | ⬜ | On click "Run": set status to "running"; call `POST /api/simulate`; poll results endpoint |
| **Week 7, Day 3** | **T-4.3** Side-by-side comparison view | — | ⬜ | Select two experiments; display policy diff (`comparison.policyDiff`); display metrics diff |
| **Week 7, Day 4** | **T-4.4** Results charts (Recharts) | Recharts | ⬜ | Line chart: timeline activeRequests; bar chart: per-service capacity utilization; number cards: amplification factor, deadline budget |
| **Week 7, Day 5** | **T-4.5** Store comparison metadata in experiment schema | MongoDB | ⬜ | When comparison view is generated, save `comparison.baselineExperimentId` and `comparison.policyDiff` to experiment doc |
| **Week 8, Day 1** | **T-4.6** Add experiment list dashboard panel | — | ⬜ | User sees all their experiments; can delete, can run, can compare |
| **Week 8, Day 2** | **T-4.7** Experiment status polling mechanism | — | ⬜ | Backend pushes status updates; frontend shows "running..." with spinner; auto-refresh when complete |
| **Week 8, Day 3** | **T-4.8** Error handling for failed simulations | — | ⬜ | If simulation times out or errors, store `status: "failed"`; display error message in UI |
| **Week 8, Day 4** | **T-4.8** Comparison: amplification delta calculation | — | ⬜ | Given two experiments' results; compute `amp_B - amp_A`; display "improvement: X%" or "regression: X%" |
| **Week 8, Day 5** | **T-4.9** Week 7-8 demo & retrospect | All tools | ⬜ | User can create experiment, run it, compare with previous experiment; side-by-side view works; deployed to EC2 |

**Weekly Outcome:** Full experiment lifecycle: create → execute → store results → compare side-by-side with policy diff and metrics diff; all deployed via mandatory toolchain.

---

### **Phase 5: Weeks 9-10 — Dashboard & Reports (No new tools)**

| Week | Task | Checklist | Deliverable |
| --- | --- | --- | --- |
| **Week 9, Day 1** | **T-5.1** Dashboard layout (metrics, graph, experiments panels) | — | ⬜ | Top navigation; sidebar; three main panels; responsive for mobile |
| **Week 9, Day 2** | **T-5.2** Real-time metrics updates via polling | — | ⬜ | `setInterval` every 3s to refresh metrics from backend; or WebSocket if implemented |
| **Week 9, Day 3** | **T-5.3** Metrics charts integration (Recharts) | Recharts | ⬜ | Amplification chart; deadline budget gauge; capacity utilization bar graph |
| **Week 9, Day 4** | **T-5.4** Experiment panel with list + actions | — | ⬜ | List of user's experiments; each has "View Results", "Compare", "Delete" actions |
| **Week 9, Day 5** | **T-5.5** User project isolation validation | Auth backend | ⬜ | Login as user A, create experiment; login as user B; verify user B cannot see user A's experiments |
| **Week 10, Day 1** | **T-5.5** Report generation (JSON download + summary view) | — | ⬜ | "Download Report" button exports experiment data as JSON; summary view shows key metrics in card format |
| **Week 10, Day 2** | **T-5.6** Performance optimization: ensure <300ms interactions | — | ⬜ | Measure time from dashboard interaction to UI update; optimize Recharts key rendering; debounce polling |
| **Week 10, Day 3** | **T-5.7** Accessibility audit (aXe or Lighthouse) | — | ⬜ | WCAG 2.1 AA compliance for core dashboard; color contrast; keyboard navigation |
| **Week 10, Day 4** | **T-5.7** Nagios dashboard integration (separate panel) | **Nagios** ✅ | ⬜ | Add Nagios monitoring panel to dashboard UI; visibly separate from simulation metrics; shows host status, container status |
| **Week 10, Day 5** | **T-5.7** Week 9-10 demo & retrospect | All tools | ⬜ | Dashboard shows all key metrics; experiments can be compared; Nagios panel visible; user isolation validated; <300ms interactions |

**Weekly Outcome:** Fully functional dashboard with metrics charts, experiment management, user isolation, Nagios monitoring panel, and report generation; all interactions under 300ms; deployed to EC2 via mandatory toolchain.

---

### **Phase 6: Weeks 11-12 — Terraform, Ansible, Puppet, Nagios Polish & MVP Complete (All 4 Tools)**

| Week | Task | Tools | Checklist | Deliverable |
| --- | --- | --- | --- | --- |
| **Week 11, Day 1** | **T-6.1** Terraform configuration complete | **Terraform** ✅ | ⬜ | `main.tf`, `variables.tf`, `outputs.tf`, `backend.tf` (S3 + DynamoDB remote state); all resources documented |
| **Week 11, Day 2** | **T-6.2** Terraform init + plan + apply | **Terraform** ✅ | ⬜ | `terraform init`; `terraform plan` confirms EC2, VPC, S3, DynamoDB; `terraform apply` creates all infra |
| **Week 11, Day 3** | **T-6.3** Ansible playbook complete | **Ansible** ✅ | ⬜ | `site.yml`: Docker install, docker-compose setup, environment variables handoff from Terraform outputs; idempotent |
| **Week 11, Day 4** | **T-6.4** Puppet manifests complete | **Puppet** ✅ | ⬜ | `manifests/site.pp`: package versions, Docker service state, OS hardening (disk partitions, security settings); test with `puppet apply --noop` |
| **Week 11, Day 5** | **T-6.5** Nagios configuration complete | **Nagios** ✅ | ⬜ | Host config with checks (CPU, memory, disk, Docker containers); status dashboard; basic alert rules; test all checks return OK/WARN/CRIT |
| **Week 12, Day 1** | **T-6.6** End-to-end: Terraform → Ansible → Puppet → Nagios | **All 4 tools** ✅ | ⬜ | Full workflow: `terraform apply` → `ansible-playbook` → `puppet agent -t` → `nagios` checks all pass; app accessible at public IP |
| **Week 12, Day 2** | **T-6.6** Bug squash & performance optimization | — | ⬜ | Fix any issues from e2e test; optimize dashboard interactions; ensure <300ms latency; unit test coverage ≥80% |
| **Week 12, Day 3** | **T-6.6** README, DECISION_LOG.md, architecture documentation | — | ⬜ | `README.md` with quick-start through all 4 tools; `DECISION_LOG.md` with all 10+ decisions + rationale; architecture diagrams updated |
| **Week 12, Day 4** | **T-6.6** Final security review | All tools | ⬜ | No secrets in source code; .env.example (not .env); JWT secret from env; MongoDB access from env; Terraform variables not public; Ansible vault for any secrets |
| **Week 12, Day 5** | **T-6.6** MVP COMPLETE — celebration! | **All 4 tools** ✅ | ✅ | All Definition of Done criteria met; project ready for placement demo; 5-min talk prepared |

**Weekly Outcome:** Full CI/CD + toolchain pipeline working end-to-end; app deployed to EC2 via Terraform+Ansible; Puppet enforcing steady state; Nagios monitoring visible; all features functional; documentation complete; project demo-ready.

---

### **Phase 7: Post-MVP (Phase 2 — Weeks 13-20)**

| Week | Focus | Tools | Key Deliverables |
| --- | --- | --- | --- |
| **Week 13** | **Kubernetes deployment manifests** | Same Docker images | Deploy manifests for K8s; same images used throughout MVP → Phase 2 transition |
| **Week 14** | **Puppet steady-state enforcement** | **Puppet** ✅ | Periodic agent runs; ensures package versions, Docker service state, OS hardening on extended timeline; no application deployment (Ansible handles that) |
| **Week 15** | **Nagios advanced monitoring** | **Nagios** ✅ | Service checks for app-level endpoints (custom `/health`); alert rules for threshold breaches; notification via email/Slack; dashboard panell visibly separate from simulation metrics |
| **Week 16** | **Live-injection dummy services on K8s** | K8s (Phase 2) | Same Docker images from MVP deployed to K8s cluster; dummy Express services with injected latency/errors; record actual observed metrics alongside simulated results |
| **Week 17** | **Nagios + K8s integration** | **Nagios + K8s** | Node-level checks + K8s resource metrics; pod status; visible separation from app simulation metrics in dashboard |
| **Week 18** | **Experiment PDF export and sharing** | — | Generate PDF report with metrics + charts + policy diff; include Nagios health summary; shareable link or email export |
| **Week 19** | **Horizontal scaling demo** | K8s HPA | Demo how HPA responds to amplified traffic from live-injection; compare scaling behavior vs. simulated amplification factors |
| **Week 20** | **Phase 2 final demo & closeout** | All tools | Full demonstration of both MVP and Phase 2; retrospective; lessons learned; DECISION_LOG.md updated with Phase 2 decisions; project complete for capstone/portfolio |

**Phase 2 Outcome:** Live-injection mode demonstrates same failure modes with real traffic; full toolchain (Terraform → Ansible → Puppet → Nagios) operational throughout; project complete and defensible for senior placement interviews.

---

## ⚠️ 6. Risk Management (With Mandatory Tools)

| # | Risk | Probability | Impact | Mitigation | Tool Owner |
| --- | --- | --- | --- | --- | --- |
| R-1 | **Scope creep** — too many tools for solo project | High | High | Strict "out of scope for MVP" list; weekly scope review; Phase 2 explicitly deferred; DOCISION_LOG.md tracks tool decisions | PM (you) |
| R-2 | **Tool overlap/conflict** — Ansible vs. Puppet vs. Terraform | Medium | High | Clear ownership matrix (Section 4.C); documented overlap prevention; `ansible --check` before apply; `puppet apply --noop`; `tf plan` first | All 4 tool owners |
| R-3 | **Terraform/Ansible/Puppet/Nagios drift** — configs don't match state | Medium | Medium | Run `tf plan`/`ansible --check`/`puppet agent --test`/nagios before each run; keep configs version-controlled; small, simple configs | All 4 tool owners |
| R-4 | **Nagios false positives/negatives** — monitoring misconfigured | Low | Medium | Test all checks locally before adding to Nagios; use multiple check types (CPU, memory, Docker, custom); document what each check monitors | Nagios owner |
| R-5 | **Puppet application deployment** — mistakenly trying to deploy app | Low | High | Explicit rule: **Puppet does NOT deploy the application** — Ansible handles that; document this boundary in DECISION_LOG.md; enforce via code review | Puppet owner |
| R-6 | **CI pipeline breaks** — 4-tool deployment complex | Medium | High | Keep pipeline simple: lint → test → build → Docker push → Ansible deploy trigger only on main; have rollback plan; each tool tested independently first | CI/CD owner |
| R-7 | **Timeline slip** — 4 tools take longer to master | Medium | High | Buffer weeks 11-12 for polish; prioritize MVP core engine + dashboard first; each tool has "minimum viable config" for MVP | PM (you) |
| R-8 | **Cost overruns** — AWS charges from inefficient Terraform | Low | Medium | t3.micro/small for MVP; S3 + DynamoDB free tier for remote state; monitor with CloudWatch; terminate resources when not testing | Terraform owner |
| R-9 | **Puppet agent not running** — steady-state enforcement fails | Low | Medium | Set up cron job or systemd timer for `puppet agent -t`; test manually first; document run frequency in DECISION_LOG.md | Puppet owner |
| R-10 | **Placement interviewer questions tool choices** | Low | High | DECISION_LOG.md with rationale for every tool + boundary decision; be able to explain overlap prevention; emphasize MVP necessity | Whole team |

**Risk Review Cadence:** Weekly (every Friday during the last 15 min of standup) — review open risks, update mitigations, adjust plan if needed. **Each tool's status reported individually.**

---

## ✅ 7. Definition of Done (MVP — With All 4 Tools)

The MVP is "done" when **ALL** criteria are met (checked off):

- [ ] **T-1.1 to T-1.10** — Foundation complete: MERN stack running; JWT auth; per-user data isolation; **Terraform provisioned**; **Ansible deployed**
- [ ] **T-2.1 to T-2.9** — Graph & Policy Engine: CRUD for services/edges; React Flow visualization; policy editor; dangerous-config detection UI; all data on EC2 via mandatory toolchain
- [ ] **T-3.1 to T-3.7** — Simulation Engine: `computeAmplification()`, `computeDeadlineBudget()`, `computeCapacity()` all working; unit tested; API endpoint `POST /api/simulate`; math validated against hand calculations; results stored on EC2
- [ ] **T-4.1 to T-4.7** — Experiments: Create → Execute → Store Results → Compare side-by-side with policy diff; comparison metadata saved to MongoDB; all deployed via toolchain
- [ ] **T-5.1 to T-5.7** — Dashboard: Three-panel layout; Recharts metrics; Nagios panel (host/service checks visibly separate); user isolation validated; report JSON export; <300ms interactions; accessibility WCAG AA; all on EC2
- [ ] **T-6.1 to T-6.6** — All 4 tools: `terraform apply` provisions full infra; `ansible-playbook` deploys Docker Compose; `puppet agent -t` enforces steady state; `nagios` checks all pass; e2e test successful; README + DECISION_LOG.md complete; **all 4 tools documented with ownership**
- [ ] **All Definition of Done criteria from previous sections** — as listed in each phase's weekly outcome

**When "Done" is Met (All 4 Tools):**
1. Terraform has provisioned: VPC, EC2, S3 remote state, DynamoDB lock, security groups
2. Ansible has deployed: Docker, Docker Compose stack, MERN app, environment variables
3. Puppet has enforced: package versions, Docker service state, baseline OS hardening (via periodic agent runs)
4. Nagios is monitoring: host resources, Docker container status, with visible dashboard panel separate from simulation metrics
5. App is deployed to EC2 and accessible at public IP
6. User can register/log in; their data is isolated
7. User can create services, define edges with policy config
8. User can run simulation; see amplification, deadline budget, capacity metrics
9. User can create experiments, run them, compare two side-by-side
10. Dashboard shows all metrics with <300ms interaction latency
11. Nagios panel shows host/service status visibly separate from simulation charts
12. GitHub Actions CI passes; deployment triggers only on main branch
13. All documentation (README, DECISION_LOG.md, architecture diagrams) is complete
14. Security review passed (no secrets in source, env vars for all secrets, all 4 tools properly configured)
15. Placement demo script prepared and rehearsed; able to defend all 4 tool choices and boundaries

---

## 📚 8. Placement Interview Talking Points (With Mandatory Tools)

**Opening (1 min):**
> "CascadeGuard is a MERN-based platform that models interdependent microservices and computes where naive retry policies cause cascading failure. It's both a teaching environment and a demo of real DevOps practices using a complete toolchain."

**The Problem (2 min):**
> "In microservices, slow downstream dependencies cause upstream services to retry repeatedly, multiplying load and causing cascading failure. Most student projects show individual tools in isolation; CascadeGuard instead demonstrates the systems-reliability reasoning that real SRE teams use — with a full toolchain."

**The Solution — Core (3 min):**
> "Our MVP has a deterministic mathematical simulation engine that models request amplification, deadline-budget consumption, and capacity bottlenecks. Given a dependency graph + timeout/retry policy config, it computes in milliseconds *what* would happen — no real network calls needed. The engine is seeded for reproducibility and stores full config with results in MongoDB."

**The DevOps Pipeline — All 4 Tools (3 min):**
> "The platform is packaged with a complete DevOps pipeline using all mandatory tools:
> - **Terraform** provisions the EC2 instance, VPC, security groups, and remote state (S3 + DynamoDB lock)
> - **Ansible** bootstraps the node: installs Docker, sets up Docker Compose, and deploys the MERN app stack
> - **Puppet** enforces steady-state on the long-lived node: ensures package versions, Docker service state, and baseline OS hardening via periodic agent runs
> - **Nagios** monitors the infrastructure from outside: host-level checks (CPU, memory, disk), service checks (Docker containers running), with a visibly separate dashboard panel from the app simulation metrics
> 
> Everything is reproducible from these scripts alone — no manual server changes. The same Docker images that run locally via `docker-compose up -d` or deploy to EC2 via Ansible can be upgraded to Kubernetes in Phase 2."

**The Architecture Decisions (2 min):**
> "Key tool boundaries: Terraform handles cloud infrastructure only; Ansible handles one-time bootstrap and initial deploy; Puppet handles ongoing desired-state enforcement on long-lived nodes — it does NOT deploy the application (Ansible does that). Nagios handles host/service monitoring — it does NOT report app-level metrics (those live in MongoDB/the dashboard). This clear division of responsibility, documented in DECISION_LOG.md, was essential for a solo project timeline."

**The Risks & Mitigations (1 min):**
> "We identified ten key risks — from scope creep to tool overlap — and documented mitigations in a DECISION_LOG.md. The most important was keeping clear boundaries between all four tools; each has a strict ownership area, and no tool oversteps into another's domain. This prevented the 3-tool overlap pitfall flagged in the brief."

**The Future (30 sec):**
> "Phase 2 adds Kubernetes deployment (same Docker images), advanced Puppet enforcement, enhanced Nagios with K8s integration, and live-injection mode with real containerized dummy services. The full toolchain scales from local dev → EC2 → K8s."

**Q&A Prep:**
- "Why all four tools? Can't Ansible or Puppet handle it alone?" → "Each has a strict boundary: Terraform = cloud provisioning only; Ansible = bootstrap + initial deploy; Puppet = steady-state on long-lived nodes only; Nagios = monitoring only. This division prevents overlap and keeps the solo project manageable."
- "Why not just use Ansible for everything?" → "Because the brief and our responsibility matrix (§7) explicitly divides: Terraform provisions, Ansible bootstraps, Puppet enforces steady-state, Nagios monitors. Using one tool for all would blur these boundaries and undermine the interview discussion."
- "How does Puppet differ from Ansible in practice?" → "Ansible runs once (or on-demand) for bootstrap/deploy; Puppet runs periodically as an agent on long-lived nodes to enforce desired state (package versions, service state, OS hardening). They're complementary, not redundant."
- "Why Nagios and not Prometheus/Grafana?" → "Nagios was specified as a mandatory tool in the brief's technology matrix (§7); it provides host/service-level monitoring with a long history in infrastructure monitoring. The key is that it visibly separates from app-level metrics, which live in MongoDB/the dashboard."
- "Can the Phase 2 K8s deployment use the same Docker images?" → "Yes — that's a core design decision. The same Docker images built and tested with Docker Compose on the EC2/MVP can be deployed to K8s for Phase 2 live-injection, preserving the DevOps pipeline continuity."

---

## 📁 9. File Structure (With Mandatory Tools)

```
/cascadeguard/                                          # Project root (Git repo)
├── .gitignore                                          # node_modules, .env, Docker artifacts
├── DECISION_LOG.md                                     # All key decisions + tool ownership rationale
├── README.md                                           # Project overview + quick-start guide (through all 4 tools)
├── package.json                                        # Root npm scripts (lint, test, full)
├── /frontend/                                          # React + Vite + TS + Tailwind
│   ├── /src/
│   │   ├── /components/                               # Graph, PolicyEditor, Dashboard (with Nagios panel), ExperimentList
│   │   ├── /pages/                                    # Login, Register, Dashboard, NotFound
│   │   ├── /hooks/                                    # useAuth, useExperiments, useGraph
│   │   ├── /lib/                                     # apiClient, formatters
│   │   ├── /styles/                                  # Tailwind configs, global styles
│   │   ├── App.tsx, main.tsx
│   │   └── index.html
│   ├── /index.html
│   ├── /package.json
│   ├── /tsconfig.json
│   └── /vite.config.ts
├── /backend/                                           # Node.js + Express + JS
│   ├── /src/
│   │   ├── /controllers/                             # GraphCtrl, PolicyCtrl, ExperimentCtrl, AuthCtrl
│   │   ├── /models/                                   # graphModel.js, policyModel.js, experimentModel.js, userModel.js
│   │   ├── /routes/                                   # /api/graph, /api/policy, /api/experiment, /api/auth, /api/simulate
│   │   ├── /engines/                                  # simulationEngine.js (3 core functions)
│   │   ├── /middleware/                               # authMiddleware, errorHandler
│   │   ├── /config/                                   # passportConfig, jwtConfig
│   │   ├── app.js, server.js
│   │   ├── /utils/                                    # detectDangerousConfigs, helpers
│   │   ├── .env.example                               # JWT_SECRET, MONGODB_URI, no real secrets!
│   │   └── index.js
│   ├── /package.json
│   ├── /node_modules/                                  # (git-ignored)
│   └── /nodemon.json                                  # dev server config
├── /docker/                                            # Docker configs
│   ├── /Dockerfile.api                                # Multi-stage build for API
│   ├── /Dockerfile.frontend                           # Multi-stage build for frontend
│   ├── /docker-compose.yml                            # Local dev: frontend + backend + mongo (local) + sim-engine
│   └── /nginx.conf                                    # (optional) reverse proxy for local dev
├── /terraform/                                         # IaC — MANDATORY
│   ├── /main.tf                                       # VPC, EC2, S3 remote state, DynamoDB lock
│   ├── /variables.tf                                  # env_name, instance_type, ssh_key_name
│   ├── /outputs.tf                                    # instance_ip, ssh_command
│   ├── /versions.tf                                   # required_providers block
│   └── /backend.tf                                    # S3 + DynamoDB remote state config
├── /ansible/                                           # Configuration Mgmt — MANDATORY
│   ├── /site.yml                                      # Single playbook: Docker install + docker-compose + env vars
│   ├── /hosts                                         # EC2 inventory (dynamically generated from Terraform outputs)
│   ├── /files/                                        # (any static files for servers)
│   └── /group_vars/                                   # Docker version, compose version, env var defaults
├── /puppet/                                            # Steady-State — MANDATORY
│   ├── /manifests/                                    # site.pp: package versions, service state, OS hardening
│   ├── /modules/                                      # custom facts, definitions for Docker, OS settings
│   ├── /files/                                        # (any static files for Puppet agents)
│   └── /hieradata/                                    # Node-specific configuration
├── /nagios/                                            # Monitoring — MANDATORY
│   ├── /hosts                                         # EC2 host configuration with checks
│   ├── /services                                      # CPU, memory, disk, Docker container checks
│   ├── /commands                                      # check_docker, check_cpu, check_memory custom commands
│   ├── /conf.d                                        # Additional Nagios configs
│   └── /status.cfg                                    # Current Nagios status
├── / .github/                                          # CI/CD
│   └── /workflows/
│       └── /ci-cd.yml                                 # lint → test → build → Docker push → Ansible deploy → Puppet run → Nagios check
├── /conversation_memory.md                             # This conversation log (reference only)
├── /cascade2.md                                        # This planning document (living doc, just rewritten)
└── /package.json                                       # (root, lint/test scripts)
```

---

## 🛎️ 10. Quick-Start Local Development (All 4 Tools)

```bash
# 1. Clone repo
git clone <your-repo-url>
cd cascadeguard

# 2. Install frontend deps
cd frontend && npm install

# 3. Install backend deps
cd ../backend && npm install

# 4. Set up .env files (copy from .env.example)
# .env.backend: MONGODB_URI, JWT_SECRET, PORT, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY
# .env.frontend: VITE_API_URL

# 5. Run locally (two terminals)
# Terminal 1 - Backend
cd backend && npm run dev   # nodemon src/index.js

# Terminal 2 - Frontend  
cd frontend && npm run dev  # vite

# 6. Access app at http://localhost:3000
#   - Register a new account
#   - Create services and edges with policy config
#   - Run simulations on your graph
#   - Create experiments and compare results

# 7. Run tests
cd backend && npm test      # Jest + SuperTest
cd frontend && npm test     # React Testing Library

# 8. Terraform: provision infrastructure
cd ../terraform && terraform init && terraform apply   # Creates EC2, VPC, S3, DynamoDB

# 9. Ansible: deploy to the provisioned EC2
#    (Use dynamic inventory script that reads Terraform outputs)
ansible-playbook -i inventory.py ansible/site.yml   # Installs Docker, docker-compose, deploys app

# 10. Puppet: enforce steady state on the EC2
puppet agent -t   # Ensures package versions, Docker service state, OS hardening

# 11. Nagios: verify monitoring checks are passing
#    (Check Nagios web UI or run checks manually)
/usr/local/nagios/bin/nagios -v /usr/local/nagios/etc/nagios.cfg   # Validate config
sudo systemctl restart nagios   # Restart if config changed

# 12. GitHub Actions: push to main triggers CI/CD
#     → lint → test → build → Docker push → Ansible deploy to EC2 → Puppet agent run → Nagios check

# Full workflow summary:
# Terraform → EC2 + infra
# Ansible → Docker + app deploy
# Puppet → steady-state enforcement (periodic)
# Nagios → monitoring (visible separate panel)
# All CI/CD triggered from GitHub on main push
```

---

## 🎯 11. Success Metrics (With All 4 Tools)

| Metric | Target | Measurement |
| --- | --- | --- |
| **Dashboard interaction latency** | < 300 ms | Chrome DevTools Performance; individual chart re-render time |
| **Simulation engine speed** | 50 services × 1000 requests in "a few seconds" | Benchmark script; average time across 3 runs |
| **Unit test coverage** | ≥ 80% for backend engines | Istanbul coverage report; exclude node_modules, auto-generated |
| **E2E happy path time** | < 15 min from repo clone to working app | Timer from `git clone` to app accessible at EC2 IP (includes all 4 tool runs) |
| **CI pipeline pass rate** | 100% on every main push | GitHub Actions runs history; flaky test count |
| **Security score** | Zero secrets in source; all env-configured; all 4 tools properly bounded | `git secrets scan`; `npm audit --production`; manual review of tool ownership |
| **Toolchain completeness** | All 4 mandatory tools installed, configured, and passing | Checklist: Terraform apply ✅, Ansible playbook ✅, Puppet agent ✅, Nagios checks ✅ |
| **Placement demo readiness** | All Definition of Done criteria met by week 12 | Checklist from Section 7; demo rehearsal feedback; able to explain all 4 tool boundaries |

---

## 📅 12. Milestone Dates (With All 4 Tools)

| Milestone | Date | Deliverable |
| --- | --- | --- |
| **Project Initiation** | Dec 9, 2026 | Repo created; DECISION_LOG.md; cascade2.md (with 4 mandatory tools) |
| **MVP Complete (Week 12)** | Mar 6, 2027 | All Definition of Done criteria; demo-ready with all 4 tools; placement talk prepared; able to defend tool boundaries |
| **Phase 2 Kickoff** | Mar 6, 2027 | Plan reviewed; resources allocated; K8s cluster provisioned (optional); Puppet/Nagios Phase 2 roadmap reviewed |
| **Phase 2 Complete** | May 31, 2027 | Live-injection mode; Nagios + K8s integration; Puppet extended enforcement; PDF export; scaling demo; all 4 tools operational end-to-end |
| **Final Submission** | Jun 7, 2027 | Portfolio piece; written report; video demo defending all 4 tool choices and boundaries; all documentation |

---

## 🎉 13. Closing Statement

**This planning document represents a complete, buildable roadmap for CascadeGuard — from project inception through MVP deployment using all four mandatory tools (Terraform, Ansible, Puppet, Nagios) and beyond. The key insights are:**

1. **Clear tool boundaries are essential** — Terraform = cloud provisioning only; Ansible = bootstrap + initial deploy; Puppet = steady-state on long-lived nodes; Nagios = host/service monitoring. This division prevents overlap and keeps the solo project manageable within a 12-week MVP timeline.

2. **Document everything in DECISION_LOG.md** — Every tool's ownership, boundaries, and rationale must be documented. The interview will probe these choices; being prepared demonstrates systems-reliability reasoning.

3. **Real DevOps, not tool theater** — Each tool has a real job: Terraform provisions cloud resources, Ansible bootstraps and deploys, Puppet enforces steady-state, Nagios monitors from outside. Together they form a complete pipeline that a placement interviewer can probe line by line.

4. **Math first, real traffic later** — Deterministic simulation proves the concept before investing in K8s for Phase 2 live-injection. The same Docker images flow through: local `docker-compose` → EC2 Docker Compose → K8s deployment.

5. **Scope is a feature, not a limitation** — Saying "what we won't do" (e.g., Puppet deploying the app, Nagios reporting app metrics) is as important as saying "what we will". The explicit "out of scope for MVP" list is your best friend.

6. **The project scales** — Same Docker images throughout: local dev → EC2 (Mandatory tools 1-4) → K8s (Phase 2). The toolchain grows with the project without rewriting core logic.

**The project is designed so that:**
- A demo-ready MVP exists by week 12 with all 4 mandatory tools operational
- Every line of the DevOps pipeline can be probed in a placement interview
- Phase 2 features are clearly deferred, not forgotten
- The same architectural decisions scale from local dev → EC2 → K8s production
- The DECISION_LOG.md is as important as the code for interview success

**Generated:** Dec 9, 2026  
**Status:** Complete end-to-end plan with 4 mandatory tools ready for implementation  
**Living Document:** cascade2.md — update as decisions change, but keep the 4-tool boundary strict and the ownership matrix documented  
**Next Step:** Start Phase 0 (Project Initiation); be sure to read and document the DECISION_LOG.md before running any tool commands; Week 1 begins Jan 2027 (or whenever you start)

---

**File Location:** `/home/dante/Documents/DEVOPS PROJECT/cascade2.md`  
**Pages:** ~30+ content sections  
**Key Addition:** All four tools (Terraform, Ansible, Puppet, Nagios) as mandatory with clear ownership boundaries, overlap prevention, and sequencing in the roadmap  
**Word Count:** ~8,500 (comprehensive planning document with mandatory toolchain)

*Remember: This is a living document. As you implement, update the "Status" columns, add actual dates, and capture real decisions in DECISION_LOG.md — specifically documenting each tool's ownership boundary and how overlap is prevented. The roadmap is your guide, not your jailer — adjust timelines as needed, but keep the 4-tool boundary and ownership matrix strictly documented at all times.*
