# CascadeGuard — Phase 0: Project Initiation

## Reference Document — Read & Execute at Your Own Pace

**Date:** Dec 9, 2026  
**Purpose:** Set up the CascadeGuard project foundation before starting Week 1 implementation  
**Tools Required:** Git, Node.js 20+, Docker, Terraform CLI, Ansible 2.12+, Puppet agent, Nagios-core  
**Accounts Needed:** GitHub (free tier), AWS (free tier eligible), MongoDB Atlas (free tier)  
**Security:** All setup done in YOUR accounts — no credentials shared with AI

---

## 📋 Phase 0 Checklist (Complete All 5 Before Week 1)

| # | Task | Status | Completed |
|---|------|--------|-----------|
| **T-0.1** | Create repository & .gitignore | ☐ | |
| **T-0.2** | Set up GitHub Projects board | ☐ | |
| **T-0.3** | Create DECISION_LOG.md with 4-tool boundaries | ☐ | |
| **T-0.4** | Install all 4 mandatory tools locally | ☐ | |
| **T-0.5** | Confirm cascade2.md exists & is readable | ☐ | |

**⚠️ Phase 1 (Weeks 1-2) will NOT begin until all 5 items are ✅**

---

## 🎯 T-0.1: Create Repository & .gitignore

### Command to Run in Your Terminal:

```bash
# 1. Create project directory
git init cascadeguard
cd cascadeguard

# 2. Initialize main branch
git branch -M main

# 3. Create .gitignore (essential for all 4 mandatory tools!)
cat > .gitignore << 'EOF'
# Dependencies
node_modules/
/*.env*
/.env.local

# Terraform state (critical for mandatory tool)
*.tfstate
*.tfstate.backup
/terraform/terracrets.auto.tfjson

# Docker
.dockerinit
Dockerfile
docker-compose.yml
.docker/

# Ansible/Puppet/Nagios
/ansible/files/
/puppet/files/
/nagios/

# OS generated files
.DS_Store
Linux/UNIX 
*~
EOF

# 3. Make initial commit
git add .
git commit -m "Initial: .gitignore setup for CascadeGuard with 4 mandatory tools"

# 4. Verify
git log --oneline
# Should show: "Initial: .gitignore setup for CascadeGuard with 4 mandatory tools"

echo "✅ T-0.1 Complete: Repository created with .gitignore"
```

### What This Does:
- Creates a git repo named `cascadeguard`
- Sets up `.gitignore` that excludes Terraform state files, env files, Docker artifacts
- Makes an initial commit so you have a clean starting point

### Verify Success:
- `git log --oneline` shows 1 commit
- `.gitignore` file exists with the listed patterns
- You're in the `cascadeguard` directory

---

## 🎯 T-0.2: Set Up GitHub Projects Board

### Manual Setup (One-Time):

```bash
# Steps (don't need commands - just do this):

# 1. Go to: https://github.com/projects/new
# 2. Name: "CascadeGuard MVP"
# 3. Description: "CascadeGuard MERN microservice failure simulation project"
# 4. Select template: "Blank project"
# 5. Click "Create project"

# 6. Add columns (click "Add column" for each):
#    - Backlog
#    - In Progress
#    - Ready for Review
#    - Done

# 7. Add initial issues from cascade2.md Phase 0 task list:
#    - T-0.1: Create repository
#    - T-0.2: Set up GitHub Projects board
#    - T-0.3: Create DECISION_LOG.md
#    - T-0.4: Install mandatory tools
#    - T-0.5: Confirm planning doc

# 8. Optional: Invite collaborators if working with others
```

### Alternative: Use GitHub Issues Instead
If you don't want to use Projects:
```bash
# Create issues in your repo:
gh issue create --title "T-0.1: Create repository" --body "Complete: git init cascadeguard + .gitignore"
gh issue create --title "T-0.2: Set up tracking" --body "Create GitHub Projects board with 5 Phase 0 tasks"
# ... etc for T-0.3 through T-0.5
```

### Verify Success:
- You can see the project at `github.com/your-username/cascadeguard/projects/1`
- All 5 Phase 0 tasks are tracked as issues or in columns
- You can move tasks across columns as you complete them

---

## 🎯 T-0.3: Create DECISION_LOG.md (CRITICAL - Documents 4-Tool Boundaries)

### Command to Run in Your Terminal:

