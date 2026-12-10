# CascadeGuard — Decision Log

**Date:** Dec 9, 2026

This document records the architectural and tooling decisions for **CascadeGuard**, including the clear division of responsibility across all four mandatory DevOps tools.

---

## 1. Mandatory DevOps Toolchain Ownership

| # | Tool | Owns | Does NOT Own | Rationale |
|---|------|------|--------------|-----------|
| 1 | **Terraform** | Cloud resource provisioning (VPC, EC2, Security Groups, IAM, S3 remote state + DynamoDB lock) | OS configuration, app deployment, steady-state enforcement | Industry-standard declarative IaC for reproducible cloud infrastructure |
| 2 | **Ansible** | One-time node bootstrap (Docker & Docker Compose install, initial app deployment, `.env` handoff) | Cloud provisioning, ongoing drift enforcement | Idempotent push-based bootstrap that bridges Terraform provisioning to steady-state |
| 3 | **Puppet** | Ongoing steady-state enforcement on long-lived nodes (package versions, required services running, OS hardening) | Cloud provisioning, initial app deployment | Prevents configuration drift via periodic agent runs without overlapping Ansible |
| 4 | **Nagios** | Host & service-level monitoring and alerting (CPU, memory, disk, Docker container status) | Distributed tracing, app-level amplification/deadline/capacity metrics | Separates infrastructure health monitoring from CascadeGuard's simulation analytics |

## 2. Application & Architecture Decisions

| # | Decision | Choice | Rationale |
|---|----------|--------|-----------|
| 5 | **Frontend** | React + Vite + TypeScript + Tailwind + React Flow + Recharts | Fast HMR, type safety, purpose-built graph viz (`React Flow`) and charts (`Recharts`) |
| 6 | **Backend** | Node.js + Express (JavaScript) | Lightweight REST API, fast iteration for simulation math and Mongoose models |
| 7 | **Database** | MongoDB Atlas (free tier M0) / Local Mongo in Docker | Document model fits service graphs, policies, and experiment results |
| 8 | **Auth** | JWT + Passport.js (local strategy) | Stateless API auth with per-user project isolation (`{ userId: req.user._id }`) |
| 9 | **Containerization** | Docker + Docker Compose (MVP on single EC2) | Same Docker images upgradeable to Kubernetes in Phase 2 |
| 10 | **CI/CD** | GitHub Actions | Automated `lint -> test -> build -> Docker push -> Ansible deploy -> Puppet -> Nagios` |
