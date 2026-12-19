# CascadeGuard

**Microservices Cascade-Failure Simulator & End-to-End DevOps Platform**

CascadeGuard lets engineers model microservice dependency graphs, attach resilience policies (timeouts, retries, circuit breakers, rate limits), and run deterministic failure-propagation experiments — all deployed and monitored on AWS using **Terraform**, **Ansible**, **Docker**, **Nginx**, and **Nagios**.

| Environment | URL / Target | Status |
| :--- | :--- | :--- |
| **Live Production (AWS Elastic IP)** | http://100.63.167.34/ | Running (`i-024e5f7c402012e7d`) |
| **Nagios Monitoring Server** | `54.236.221.125` | Active (`i-00ebf597375015484`) |
| **Local Frontend (Vite)** | http://localhost:5174/ | Dev Server |
| **Local Backend (Express)** | http://localhost:5000/ | Dev Server |
| **Active Git Branch** | `main` & `clean-main` | Commit `cd28717` |

---

## Table of Contents
1. [Architecture & Request Flow](#architecture--request-flow)
2. [DevOps Workflow Diagram](#devops-workflow-diagram)
3. [Tech Stack](#tech-stack)
4. [Repository Structure](#repository-structure)
5. [Application Components](#application-components)
6. [Terraform (Infrastructure as Code)](#terraform-infrastructure-as-code)
7. [Ansible (Configuration Management & Deployment)](#ansible-configuration-management--deployment)
8. [Nagios (Continuous Monitoring)](#nagios-continuous-monitoring)
9. [Docker & Nginx Reverse Proxy](#docker--nginx-reverse-proxy)
10. [Local Development Quickstart](#local-development-quickstart)
11. [Demo Credentials](#demo-credentials)
12. [API Endpoints](#api-endpoints)
13. [AWS EC2 Inventory (`us-east-1`)](#aws-ec2-inventory-us-east-1)
14. [Troubleshooting & Notes](#troubleshooting--notes)
15. [Security Best Practices](#security-best-practices)

---

## Architecture & Request Flow

```mermaid
flowchart LR
    U["User Browser"] -->|HTTP :80| N["cascadeguard-frontend\n(Nginx Alpine)"]
    N -->|"/ (Static SPA)"| SPA["React 18 + Vite\n(index.html + assets)"]
    N -->|"/api/* (Reverse Proxy)"| API["cascadeguard-api\n(Node.js + Express :5000)"]
    API -->|JWT / Passport Auth| AUTH["authCtrl.js"]
    API -->|Graphs / Policies / Sim| CORE["graphCtrl / policyCtrl /\nexperimentCtrl / simulate"]
    API -->|TCP :27017| DB[("cascadeguard-mongo\n(MongoDB 7)")]

    NAG["Nagios Server\n(54.236.221.125)"] -->|"check_http :80 / (200)"| N
    NAG -->|"check_http :80 /api/auth/me (401)"| N
```

---

## DevOps Workflow Diagram

```mermaid
flowchart TD
    A["1. Code Changes\n(clean-main -> main)"] --> B["2. Terraform (v1.9.8)\nProvision VPC, Subnet, IGW,\nSecurity Group, Key Pair & EC2"]
    B --> C["3. Ansible (v2.10.8)\nInstall Docker & Compose,\nCreate App Dir, Start Stack"]
    C --> D["4. Docker Compose Stack\ncascadeguard-frontend (:80)\ncascadeguard-api (:5000)\ncascadeguard-mongo (:27017)"]
    D --> E["5. Live Production\nhttp://100.63.167.34/\n(Elastic IP)"]
    E --> F["6. Nagios Monitoring\n54.236.221.125\nHTTP Frontend & API Auth Proxy"]
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite 5, Tailwind CSS, Recharts, React Flow, Three.js / `@react-three/drei`, Lucide Icons |
| **Backend** | Node.js, Express, Mongoose, Passport, `jsonwebtoken` (JWT), `bcryptjs` |
| **Database** | MongoDB 7 (`mongo:7`) |
| **Containerization & Proxy** | Docker, Docker Compose, Nginx (`nginx:alpine`) |
| **Infrastructure as Code** | Terraform `v1.9.8` (AWS provider, `us-east-1`) |
| **Configuration Management** | Ansible `2.10.8`, Puppet (lab manifests) |
| **Monitoring** | Nagios Core (`/usr/local/nagios`) |
| **CI/CD** | GitHub Actions (`.github/`) |

---

## Repository Structure

```text
.
├── ansible/                  # Inventory (hosts) & deployment playbook (site.yml)
├── backend/
│   └── src/
│       ├── controllers/      # authCtrl, graphCtrl, policyCtrl, experimentCtrl
│       ├── models/           # userModel, graphModel, policyModel, experimentModel
│       └── routes/           # authRoutes, graphRoutes, policyRoutes, experimentRoutes, simulateRoutes
├── docker/
│   ├── Dockerfile.api        # Node 20 Alpine API image
│   ├── Dockerfile.frontend   # Multi-stage Vite build -> Nginx Alpine
│   ├── docker-compose.yml    # Full-stack container orchestration
│   └── nginx.conf            # SPA routing + /api reverse proxy
├── frontend/                 # React 18 + Vite + TypeScript UI
├── nagios/
│   ├── commands/             # check_docker.cfg
│   ├── hosts/                # cascadeguard-ec2.cfg
│   └── services/             # checks.cfg
├── puppet/manifests/         # Additional declarative config manifests
├── terraform/                # versions.tf, variables.tf, main.tf, outputs.tf, backend.tf
└── .github/                  # CI/CD workflows
```

---

## Application Components

### Frontend (`frontend/`)
Provides authentication (`Login`, `Register`) and the main CascadeGuard Dashboard for visualizing service dependency graphs, configuring resilience policies, and running simulations.

### Backend (`backend/src/`)
Stateless REST API secured with JWT (`Authorization: Bearer <token>`):
- **Controllers**: `authCtrl.js`, `graphCtrl.js`, `policyCtrl.js`, `experimentCtrl.js`
- **Models**: `userModel.js`, `graphModel.js`, `policyModel.js`, `experimentModel.js`
- **Routes**: `/api/auth`, `/api/graph`, `/api/policy`, `/api/experiment`, `/api/simulate`

---

## Terraform (Infrastructure as Code)

Terraform (`v1.9.8`) declaratively provisions the AWS environment in `us-east-1` from `terraform/main.tf`:

| Resource | Configuration | Purpose |
| :--- | :--- | :--- |
| `aws_vpc.cascadeguard_vpc` | `10.0.0.0/16`, DNS hostnames enabled | Isolated network for CascadeGuard |
| `aws_subnet.public_subnet` | `10.0.1.0/24`, `map_public_ip_on_launch = true` | Public subnet for the app EC2 instance |
| `aws_internet_gateway.igw` | Attached to `cascadeguard_vpc` | Enables inbound/outbound internet access |
| `aws_security_group.app_sg` | Ingress TCP `22`, `80`, `5000` (`0.0.0.0/0`); Egress all | Firewall rules for SSH, web, and API |
| `aws_key_pair.deployer` | Uses `~/.ssh/${var.ssh_key_name}.pub` | SSH authentication |
| `aws_instance.app_server` | `ami-0f5ee92e2d63afc18`, `var.instance_type` | Compute host for the Docker stack |

### Common Commands
```bash
cd terraform
terraform init
terraform validate   # Verified: Success! The configuration is valid.
terraform plan
terraform apply
terraform state list
terraform output
```

> The live EC2 instance (`i-024e5f7c402012e7d`) is attached to Elastic IP `100.63.167.34` (`eipalloc-0bbda7b9444d59568`), preserving its public IP across stop/start cycles.

---

## Ansible (Configuration Management & Deployment)

Ansible (`2.10.8`) is agentless and configures EC2 hosts over SSH using `ansible/hosts` and `ansible/site.yml`.

### What `ansible/site.yml` Does (Idempotent Tasks)
1. Updates the `apt` package cache.
2. Installs `docker.io` and `docker-compose`.
3. Starts and enables the `docker` service on boot.
4. Ensures `{{ app_dir }}` (e.g., `/opt/cascadeguard`) exists with mode `0755`.
5. Launches the stack via `docker-compose -f {{ app_dir }}/docker/docker-compose.yml up -d`.

### Commands
```bash
ansible-playbook --syntax-check -i ansible/hosts ansible/site.yml
ansible-playbook -i ansible/hosts ansible/site.yml
```

---

## Nagios (Continuous Monitoring)

Nagios Core runs on a separate EC2 instance (`54.236.221.125`, `i-00ebf597375015484`) so monitoring is independent of the app server (`100.63.167.34`).

### Live Checks (`/usr/local/nagios/etc/objects/cascadeguard-ec2.cfg`)

| Check | Command | State | Output |
| :--- | :--- | :--- | :--- |
| **HTTP Frontend** | `check_http -p 80 -u /` | `OK (0)` | `HTTP/1.1 200 OK` (~`0.002s`) |
| **API Auth Proxy** | `check_http -p 80 -u /api/auth/me -e "401"` | `OK (0)` | Status matched `"401"` (~`0.003s`) |
| **Host Ping (ICMP)** | Default host ping | `DOWN (1)` | Expected — AWS Security Groups block ICMP ping |

Checking `/api/auth/me` for `HTTP 401` verifies that Nginx is running, the `/api` proxy reaches `cascadeguard-api:5000`, and JWT auth middleware is active — without storing any credentials inside Nagios.

### Validation & Access
```bash
ssh -i ~/.ssh/cascadeguard-key ubuntu@54.236.221.125
sudo /usr/local/nagios/bin/nagios -v /usr/local/nagios/etc/nagios.cfg
sudo systemctl status nagios
```

---

## Docker & Nginx Reverse Proxy

- **`cascadeguard-frontend`**: Serves the built React SPA and proxies `/api/*` to `http://cascadeguard-api:5000` (port `80`).
- **`cascadeguard-api`**: Express API connected to MongoDB (`5000` internal).
- **`cascadeguard-mongo`**: MongoDB 7 (`27017` internal).

`docker/Dockerfile.frontend` uses `RUN npm ci --legacy-peer-deps` to avoid React 18 / `@react-three/drei` peer dependency conflicts.

---

## Local Development Quickstart

```bash
# Install dependencies
npm run install:all

# Start backend (port 5000) and frontend (Vite dev server)
npm run dev:backend
npm run dev:frontend

# Production frontend build
npm run build
```

---

## Demo Credentials

Registered in both local and AWS MongoDB (password for all: `password123`):

| Name | Email | Password |
| :--- | :--- | :--- |
| Alice Admin | `alice@example.com` | `password123` |
| Bob Developer | `bob@example.com` | `password123` |
| Charlie Tester | `charlie@example.com` | `password123` |

---

## API Endpoints

Verified on **http://100.63.167.34**:

| Method | Endpoint | Auth | Status |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `200`/`201` |
| `POST` | `/api/auth/login` | Public | `200` (returns JWT) |
| `GET` | `/api/auth/me` | Bearer JWT | `200` |
| `GET` | `/api/graph` | Bearer JWT | `200` |
| `GET` | `/api/policy` | Bearer JWT | `200` |
| `GET` | `/api/experiment` | Bearer JWT | `200` |
| `POST` | `/api/simulate` | Bearer JWT | Runs cascade simulation |

---

## AWS EC2 Inventory (`us-east-1`)

| Instance ID | Name | Type | Public IP | State |
| :--- | :--- | :--- | :--- | :--- |
| `i-024e5f7c402012e7d` | `cascadeguard-mvp-ec2` (Primary) | `t3.micro` | `100.63.167.34` (EIP) | running |
| `i-01bcbd72435523096` | `cascadeguard-mvp-ec2` | `t3.micro` | `3.89.35.16` | running |
| `i-00ebf597375015484` | `nagios` | `t3.micro` | `54.236.221.125` | running |
| `i-0c85b29eb2c087fcc` | `Puppet Server` | `c7i-flex.large` | — | stopped |
| `i-058a8c92574685ec4` | `Puppet Agent` | `t3.micro` | — | stopped |
| `i-0f18ae1df8ffe6e2c` | `Control Node` (Ansible) | `t3.micro` | — | stopped |
| `i-0e6873783c875424c` | `Management Node 1` (Ansible) | `t3.micro` | — | stopped |
| `i-07944c8e470a92add` | `Management Node 2` (Ansible) | `t3.micro` | — | stopped |

---

## Troubleshooting & Notes

- **`vite build` on `t3.micro` hangs**: The instance has `913 MiB` RAM and `0 B` swap. Build `frontend/dist` locally (`npm run build`) and upload it with `rsync` instead of running `vite build` on the server.
- **Port `80` already allocated**: Remove orphaned Nginx containers with `docker compose -f docker/docker-compose.yml up -d --remove-orphans`.
- **`npm ci` peer dependency error (`ERESOLVE`)**: Resolved with `npm ci --legacy-peer-deps` in `docker/Dockerfile.frontend` (commit `cd28717`).
- **Demo login returns "Invalid credentials"**: Register the demo users once against `/api/auth/register` on any fresh MongoDB instance.

---

## Security Best Practices

- Never commit `.env`, `.env.production`, `terraform.tfstate`, or SSH private keys to Git.
- Rotate any AWS IAM access keys or GitHub PATs that were exposed in logs or chat.
- Keep SSH key files restricted (`chmod 400`).
- Stop unused lab EC2 instances (Puppet, Ansible) when not in use to reduce cost and attack surface.