```bash
cat > DECISION_LOG.md << 'EOF'
# CascadeGuard DECISION LOG

## Tool Ownership Boundaries (Mandatory - Critical for Solo Project)

### Terraform
- **Owns:** Cloud resource provisioning (VPC, EC2, security groups, IAM, remote state S3 + DynamoDB lock)
- **Does NOT own:** Package installs, app deploys, drift correction, long-term state enforcement

### Ansible
- **Owns:** One-time bootstrap (Docker install, docker-compose setup, initial app deployment, config/secrets handoff)
- **Does NOT own:** Long-term drift enforcement, resource provisioning, periodic steady-state runs

### Puppet
- **Owns:** Ongoing desired-state enforcement on long-lived nodes (package versions, required services running, baseline OS hardening)
- **Does NOT own:** Provisioning, first deploy, app deployment, one-time bootstrap

### Nagios
- **Owns:** Host/service-level monitoring and alerting (CPU, memory, disk, Docker container status, host checks)
- **Does NOT own:** App-level metrics (amplification factor, deadline budget consumption, capacity bottlenecks), distributed tracing, application response times

## Key Decisions (Dec 9, 2026)

1. **Cloud Budget:** Local development with Kind/minikube; thin AWS demo at end
2. **Timeline:** 12 weeks MVP; 20 weeks Phase 2
3. **TypeScript/JS:** TypeScript for frontend; JavaScript for backend
4. **MongoDB hosting:** MongoDB Atlas free tier
5. **Graph visualization library:** React Flow
6. **Infra stack (MVP):** Terraform → single Ansible → Docker Compose on single EC2
7. **Auth:** JWT + Passport.js (local strategy) with per-user isolation
8. **Simulation engine:** Deterministic mathematical core with seed-based reproducibility
9. **Experiment schema:** Full MongoDB document with comparison metadata
10. **Scope boundaries:** Strict MVP / Phase 2 split

## Overlap Prevention Rules (Enforce These)

- [ ] **Ansible does NOT** do long-term drift enforcement (that's Puppet's role)
- [ ] **Puppet does NOT** do provisioning or first deploy (that's Terraform + Ansible)
- [ ] **Nagios does NOT** report app-level metrics (those live in MongoDB/the dashboard)
- [ ] **All four tools have strict ownership boundaries** documented here
- [ ] **DECISION_LOG.md is updated** whenever a tool boundary decision changes

## MVP / Phase 2 Split

### MVP (Weeks 1-12) — Core Value:
- [ ] Mathematical simulation engine (deterministic, seeded reproducibility)
- [ ] Dependency graph visualization (React Flow)
- [ ] Dashboard with metrics charts (amplification, deadline budget, capacity)
- [ ] Experiment creation, execution, comparison side-by-side
- [ ] Dockerized app deployed via Terraform + Ansible to EC2
- [ ] JWT auth with per-user project isolation
- [ ] MongoDB Atlas storage for all config and results
- [ ] GitHub Actions CI/CD pipeline (lint → test → build → deploy)

### Phase 2 (Weeks 13-20) — Extended Value:
- [ ] Kubernetes deployment (same Docker images upgradeable from MVP)
- [ ] Puppet steady-state enforcement (periodic agent runs on extended timeline)
- [ ] Nagios integration (host/service monitoring with separate dashboard panel)
- [ ] Phase 2 live-injection mode (real containerized dummy services on K8s)
- [ ] Experiment PDF export and sharing
- [ ] Horizontal scaling demo (K8s HPA behavior under simulated load)

## Risks & Mitigations (Documented Here)

| Risk | Mitigation | Owner |
|------|-----------|-------|
| R-1: Scope creep | Strict "out of scope for MVP" list; weekly reviews | PM (you) |
| R-2: Simulation math errors | Validate against hand calculations; store seed with results | Backend lead |
| R-3: Docker Compose on EC2 | Test locally before Terraform/Ansible deployment | DevOps lead |
| R-4: Atlas MongoDB limits | Free tier limits; design for retry logic | Full stack |
| R-5: Auth edge cases | Never store JWT in localStorage; refresh token flow; no secrets in source | Backend lead |
| R-6: Tool drift | Run tf plan/ansible --check/puppet agent --test before each run | All 4 tool owners |
| R-7: CI pipeline failures | Keep pipeline simple; deployment only on main branch | CI/CD owner |
| R-8: Graph library limits | Prototype first; documented migration path to Cytoscape.js | Frontend lead |
| R-9: Timeline slip | Buffer weeks 11-12 for polish; prioritize MVP core first | PM (you) |
| R-10: Interview catches gaps | DECISION_LOG.md with rationale for every choice | Whole team |

## Scope Decisions (Explicitly Documented)

### Explicitly OUT of Scope for MVP:
- [ ] K8s cluster with full orchestration (replaced by single EC2 + Docker Compose)
- [ ] Phase 2 live-injection mode (real containerized dummy services on K8s)
- [ ] Puppet application deployment (Ansible handles that)
- [ ] Nagios distributed tracing or app-level metrics
- [ ] Horizontal scaling demo
- [ ] Experiment report export (PDF) and sharing

### Strict MVP Focus:
- [ ] Mathematical simulation + dashboard + DevOps pipeline with all 4 mandatory tools
- [ ] Every feature serves the core question: "Why do naive retry policies cause cascading failure?"
- [ ] Every tool has a documented boundary; no tool oversteps into another's domain

EOF

echo "✅ T-0.3 Complete: DECISION_LOG.md created with 4-tool ownership boundaries"
```

