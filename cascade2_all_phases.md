# CascadeGuard — Complete Phase Reference (All 7 Phases)

**Dec 9, 2026**

This document contains the complete phase reference for CascadeGuard, covering all 7 phases from Project Initiation (Phase 0) through Phase 2 Post-MVP. Each phase includes tasks, checklists, deliverables, and tool usage (with the 4 mandatory tools: Terraform, Ansible, Puppet, Nagios clearly marked).

---

## 📖 Table of Contents

1. [Phase 0: Project Initiation](#phase-0-project-initiation)
2. [Phase 1: Weeks 1-2 — Foundation & Infrastructure](#phase-1-weeks-1-2---foundation--infrastructure)
3. [Phase 2: Weeks 3-4 — Dependency Graph & Policy Engine](#phase-2-weeks-3-4---dependency-graph--policy-engine)
4. [Phase 3: Weeks 5-6 — Simulation Engine](#phase-3-weeks-5-6---simulation-engine)
5. [Phase 4: Weeks 7-8 — Experiments & Comparison](#phase-4-weeks-7-8---experiments--comparison)
6. [Phase 5: Weeks 9-10 — Dashboard & Reports](#phase-5-weeks-9-10---dashboard--reports)
7. [Phase 6: Weeks 11-12 — Terraform, Ansible, Puppet, Nagios Polish & MVP Complete](#phase-6-weeks-11-12---terraform-ansible-puppet-nagios-polish--mvp-complete)
8. [Phase 7: Post-MVP (Phase 2 — Weeks 13-20)](#phase-7-post-mvp-phase-2--weeks-13-20)

---

## 🥺 Phase 0: Project Initiation (Before Week 1)

**Mandatory Tools Setup:** Terraform, Ansible, Puppet, Nagios  
**Duration:** Before Week 1 starts  
**Deliverables:** Repo, DECISION_LOG.md, all 4 tools installed, GitHub Projects board

### T-0.1: Create Repository
```bash
git init cascadeguard
cd cascadeguard
git branch -M main
cat > .gitignore << 'EOF'
node_modules/
.env*
*.tfstate*
*.tfstate.backup
.DS_Store
EOF
git add . && git commit -m "Initial: .gitignore setup for CascadeGuard"
echo "✅ T-0.1 Complete"
```

### T-0.2: Set Up GitHub Projects Board
- Go to github.com/projects/new
- Name: "CascadeGuard MVP"
- Add columns: Backlog, In Progress, Ready for Review, Done
- Add 5 Phase 0 tasks as issues or column items

### T-0.3: Create DECISION_LOG.md (CRITICAL)
**Documents 4 mandatory tool boundaries — DO NOT SKIP**
```bash
cat > DECISION_LOG.md << 'EOF'
# Tool Ownership Boundaries
### Terraform: Cloud provisioning only (VPC, EC2, SGs, IAM, remote state)
### Ansible: Bootstrap + initial deploy only (Docker, docker-compose, app deploy)
### Puppet: Steady-state enforcement only (package versions, service state, OS hardening)
### Nagios: Host/service monitoring only (CPU, memory, disk, container status)

# Overlap Prevention Rules
- Ansible does NOT do long-term drift enforcement (that's Puppet)
- Puppet does NOT do provisioning or first deploy (that's Terraform + Ansible)
- Nagios does NOT report app-level metrics (those live in MongoDB/the dashboard)

# Key Decisions (Dec 9, 2026)
1. Cloud Budget: Local with Kind/minikube; thin AWS demo at end
2. Timeline: 12 weeks MVP; 20 weeks Phase 2
3. TypeScript/JS: TS frontend; JS backend
4. MongoDB: Atlas free tier
5. Graph library: React Flow
6. Infra stack (MVP): Terraform → single Ansible → Docker Compose on EC2
7. Auth: JWT + Passport.js local strategy
8. Simulation engine: Deterministic mathematical core with seed-based reproducibility
9. Experiment schema: Full MongoDB doc with comparison metadata
10. Scope boundaries: Strict MVP / Phase 2 split

# MVP / Phase 2 Split
- MVP: Core simulation + dashboard + DevOps pipeline with all 4 mandatory tools
- Phase 2: Live-injection on K8s, Puppet Nagios integration, PDF export

# Risks & Mitigations (10 documented)
R-1 through R-10 with probability, impact, mitigation, owner

# Scope Decisions
- Explicitly OUT of scope for MVP: K8s, live-injection, Puppet app-deploy, Nagios app metrics
- Strict MVP focus: mathematical simulation + dashboard + DevOps pipeline
EOF
echo "✅ T-0.3 Complete: DECISION_LOG.md created"
```

### T-0.4: Install All 4 Mandatory Tools Locally
```bash
# Terraform
wget -O- https://apt.releases.hashicorp.com/gpg | gpg --dearmor | sudo tee /usr/share/keyrings/hashicorp-archive-keyring.gpg
sudo apt-add-repository "deb [signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main"
sudo apt update && sudo apt install terraform
terraform version

# Ansible
sudo apt install ansible
ansible --version  # need 2.12+

# Puppet
sudo apt install puppet-agent
puppet --version

# Nagios
sudo apt install nagios-core
sudo systemctl status nagios

# Node.js 20
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
nvm install 20
nvm use 20
node --version  # v20.x.x
npm --version  # 10.x.x

# Git
git --version

echo "🎉 T-0.4 Complete: All 4 mandatory tools installed"
```

### T-0.5: Confirm Planning Doc Exists
```bash
ls -la /home/dante/Documents/DEVOPS\ PROJECT/cascade2.md
wc -l /home/dante/Documents/DEVOPS\ PROJECT/cascade2.md
head -3 /home/dante/Documents/DEVOPS\ PROJECT/cascade2.md
grep -n "Phase 0" /home/dante/Documents/DEVOPS\ PROJECT/cascade2.md
ls -la /home/dante/cascadeguard/DECISION_LOG.md
```

### ✅ Phase 0 Complete Criteria (ALL 5 Must Be ✅):
- [ ] T-0.1: `git init cascadeguard` + `.gitignore` created; 1 commit made
- [ ] T-0.2: GitHub Projects board created with 5 Phase 0 tasks tracked
- [ ] T-0.3: `DECISION_LOG.md` created with 4-tool ownership boundaries documented
- [ ] T-0.4: All 4 mandatory tools installed locally: Terraform, Ansible, Puppet, Nagios
- [ ] T-0.5: `cascade2.md` confirmed at `/home/dante/Documents/DEVOPS PROJECT/cascade2.md` (588 lines)

**When all 5 are ✅, advance to Phase 1.**

---

## 🏗️ Phase 1: Weeks 1-2 — Foundation & Infrastructure

**Mandatory Tools:** Terraform + Ansible (Puppet + Nagios initial setup)  
**Duration:** Weeks 1-2  
**Deliverable:** Authenticated MERN stack on EC2 via Terraform + Ansible

### Week 1 Tasks

| Day | Task | Tools | Checklist | Deliverable |
| --- | --- | --- | --- | --- |
| **Day 1** | **T-1.1** Initialize Terraform configuration | **Terraform** ✅ | ⬜ | `main.tf`: VPC, subnets, SGs; `variables.tf`; `outputs.tf` |
| **Day 2** | **T-1.2** Terraform init + plan + apply | **Terraform** ✅ | ⬜ | `terraform init`; `terraform plan` confirms resources; `terraform apply` creates EC2; save `instance_ip` |
| **Day 3** | **T-1.3** Set up MongoDB Atlas cluster | MongoDB Atlas | ⬜ | Free tier M0; connection string; add to `.env`; test connectivity |
| **Day 4** | **T-1.4** Initialize Ansible inventory | **Ansible** ✅ | ⬜ | `ansible/inventory` file with EC2 public IP |
| **Day 5** | **T-1.5** Write Ansible playbook (Docker + docker-compose) | **Ansible** ✅ | ⬜ | `ansible/site.yml`: apt update, docker install, docker-compose install, `docker-compose up -d` (dry run locally first) |

### Week 2 Tasks

| Day | Task | Tools | Checklist | Deliverable |
| --- | --- | --- | --- | --- |
| **Day 1** | **T-1.6** Terraform + Ansible end-to-end test | **Terraform + Ansible** ✅ | ⬜ | `terraform apply` then `ansible-playbook -i ansible/hosts ansible/site.yml`; verify Docker runs; app accessible |
| **Day 2** | **T-1.7** Write basic Puppet manifest (ensure Docker package) | **Puppet** ✅ | ⬜ | `manifests/site.pp`: package { 'docker': ensure => installed }; test with `puppet apply --noop` |
| **Day 3** | **T-1.8** Write basic Nagios host check | **Nagios** ✅ | ⬜ | `check_docker` or `nrpe` command; configure host in Nagios; test check returns OK |
| **Day 4** | **T-1.9** Set up per-user auth (JWT + Passport) | Auth backend | ⬜ | Routes: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`; middleware protects all API routes |
| **Day 5** | **T-1.10** Week 1-2 demo & retrospect | All 4 tools | ⬜ | Running app locally; user can register/login; their data is isolated; Terraform provisioned; Ansible deployed |

### ✅ Phase 1 Complete Criteria:
- [ ] T-1.1: Terraform config created (main.tf, variables.tf, outputs.tf)
- [ ] T-1.2: `terraform apply` provisions EC2 + VPC + S3 remote state + DynamoDB lock
- [ ] T-1.3: MongoDB Atlas cluster created; connection string in `.env`
- [ ] T-1.4: Ansible inventory set up with EC2 public IP
- [ ] T-1.5: Ansible playbook installs Docker + docker-compose + MERN app stack
- [ ] T-1.6: End-to-end: Terraform → Ansible works; app accessible at EC2 IP
- [ ] T-1.7: Puppet manifest test passes (`puppet apply --noop`)
- [ ] T-1.8: Nagios host check configured and returning OK
- [ ] T-1.9: Auth working: register/login/me middleware; `{ userId: req.user._id }` isolation
- [ ] T-1.10: Full demo: registered user can create graphs, run simulations; all 4 tools operational

**When all 10 are ✅, advance to Phase 2.**

---

## 📊 Phase 2: Weeks 3-4 — Dependency Graph & Policy Engine

**Mandatory Tools:** None new (all 4 already installed); usage continues  
**Duration:** Weeks 3-4  
**Deliverable:** Interactive dependency graph with React Flow + policy editor + dangerous-config detection

### Week 3 Tasks

| Day | Task | Tools | Checklist | Deliverable |
| --- | --- | --- | --- | --- |
| **Day 1** | **T-2.1** Implement Dependency Graph Engine (nodes/edges CRUD) | — | ⬜ | API routes: `GET /api/graph`, `POST /api/graph`, `PUT /api/graph/:id`, `DELETE /api/graph/:id` |
| **Day 2** | **T-2.2** Build Policy Editor UI component (React Flow) | React Flow | ⬜ | Graph rendered with React Flow; draggable nodes; connectable edges; property grid for edge config |
| **Day 3** | **T-2.3** Implement dangerous-config detection logic | Backend engines | ⬜ | `detectDangerousConfigs(policy, graph)` function; UI displays flags with severity colors |
| **Day 4** | **T-2.4** Add edge config editor (timeout, retries, backoff, jitter, deadline) | — | ⬜ | Inline editing per edge; real-time validation; default policy application |
| **Day 3** | **T-2.5** Connect Graph + Policy to existing auth | Auth backend | ⬜ | Only authenticated user's graphs/policies visible; CRUD restricted to owner |
| **Day 6** | **T-2.6** Implement Graph Engine (pure functions for graph ops) | — | ⬜ | `computeDegree()`, `computePath()`, `validateCycle()` as pure functions |
| **Day 7** | **T-2.7** Test Graph Engine with sample data | — | ⬜ | Unit tests: graph with 3 nodes, 2 edges; cycle detection; degree calculation |

### Week 4 Tasks

| Day | Task | Tools | Checklist | Deliverable |
| --- | --- | --- | --- | --- |
| **Day 1** | **T-2.8** Dangerous-config UI integration | — | ⬜ | When policy is saved, auto-detection runs; flags displayed in banner with dismiss option |
| **Day 2** | **T-2.8** Docker Compose update (add graph/policy services) | Ansible | ⬜ | Updated `docker-compose.yml`; `ansible-playbook` re-deploys with new services |
| **Day 3** | **T-2.9** Graph Engine test coverage | — | ⬜ | Unit tests passing: ≥80% for graph engine functions |
| **Day 4** | **T-2.9** Week 3-4 demo & retrospect | All tools | ⬜ | User can create services, define edges with policy config, see dangerous-config warnings; all deployed via Terraform+Ansible |
| **Day 5** | **Buffer/ polish** | — | ⬜ | Fix any issues from week's work; ensure Graph Engine unit tests pass |

### ✅ Phase 2 Complete Criteria:
- [ ] T-2.1: Graph CRUD API routes working; only owner's graphs visible
- [ ] T-2.2: Policy Editor UI with React Flow; draggable nodes; connectable edges
- [ ] T-2.3: `detectDangerousConfigs()` function running on policy save
- [ ] T-2.4: Edge config editor (timeout, retries, backoff, jitter, total deadline)
- [ ] T-2.5: Auth integration; only user's graphs/policies editable
- [ ] T-2.6: Graph Engine pure functions: `computeDegree()`, `computePath()`, `validateCycle()`
- [ ] T-2.7: Unit tests passing for graph operations
- [ ] T-2.8: Docker Compose updated; re-deploy via Ansible works
- [ ] T-2.9: Full demo complete; user can create full graph + policy + see warnings

**When all 9 are ✅, advance to Phase 3.**

---

## ⚙️ Phase 3: Weeks 5-6 — Simulation Engine

**Mandatory Tools:** None new; simulation runs on EC2 infrastructure from Phases 1-2  
**Duration:** Weeks 5-6  
**Deliverable:** Deterministic mathematical engine: `computeAmplification()`, `computeDeadlineBudget()`, `computeCapacity()`

### Week 5 Tasks

| Day | Task | Tools | Checklist | Deliverable |
| --- | --- | --- | --- | --- |
| **Day 1** | **T-3.1** Implement `computeAmplification()` core function | — | ⬜ | Given graph + policy config + scenario; returns `{amplificationFactor, perEdgeAttempts}` |
| **Day 2** | **T-3.2** Implement `computeDeadlineBudget()` core function | — | ⬜ | Given graph + policy config + scenario; returns `{deadlineConsumedPct, violations}` |
| **Day 3** | **T-3.3** Implement `computeCapacity()` core function | — | ⬜ | Given graph + policy config + scenario; returns `{bottlenecks, utilizationPerService}` |
| **Day 4** | **T-3.4** Seed-based deterministic runs | — | ⬜ | Optional `seed` parameter; same seed + same config = identical results; seed stored with experiment |
| **Day 5** | **T-3.5** Write unit tests for all 3 core functions | — | ⬜ | Test cases: simple 2-service linear graph, 3-service fan-out, 5-service mesh; edge cases (0 retries, jitter=0, etc.) |
| **Day 6** | **Buffer** | — | ⬜ | Fix any issues; ensure test infrastructure ready |

### Week 6 Tasks

| Day | Task | Tools | Checklist | Deliverable |
| --- | --- | --- | --- | --- |
| **Day 1** | **T-3.6** API endpoint: `POST /api/simulate` | — | ⬜ | Accepts `{graphId, policyConfig, scenario}`; returns simulation results; stores in MongoDB |
| **Day 2** | **T-3.7** Validate math against hand-calculated scenarios | — | ⬜ | Example: 2-service cascade with 2 retries each → expected amplification = 3 (1 original + 2 retries); verify output |
| **Day 3** | **T-3.8** Add results storage to MongoDB (experiment doc update) | MongoDB | ⬜ | After simulation, update experiment doc with `results.*` fields |
| **Day 4** | **T-3.8** Performance test: 50 services × 1000 simulated requests | — | ⬜ | Must complete in "a few seconds" per FR-49 (non-functional requirement) |
| **Day 5** | **T-3.9** Simulation engine Docker integration | Docker | ⬜ | Can run `docker-compose up -d` with all services including sim engine; Ansible playbook handles deploy |
| **Day 6** | **T-3.9** Week 5-6 demo & retrospect | All tools | ⬜ | User can run simulation on their graph+policy; results displayed with charts; seed reproducibility verified; deployed to EC2 |

### ✅ Phase 3 Complete Criteria:
- [ ] T-3.1: `computeAmplification()` working; returns correct factor given graph+policy+scenario
- [ ] T-3.2: `computeDeadlineBudget()` working; returns % consumed + violations
- [ ] T-3.3: `computeCapacity()` working; returns bottlenecks + utilization per service
- [ ] T-3.4: Seed-based determinism verified: same seed + same config = identical results
- [ ] T-3.5: Unit tests passing for all 3 core functions (≥80% coverage)
- [ ] T-3.6: `POST /api/simulate` API endpoint working; stores results in MongoDB
- [ ] T-3.7: Math validated against hand-calculated scenarios
- [ ] T-3.8: Performance test: 50 services × 1000 requests completes in a few seconds
- [ ] T-3.9: Simulation engine Docker integrated; `docker-compose up -d` works

**When all 9 are ✅, advance to Phase 4.**

---

## 🧪 Phase 4: Weeks 7-8 — Experiments & Comparison

**Mandatory Tools:** None new; experiments run on EC2 infrastructure  
**Duration:** Weeks 7-8  
**Deliverable:** Full experiment lifecycle: create → execute → store results → compare side-by-side

### Week 7 Tasks

| Day | Task | Tools | Checklist | Deliverable |
| --- | --- | --- | --- | --- |
| **Day 1** | **T-4.1** Implement Experiment creation API + UI | — | ⬜ | Form to name experiment, select graph + policy config; save to MongoDB with `status: "pending"` |
| **Day 2** | **T-4.2** Implement Experiment execution (trigger simulation) | — | ⬜ | On click "Run": set status to "running"; call `POST /api/simulate`; poll results endpoint |
| **Day 3** | **T-4.3** Side-by-side comparison view | — | ⬜ | Select two experiments; display policy diff (`comparison.policyDiff`); display metrics diff |
| **Day 4** | **T-4.4** Results charts (Recharts) | Recharts | ⬜ | Line chart: timeline activeRequests; bar chart: per-service capacity utilization; number cards: amplification factor, deadline budget |
| **Day 5** | **T-4.5** Store comparison metadata in experiment schema | MongoDB | ⬜ | When comparison view is generated, save `comparison.baselineExperimentId` and `comparison.policyDiff` to experiment doc |

### Week 8 Tasks

| Day | Task | Tools | Checklist | Deliverable |
| --- | --- | --- | --- | --- |
| **Day 1** | **T-4.6** Add experiment list dashboard panel | — | ⬜ | User sees all their experiments; can delete, can run, can compare |
| **Day 2** | **T-4.7** Experiment status polling mechanism | — | ⬜ | Backend pushes status updates; frontend shows "running..." with spinner; auto-refresh when complete |
| **Day 3** | **T-4.8** Error handling for failed simulations | — | ⬜ | If simulation times out or errors, store `status: "failed"`; display error message in UI |
| **Day 4** | **T-4.8** Comparison: amplification delta calculation | — | ⬜ | Given two experiments' results; compute `amp_B - amp_A`; display "improvement: X%" or "regression: X%" |
| **Day 5** | **T-4.9** Week 7-8 demo & retrospect | All tools | ⬜ | User can create experiment, run it, compare with previous experiment; side-by-side view works; deployed to EC2 |

### ✅ Phase 4 Complete Criteria:
- [ ] T-4.1: Experiment creation API + UI working; saves to MongoDB with `status: "pending"`
- [ ] T-4.2: Experiment execution triggers simulation; polls results endpoint
- [ ] T-4.3: Side-by-side comparison view shows policy diff + metrics diff
- [ ] T-4.4: Results charts (Recharts) displaying correctly
- [ ] T-4.5: Comparison metadata stored in experiment doc (`baselineExperimentId`, `policyDiff`)
- [ ] T-4.6: Experiment list dashboard panel; each has "View Results", "Compare", "Delete"
- [ ] T-4.7: Status polling mechanism; "running..." with spinner; auto-refresh when complete
- [ ] T-4.8: Error handling for failed simulations; `status: "failed"` displayed
- [ ] T-4.8: Amplification delta calculation; "improvement: X%" or "regression: X%" displayed

**When all 9 are ✅, advance to Phase 5.**

---

## 📊 Phase 5: Weeks 9-10 — Dashboard & Reports

**Mandatory Tools:** Nagios (dashboard panel integration)  
**Duration:** Weeks 9-10  
**Deliverable:** Fully functional dashboard with metrics charts, experiment management, user isolation, Nagios panel

### Week 9 Tasks

| Day | Task | Tools | Checklist | Deliverable |
| --- | --- | --- | --- | --- |
| **Day 1** | **T-5.1** Dashboard layout (metrics, graph, experiments panels) | — | ⬜ | Top navigation; sidebar; three main panels; responsive for mobile |
| **Day 2** | **T-5.2** Real-time metrics updates via polling | — | ⬜ | `setInterval` every 3s to refresh metrics from backend; or WebSocket if implemented |
| **Day 3** | **T-5.3** Metrics charts integration (Recharts) | Recharts | ⬜ | Amplification chart; deadline budget gauge; capacity utilization bar graph |
| **Day 4** | **T-5.4** Experiment panel with list + actions | — | ⬜ | List of user's experiments; each has "View Results", "Compare", "Delete" actions |
| **Day 5** | **T-5.5** User project isolation validation | Auth backend | ⬜ | Login as user A, create experiment; login as user B; verify user B cannot see user A's experiments |

### Week 10 Tasks

| Day | Task | Tools | Checklist | Deliverable |
| --- | --- | --- | --- | --- |
| **Day 1** | **T-5.5** Report generation (JSON download + summary view) | — | ⬜ | "Download Report" button exports experiment data as JSON; summary view shows key metrics in card format |
| **Day 2** | **T-5.6** Performance optimization: ensure <300ms interactions | — | ⬜ | Measure time from dashboard interaction to UI update; optimize Recharts key rendering; debounce polling |
| **Day 3** | **T-5.7** Accessibility audit (aXe or Lighthouse) | — | ⬜ | WCAG 2.1 AA compliance for core dashboard; color contrast; keyboard navigation |
| **Day 4** | **T-5.7** Nagios dashboard integration (separate panel) | **Nagios** ✅ | ⬜ | Add Nagios monitoring panel to dashboard UI; visibly separate from simulation metrics; shows host status, container status |
| **Day 5** | **T-5.7** Week 9-10 demo & retrospect | All tools | ⬜ | Dashboard shows all key metrics; experiments can be compared; Nagios panel visible; user isolation validated; <300ms interactions |

### ✅ Phase 5 Complete Criteria:
- [ ] T-5.1: Dashboard three-panel layout; responsive for mobile
- [ ] T-5.2: Real-time metrics updates via polling (3s interval) or WebSocket
- [ ] T-5.3: Recharts metrics: amplification chart; deadline budget gauge; capacity utilization bar graph
- [ ] T-5.4: Experiment panel with list + actions ("View Results", "Compare", "Delete")
- [ ] T-5.5: User project isolation validated (user B cannot see user A's experiments)
- [ ] T-5.5: Report generation (JSON download + summary view card format)
- [ ] T-5.6: Performance optimization: <300ms dashboard interactions measured
- [ ] T-5.7: Accessibility audit: WCAG 2.1 AA compliance; color contrast; keyboard navigation
- [ ] T-5.7: Nagios dashboard panel integrated; visibly separate from simulation metrics; shows host/status

**When all 9 are ✅, advance to Phase 6.**

---

## 🔧 Phase 6: Weeks 11-12 — Terraform, Ansible, Puppet, Nagios Polish & MVP Complete

**Mandatory Tools:** All 4 — Terraform, Ansible, Puppet, Nagios (full integration)  
**Duration:** Weeks 11-12  
**Deliverable:** End-to-end pipeline complete; all Definition of Done criteria met; project demo-ready

### Week 11 Tasks

| Day | Task | Tools | Checklist | Deliverable |
| --- | --- | --- | --- | --- |
| **Day 1** | **T-6.1** Terraform configuration complete | **Terraform** ✅ | ⬜ | `main.tf`, `variables.tf`, `outputs.tf`, `backend.tf` (S3 + DynamoDB remote state); all resources documented |
| **Day 2** | **T-6.2** Terraform init + plan + apply | **Terraform** ✅ | ⬜ | `terraform init`; `terraform plan` confirms EC2, VPC, S3, DynamoDB; `terraform apply` creates all infra |
| **Day 3** | **T-6.3** Ansible playbook complete | **Ansible** ✅ | ⬜ | `site.yml`: Docker install, docker-compose setup, environment variables handoff from Terraform outputs; idempotent |
| **Day 4** | **T-6.4** Puppet manifests complete | **Puppet** ✅ | ⬜ | `manifests/site.pp`: package versions, Docker service state, OS hardening (disk partitions, security settings); test with `puppet apply --noop` |
| **Day 5** | **T-6.5** Nagios configuration complete | **Nagios** ✅ | ⬜ | Host config with checks (CPU, memory, disk, Docker containers); status dashboard; basic alert rules; test all checks return OK/WARN/CRIT |

### Week 12 Tasks

| Day | Task | Tools | Checklist | Deliverable |
| --- | --- | --- | --- | --- |
| **Day 1** | **T-6.6** End-to-end: All 4 tools | **All 4 tools** ✅ | ⬜ | Full workflow: `terraform apply` → `ansible-playbook` → `puppet agent -t` → `nagios` checks all pass; app accessible at public IP |
| **Day 2** | **T-6.6** Bug squash & performance optimization | — | ⬜ | Fix any issues from e2e test; optimize dashboard interactions; ensure <300ms latency; unit test coverage ≥80% |
| **Day 3** | **T-6.6** README, DECISION_LOG.md, architecture documentation | — | ⬜ | `README.md` with quick-start through all 4 tools; `DECISION_LOG.md` with all decisions + rationale; architecture diagrams updated |
| **Day 4** | **T-6.6** Final security review | All tools | ⬜ | No secrets in source code; .env.example (not .env); JWT secret from env; MongoDB access from env; Terraform variables not public; Ansible vault for any secrets |
| **Day 5** | **T-6.6** MVP COMPLETE — celebration! | **All 4 tools** ✅ | ✅ | All Definition of Done criteria met; project ready for placement demo; 5-min talk prepared |

### ✅ Phase 6 Complete Criteria (ALL Must Be ✅):
- [ ] T-6.1: Terraform config complete with backend.tf (S3 + DynamoDB remote state)
- [ ] T-6.2: `terraform apply` provisions full infra (VPC, EC2, S3, DynamoDB lock)
- [ ] T-6.3: Ansible playbook complete; Docker installed; docker-compose deployed
- [ ] T-6.4: Puppet manifests complete; `puppet agent -t` ensures package versions, Docker service state, OS hardening
- [ ] T-6.5: Nagios config complete; all checks (CPU, memory, disk, Docker containers) returning OK
- [ ] T-6.6: End-to-end: `terraform apply` → `ansible-playbook` → `puppet agent -t` → `nagios` checks all pass; app accessible
- [ ] T-6.6: Bug squash complete; <300ms latency; ≥80% unit test coverage
- [ ] T-6.6: README, DECISION_LOG.md, architecture docs complete and updated
- [ ] T-6.6: Final security review passed (no secrets in source; all env-configured)
- [ ] T-6.6: MVP demo day rehearsal complete; 5-min talk prepared

**When all 15 are ✅, advance to Phase 7.**

---

## 🌟 Phase 7: Post-MVP (Phase 2 — Weeks 13-20)

**Mandatory Tools:** K8s (deployment), Puppet, Nagios (enhanced), same Docker images from MVP  
**Duration:** Weeks 13-20  
**Deliverable:** Live-injection mode; full toolchain operational; project complete for capstone/portfolio

| Week | Focus | Tools | Key Deliverables |
| --- | --- | --- | --- |
| **13** | Kubernetes deployment manifests | Same Docker images | Deploy manifests for K8s; same images used throughout MVP → Phase 2 transition |
| **14** | Puppet steady-state enforcement | **Puppet** ✅ | Periodic agent runs; ensures package versions, Docker service state, OS hardening on extended timeline; does NOT deploy application (Ansible handles that) |
| **15** | Nagios advanced monitoring | **Nagios** ✅ | Service checks for app-level endpoints (custom `/health`); alert rules for threshold breaches; notification via email/Slack; dashboard panel visibly separate from simulation metrics |
| **16** | Live-injection dummy services on K8s | K8s (Phase 2) | Same Docker images from MVP deployed to K8s cluster; dummy Express services with injected latency/errors; record actual observed metrics alongside simulated results |
| **17** | Nagios + K8s integration | **Nagios + K8s** | Node-level checks + K8s resource metrics; pod status; visible separation from app simulation metrics in dashboard |
| **18** | Experiment PDF export and sharing | — | Generate PDF report with metrics + charts + policy diff; include Nagios health summary; shareable link or email export |
| **19** | Horizontal scaling demo | K8s HPA | Demo how HPA responds to amplified traffic from live-injection; compare scaling behavior vs. simulated amplification factors |
| **20** | Phase 2 final demo & closeout | All tools | Full demonstration of both MVP and Phase 2; retrospective; lessons learned; DECISION_LOG.md updated with Phase 2 decisions; project complete for capstone/portfolio |

### ✅ Phase 7 Complete Criteria (All Weeks 13-20 Done):
- [ ] Week 13: K8s deployment manifests created; same Docker images from MVP
- [ ] Week 14: Puppet steady-state enforcement running on extended timeline
- [ ] Week 15: Nagios advanced monitoring with service checks + alert rules
- [ ] Week 16: Live-injection dummy services on K8s running; metrics recorded
- [ ] Week 16: Nagios + K8s integration; node + pod status visible
- [ ] Week 17: Experiment PDF export and sharing working
- [ ] Week 18: Horizontal scaling demo; HPA behavior under simulated load documented
- [ ] Week 19: Performance & load testing completed; findings documented
- [ ] Week 20: Phase 2 final demo & closeout; retrospective complete; DECISION_LOG.md updated; project complete for capstone/portfolio

---

## 📋 Complete Phase Overview Summary

| Phase | Duration | Mandatory Tools | Key Deliverable |
| --- | --- | --- | --- |
| **0** | Before Week 1 | Terraform, Ansible, Puppet, Nagios | Repo + DECISION_LOG.md + all 4 tools installed |
| **1** | Weeks 1-2 | Terraform + Ansible | Authenticated MERN stack on EC2 via Terraform+Ansible |
| **2** | Weeks 3-4 | (continued) | Interactive graph + policy editor + dangerous-config detection |
| **3** | Weeks 5-6 | (continued) | Deterministic simulation engine: 3 core functions |
| **4** | Weeks 7-8 | (continued) | Full experiment lifecycle: create → execute → compare |
| **5** | Weeks 9-10 | Nagios | Dashboard with metrics + Nagios panel + user isolation |
| **5** | Weeks 11-12 | All 4 + polish | End-to-end pipeline; MVP complete; all Criteria met |
| **7** | Weeks 13-20 | K8s + Puppet + Nagios | Live-injection; Phase 2 full; PDF export; scaling demo |

---

## 🎯 How to Use This Document

### **Step-by-Step Progression:**

1. **Start with Phase 0** — Complete all 5 T-0 tasks (repo, Projects board, DECISION_LOG.md, 4 tools installed, planning doc confirmed)
2. **Advance to Phase 1** — Follow Week 1 tasks Day 1-5, then Week 2 Day 1-5
3. **Complete each phase's criteria** — All checkmarks ✅ before advancing
4. **Return for the next phase** — I'll help you advance when you signal completion

### **Signal Completion:**

> "Phase 0 complete" → I advance to Phase 1
> "Phase 1 complete" → I advance to Phase 2
> etc.

### **Each Phase Requires:**
- ✅ All checklist items complete
- ✅ Tools working as specified (4 mandatory with proper boundaries)
- ✅ Documentation updated (DECISION_LOG.md, README, architecture)
- ✅ Security review passed
- ✅ Demo-ready or near-demo-ready state

---

## 🔒 Security Throughout All Phases

| Phase | Security Focus |
| --- | --- |
| **0** | Tool boundary documentation; no credential sharing |
| **1-6** | No secrets in source; `.env.example` not `.env`; JWT secret from env; MongoDB access from env; Terraform variables not public; Ansible vault for secrets |
| **7** | K8s security context; PodSecurityPolicy equivalent; secret management; network policies |

**❌ Never share across any phase:**
- AWS access keys or secret keys
- GitHub personal access tokens (PATs) with full repo scope
- JWT secrets or bcrypt hashes
- MongoDB connection strings with passwords
- SSH private keys

---

## 📞 Need Help at Any Phase?

**If stuck on any task:**

1. **Run the specific command** that's failing
2. **Share the error output** (redact any secrets/keys first)
3. **I'll help troubleshoot** — review error messages, suggest fixes, explain what the command should do
4. **Reference the specific phase/week/day** in your question

**Common issues by phase:**
- **Phase 0:** `terraform: command not found` → Install Terraform (T-0.4); `DECISION_LOG.md` already has different content → Update it to include 4-tool boundaries
- **Phase 1:** `terraform apply` fails → Check AWS credentials, VPC/cidr conflicts; `ansible-playbook` fails → Check inventory file, SSH key, Docker daemon
- **Phase 2:** React Flow not rendering → Check data format; `detectDangerousConfigs` errors → Review rule conditions; Ansible re-deploy fails → Check docker-compose.yml syntax
- **Phase 3:** Simulation math wrong → Validate against hand calculations; `POST /api/simulate` errors → Check API payload format; performance test slow → Optimize algorithm; Docker compose up fails → Check file permissions
- **Phase 4:** Experiment creation fails → Check MongoDB schema; comparison view broken → Review `comparison.policyDiff` storage; polling not working → Check backend status endpoint
- **Phase 5:** Dashboard interactions >300ms → Optimize Recharts; Nagios panel not showing → Check Nagios config; isolation failing → Verify `{ userId: req.user._id }` in all queries
- **Phase 6:** End-to-end flow broken → Check `terraform apply` → `ansible-playbook` → `puppet agent -t` → `nagios` sequence; security review fail → Remove secrets from source; docs missing → Update DECISION_LOG.md, README
- **Phase 7:** K8s deployment fails → Check Docker images; `puppet agent -t` errors → Check manifest syntax; Nagios not integrating → Check K8s node exporter; PDF export failing → Check print function; scaling demo not working → Check HPA config

---

## 📞 File Locations

| File | Path | Purpose |
| --- | --- | --- |
| **Planning Document** | `/home/dante/Documents/DEVOPS PROJECT/cascade2.md` | 588 lines; complete MVP + Phase 2 roadmap with 4 mandatory tools |
| **Phase 0 Reference** | `/home/dante/Documents/DEVOPS PROJECT/cascade2_phase0.md` | 448 lines; step-by-step Phase 0 execution guide |
| **All Phases Reference** | `/home/dante/Documents/DEVOPS PROJECT/cascade2_all_phases.md` | Comprehensive reference of all 7 phases with checklists |
| **DECISION_LOG.md** | `/home/dante/cascadeguard/DECISION_LOG.md` | Living doc; 4-tool ownership boundaries + 10 key decisions + 10 risks |
| **Project Root** | `/home/dante/cascadeguard/` | Git repo; all phase work done here |

---

**Generated:** Dec 9, 2026  
**Status:** Complete reference for all 7 phases of CascadeGuard implementation  
**Living Document:** Update checklists as you progress; update DECISION_LOG.md for any tool boundary changes  
**Next Step:** Start with Phase 0; complete all 5 T-0 tasks; signal "Phase 0 complete" to advance

