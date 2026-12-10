# CascadeGuard

**CascadeGuard** is a microservices cascade-failure & retry-storm simulator and policy analyzer, built with a full DevOps toolchain (**Terraform, Ansible, Puppet, Nagios, Docker, GitHub Actions**).

## Quick-Start Local Development

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- (Optional for IaC/Ops) Terraform CLI, Ansible, Puppet agent, Nagios

### 1. Run with Docker Compose
```bash
cd docker
docker-compose up --build -d
```
- Frontend: `http://localhost:5173` (or `http://localhost:80` via nginx)
- Backend API: `http://localhost:5000/api/health`

### 2. Run Locally Without Docker
```bash
# Backend
cd backend && npm install && npm run dev

# Frontend (in another terminal)
cd frontend && npm install && npm run dev
```

### 3. DevOps Toolchain
- **Terraform** (`/terraform`): Provisions VPC, EC2, Security Groups, IAM, S3+DynamoDB state.
- **Ansible** (`/ansible`): Bootstraps EC2 with Docker, Docker Compose, and deploys the app.
- **Puppet** (`/puppet`): Enforces steady-state package versions, service states, and OS hardening.
- **Nagios** (`/nagios`): Monitors host CPU, memory, disk, and Docker container health.

See [cascade2.md](cascade2.md) for the complete planning roadmap and [DECISION_LOG.md](DECISION_LOG.md) for tool ownership boundaries.