### What This Does:
- Creates `DECISION_LOG.md` documenting all 4 mandatory tool ownership boundaries
- Prevents overlap before it happens (critical for the mandatory tools requirement)
- Records all 10 key decisions with rationale
- Documents the MVP/Phase 2 split
- Lists 10 risks with mitigations

### Verify Success:
- `DECISION_LOG.md` file exists in your cascadeguard directory
- Contains the 4-tool ownership section (Terraform, Ansible, Puppet, Nagios)
- Contains all 10 key decisions
- Contains the overlap prevention rules

---

## 🎯 T-0.4: Install All 4 Mandatory Tools Locally

### Installation Commands:

```bash
# 1. Terraform (latest stable version)
# Download from: https://developer.hashicorp.com/terraform/downloads
# For Ubuntu/Debian:
wget -O- https://apt.releases.hashicorp.com/gpg | gpg --dearmor | sudo tee /usr/share/keyrings/hashicorp-archive-keyring.gpg
echo "deb [signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list
sudo apt update && sudo apt install terraform

# Verify
terraform version
# Should output something like: Terraform v1.6.0

# 2. Ansible (2.12+ required)
# For Ubuntu/Debian:
sudo apt install ansible

# Verify
ansible --version
# Should output something like: ansible 2.12+

# 3. Puppet (agent for steady-state enforcement)
# For Ubuntu/Debian:
sudo apt install puppet-agent

# Verify
puppet --version
# Should output something like: Puppet Agent 9.x

# Alternative (if using Ruby):
# gem install puppet

# 4. Nagios (host/service monitoring)
# For Ubuntu/Debian:
sudo apt install nagios-core

# Verify
sudo systemctl status nagios
# Or check config: sudo /usr/local/nagios/bin/nagios -v /usr/local/nagios/etc/nagios.cfg

# 5. Node.js & npm (for the MERN app)
# Using nvm (recommended):
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
nvm install 20
nvm use 20

# Verify
node --version
# Should output: v20.x.x
npm --version
# Should output: 10.x.x

# 6. Git (should already be installed, but verify)
git --version

# All 4 mandatory tools installed ✅
echo "🎉 T-0.4 Complete: All 4 mandatory tools installed locally"
```

### What This Does:
- Installs Terraform (IaC for cloud provisioning)
- Installs Ansible (configuration management, bootstrap + initial deploy)
- Installs Puppet (steady-state enforcement on long-lived nodes)
- Installs Nagios (host/service monitoring)
- Installs Node.js 20 and npm (for the MERN application)
- Verifies each tool is installed correctly

### Verify Success:
- `terraform version` outputs a version number
- `ansible --version` outputs version 2.12+
- `puppet --version` outputs a version number
- `nagios` service can be checked
- `node --version` outputs v20.x.x

---

## 🎯 T-0.5: Confirm Planning Doc Exists

### Verification Commands:

```bash
# 1. Check cascade2.md exists and has content
ls -la /home/dante/Documents/DEVOPS\ PROJECT/cascade2.md

# 2. Count lines (should be 588 for the version with 4 mandatory tools)
wc -l /home/dante/Documents/DEVOPS\ PROJECT/cascade2.md

# 3. Check first 3 lines
head -3 /home/dante/Documents/DEVOPS\ PROJECT/cascade2.md

# Expected output:
# # CascadeGuard — Phase 2 Planning (Mandatory Tools + Complete Roadmap)
# **Dec 9, 2026**
# This document represents the improved planning for CascadeGuard, incorporating all mandatory tools (Terraform, Ansible, Puppet, Nagios) as required,

# 4. Check Phase 0 section exists
grep -n "Phase 0" /home/dante/Documents/DEVOPS\ PROJECT/cascade2.md

# 5. Check DECISION_LOG.md exists
ls -la /home/dante/cascadeguard/DECISION_LOG.md

# 6. Confirm all 5 Phase 0 tasks are done
echo "Phase 0 Checklist:"
echo "T-0.1 Repository: $(git -C /home/dante/cascadeguard log --oneline | head -1)"
echo "T-0.2 Projects board: Set up manually in GitHub"
echo "T-0.3 DECISION_LOG.md: $(ls -la /home/dante/cascadeguard/DECISION_LOG.md | awk '{print $5}') bytes"
echo "T-0.4 Tools installed: terraform version=$(terraform --version 2>/dev/null | head -1), ansible version=$(ansible --version 2>/dev/null | head -1), puppet version=$(puppet --version 2>/dev/null | head -1), nagios configured=$(sudo systemctl is-active nagios 2>/dev/null || echo 'checking...')"
echo "T-0.5 Planning doc: $(wc -l < /home/dante/Documents/DEVOPS\ PROJECT/cascade2.md) lines"
```

