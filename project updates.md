# Project Updates Log — CascadeGuard

This file records every raw detail of additions, removals, and updates made while developing **CascadeGuard** according to [cascade2.md](file:///home/dante/Documents/DEVOPS%20PROJECT/cascade2.md).

---

## 2026-12-09 — Session Start: Project Initialization & Scaffolding

### Added
- `project updates.md`: Created this raw change log to track every addition, removal, and update.
- `.gitignore`: Added root ignore rules for `node_modules/`, `.env`, `dist/`, `build/`, Docker, Terraform state/plans, Ansible `.retry`, and IDE files.
- `DECISION_LOG.md`: Documented the 4 mandatory DevOps tools (Terraform, Ansible, Puppet, Nagios) with explicit ownership boundaries and 6 application/architecture decisions.
- `README.md`: Added project overview, Docker Compose & local dev quick-start instructions, and DevOps toolchain summary.
- `package.json`: Added root npm scripts (`install:all`, `dev:backend`, `dev:frontend`, `lint`, `test`, `build`).
- `backend/package.json`, `backend/.env.example`, `backend/nodemon.json`: Configured Express API dependencies, environment template, and nodemon watch settings.
- `backend/src/engines/graphEngine.js`: Implemented `computeDegree()`, `computePath()`, and `validateCycle()`.
- `backend/src/engines/simulationEngine.js`: Implemented `createSeededRng()`, `computeAmplification()`, `computeDeadlineBudget()`, `computeCapacity()`, and `runSimulation()`.
- `backend/src/utils/detectDangerousConfigs.js`: Implemented `detectDangerousConfigs()` for `EXCESSIVE_RETRIES`, `NO_JITTER`, and `DEADLINE_EXCEEDED`.
- `backend/src/models/`: Added `userModel.js`, `graphModel.js`, `policyModel.js`, `experimentModel.js`.
- `backend/src/config/`: Added `jwtConfig.js` and `passportConfig.js`.
- `backend/src/middleware/`: Added `authMiddleware.js` and `errorHandler.js`.
- `backend/src/controllers/`: Added `authCtrl.js`, `graphCtrl.js`, `policyCtrl.js`, `experimentCtrl.js`.
- `backend/src/routes/`: Added `authRoutes.js`, `graphRoutes.js`, `policyRoutes.js`, `experimentRoutes.js`, `simulateRoutes.js`.
- `backend/src/app.js`, `backend/src/server.js`, `backend/src/index.js`: Wired Express app, `/api/health`, MongoDB connection, and server startup.
- `backend/tests/engines.test.js`: Added 4 unit tests covering `graphEngine`, `simulationEngine`, seeded determinism, and `detectDangerousConfigs`.
- `frontend/`: Added `package.json`, `index.html`, `tsconfig.json`, `vite.config.ts`, `tailwind.config.js`, `src/styles/index.css`, `src/lib/apiClient.ts`, `src/components/NagiosPanel.tsx`, `src/pages/Dashboard.tsx`, `src/App.tsx`, `src/main.tsx`.
- `docker/`: Added `Dockerfile.api`, `Dockerfile.frontend`, `docker-compose.yml`.
- `terraform/`: Added `versions.tf`, `variables.tf`, `main.tf`, `outputs.tf`, `backend.tf`.
- `ansible/`: Added `hosts`, `group_vars/all.yml`, `site.yml`.
- `puppet/manifests/site.pp`: Added steady-state enforcement manifest for `docker.io`, `docker` service, and `ufw`.
- `nagios/`: Added `hosts/cascadeguard-ec2.cfg`, `commands/check_docker.cfg`, `services/checks.cfg`.
- `.github/workflows/ci-cd.yml`: Added GitHub Actions workflow for backend tests and frontend build.

### Removed
- None.

### Updated
- `project updates.md`: Logged all scaffolded files and verification results.

### Verification
- `node --test backend/tests/engines.test.js`: **4/4 passed** (0 failed, 0 skipped).

---

## 2026-12-09 — Dependencies, Interactive Graph Editor, Recharts, & Auth Pages

### Added
- `backend/node_modules/` & `backend/package-lock.json`: Installed 139 backend packages.
- `frontend/node_modules/` & `frontend/package-lock.json`: Installed 211 frontend packages.
- `frontend/src/pages/Login.tsx`: Added JWT login page calling `/api/auth/login`.
- `frontend/src/pages/Register.tsx`: Added registration page calling `/api/auth/register`.
- `frontend/src/components/GraphEditor.tsx`: Added interactive React Flow dependency graph editor with node creation and edge connections.
- `frontend/src/components/SimulationChart.tsx`: Added Recharts bar chart for retry amplification per service.

### Removed
- None.

### Updated
- `frontend/src/pages/Dashboard.tsx`: Integrated `GraphEditor`, `SimulationChart`, and `Sign In` navigation link.
- `frontend/src/App.tsx`: Added `/login` and `/register` routes.

### Verification
- `npm --prefix backend test`: **4/4 tests passed** (0 failed, 0 skipped).
- `npm --prefix frontend run build`: **`tsc && vite build` succeeded** in 3.37s (`dist/index.html`, `dist/assets/index-5-AsHWA7.css`, `dist/assets/index-8kHDs4pY.js`).