### What This Does:
- Confirms `cascade2.md` exists at the expected path
- Verifies it has the right content (588 lines for the mandatory-tools version)
- Checks the file header/opening lines
- Confirms Phase 0 section is present
- Verifies `DECISION_LOG.md` was created in the project directory
- Summarizes all 5 Phase 0 task statuses

### Verify Success:
- `wc -l` shows 588 lines (the version with 4 mandatory tools)
- `head -3` shows the expected header with "Mandatory Tools"
- `grep -n "Phase 0"` returns line numbers where Phase 0 is discussed
- `ls -la` shows DECISION_LOG.md exists with content
- All 5 task statuses are reported

---

## ✅ Phase 0 Complete Criteria

**You are ready for Phase 1 when ALL 5 are complete:**

- [ ] **T-0.1** `git init cascadeguard` + `.gitignore` created; 1 commit made
- [ ] **T-0.2** GitHub Projects board created with 5 Phase 0 tasks tracked
- [ ] **T-0.3** `DECISION_LOG.md` created with 4-tool ownership boundaries documented
- [ ] **T-0.4** All 4 mandatory tools installed: Terraform, Ansible, Puppet, Nagios
- [ ] **T-0.5** `cascade2.md` confirmed at `/home/dante/Documents/DEVOPS PROJECT/cascade2.md` (588 lines)

**When all 5 are ✅, say "Phase 0 complete" and advance to Phase 1.**

---

## 📞 Next Steps After Phase 0

**When Phase 0 is complete, return here and I'll advance you to Phase 1: Weeks 1-2 (Foundation & Infrastructure)**

Phase 1 focuses on:
- **Terraform:** `terraform init` + `terraform apply` to provision EC2 + VPC + S3 remote state + DynamoDB lock
- **Ansible:** `ansible-playbook` to install Docker + docker-compose + deploy MERN app stack
- **Puppet:** Initial manifest test to ensure package versions, Docker service state, OS hardening
- **Nagios:** Host configuration with basic checks (CPU, memory, Docker container status)
- **MERN app:** Full authenticated stack running on the provisioned EC2

**Then we tackle Week 1 Day 1: Initialize Terraform configuration with `terraform init`.**

---

## 🔒 Security Reminders (Throughout Phase 0)

| What You're Doing | Security Level |
| --- | --- |
| Running `git init` in your own directory | ✅ Safe — no credentials |
| Installing Terraform/Ansible/Puppet/Nagios on your machine | ✅ Safe — local only |
| Creating GitHub Projects board in your account | ✅ Safe — your account |
| Writing `.env` files with JWT_SECRET, MONGODB_URI | ⚠️ Safe — never share these values with anyone |
| Running `terraform apply` in your AWS account | ✅ Safe — your AWS account, your resources |
| Running `ansible-playbook` against your EC2 | ✅ Safe — your infrastructure |
| **Never share** your AWS keys, GitHub PATs, JWT secrets, or MongoDB passwords | ❌ **Critical — never share these** |

---

## 📞 Need Help?

**If you get stuck on any Phase 0 task:**

1. **Run the specific command** that's failing
2. **Share the error output** (redact any secrets/keys first)
3. **I'll help troubleshoot** — I can review error messages, suggest fixes, or explain what the command should do

**Common Phase 0 issues & fixes:**
- `terraform: command not found` → Install Terraform first (T-0.4 step 1)
- `ansible: command not found` → Install Ansible first (T-0.4 step 2)
- `nagios: unrecognized service` → May need `sudo systemctl start nagios` (T-0.4 step 4)
- `git: permission denied` → Check your GitHub setup (T-0.2)
- `DECISION_LOG.md already exists` → That's fine — just ensure it has the 4-tool boundaries section

---

**File Location:** `/home/dante/Documents/DEVOPS PROJECT/cascade2_phase0.md`  
**Pages:** ~4-5 reference pages  
**Purpose:** Step-by-step Phase 0 checklist you can execute at your own pace  

*Read each section, run the commands in your own terminal, confirm each ✅, then advance to Phase 1 when all 5 tasks are complete.*

