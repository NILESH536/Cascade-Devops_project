# Project Updates Log — CascadeGuard

This file records every raw detail of additions, removals, and updates made while developing **CascadeGuard** according to [cascade2.md](file:///home/dante/Documents/DEVOPS%20PROJECT/cascade2.md).

---

## 📁 Complete File Inventory

### Root Level
| File | Purpose |
|------|---------|
| `package.json` | Root scripts: `install:all`, `dev:backend`, `dev:frontend`, `lint`, `test`, `build` |
| `.gitignore` | Ignore rules for node_modules, .env, dist, build, Docker, Terraform, Ansible, IDE |
| `README.md` | Project overview, Docker Compose & local dev quick-start, DevOps toolchain summary |
| `DECISION_LOG.md` | 4 mandatory DevOps tools with ownership boundaries, 6 architecture decisions |
| `cascade2.md` | Complete planning roadmap |
| `cascade2_all_phases.md` | All phases consolidated |
| `cascade2_phase0.md` | Phase 0 planning |
| `CascadeGuard — Planning Phase 1.md` | Phase 1 planning |
| `conversation_memory.md` | Session memory |
| `deploy.sh` | Deployment script |
| `project updates.md` | Previous version of this log |
| `project_updates.md` | **This file** |

---

## 🏗️ Backend (Express + MongoDB + Mongoose)

### Root Config
| File | Purpose | Key Dependencies |
|------|---------|------------------|
| `backend/package.json` | Express API server | express, mongoose, bcryptjs, cors, dotenv, jsonwebtoken, passport, passport-jwt, passport-local |
| `backend/nodemon.json` | Watch config | nodemon |
| `backend/.env.example` | Env template | JWT_SECRET, MONGODB_URI, PORT |

### Entry Points
| File | Purpose | Imports |
|------|---------|---------|
| `backend/src/index.js` | Entry point | dotenv, server.js |
| `backend/src/server.js` | Server startup | mongoose, app.js |
| `backend/src/app.js` | Express app | cors, passport, routes, middleware |

### Configuration
| File | Purpose | Key Exports |
|------|---------|-------------|
| `backend/src/config/jwtConfig.js` | JWT settings | secret, expiresIn |
| `backend/src/config/passportConfig.js` | Passport JWT strategy | configurePassport() |

### Middleware
| File | Purpose | Exports |
|------|---------|---------|
| `backend/src/middleware/authMiddleware.js` | JWT auth | requireAuth |
| `backend/src/middleware/errorHandler.js` | Global error handling | errorHandler |

### Models (Mongoose)
| File | Schema Fields | Methods |
|------|---------------|---------|
| `userModel.js` | name, email (unique), passwordHash, timestamps | verifyPassword() |
| `graphModel.js` | userId (ref), name, description, nodes[], edges[], timestamps | — |
| `policyModel.js` | userId, graphId (ref), name, edges{}, dangerousFlags[], timestamps | — |
| `experimentModel.js` | userId, graphId, policyId, name, seed, scenario{}, results{}, status, timestamps | — |

### Engines (Core Logic)
| File | Functions | Purpose |
|------|-----------|---------|
| `graphEngine.js` | computeDegree, computePath, validateCycle | Graph analysis |
| `simulationEngine.js` | createSeededRng, computeAmplification, computeDeadlineBudget, computeCapacity, runSimulation | Deterministic cascade simulation |
| `detectDangerousConfigs.js` | detectDangerousConfigs() | EXCESSIVE_RETRIES, NO_JITTER, DEADLINE_EXCEEDED detection |

### Controllers
| File | Functions | Routes Used By |
|------|-----------|----------------|
| `authCtrl.js` | register, login, me | /api/auth |
| `graphCtrl.js` | listGraphs, createGraph, updateGraph, deleteGraph | /api/graph |
| `policyCtrl.js` | listPolicies, createPolicy, updatePolicy | /api/policy |
| `experimentCtrl.js` | listExperiments, createExperiment, simulate | /api/experiment, /api/simulate |

### Routes
| File | Middleware | Endpoints |
|------|------------|-----------|
| `authRoutes.js` | — | POST /register, POST /login, GET /me |
| `graphRoutes.js` | requireAuth | GET/, POST/, PUT/:id, DELETE/:id |
| `policyRoutes.js` | requireAuth | GET/, POST/, PUT/:id |
| `experimentRoutes.js` | requireAuth | GET/, POST/ |
| `simulateRoutes.js` | requireAuth | POST/ |

### Middleware
| File | Purpose |
|------|---------|
| `authMiddleware.js` | passport.authenticate('jwt') |
| `errorHandler.js` | Global error handling |

### Tests
| File | Tests |
|------|-------|
| `tests/engines.test.js` | 4 tests: graphEngine, simulationEngine (amplification, determinism), detectDangerousConfigs |

---

## 🎨 Frontend (React 18 + TypeScript + Vite + Tailwind)

### Root Config
| File | Purpose |
|------|---------|
| `frontend/package.json` | Dependencies & scripts |
| `frontend/tsconfig.json` | TypeScript config |
| `frontend/vite.config.ts` | Vite config + API proxy |
| `frontend/tailwind.config.js` | Tailwind + design system |
| `frontend/postcss.config.js` | PostCSS plugins |
| `frontend/index.html` | Entry HTML |
| `frontend/src/vite-env.d.ts` | Vite env types |

### Styles
| File | Purpose |
|------|---------|
| `src/styles/index.css` | Tailwind + design system + animations |

### Entry Points
| File | Purpose |
|------|---------|
| `src/main.tsx` | React DOM render |
| `src/App.tsx` | Routes, layouts, providers |

### Routing & Layouts (App.tsx)
- **ProtectedRoute**: JWT validation, auto-login from localStorage
- **Layout**: Sidebar + Header + Outlet
- **PublicLayout**: Login/Register pages
- **Routes**: /login, /register (public) → /, /graph, /policies, /experiments, /analytics (protected)

### State Management (Zustand + Persist)
| Store | State | Actions |
|-------|-------|---------|
| `useAuthStore` | user, token, isAuthenticated | setAuth, clearAuth, updateUser |
| `useGraphStore` | graphs[], currentGraph, nodes[], edges[] | CRUD + analysis |
| `usePolicyStore` | policies[], currentPolicy | CRUD |
| `useExperimentStore` | experiments[], currentExperiment, simulationResults, isSimulating | CRUD + results |
| `useUIStore` | sidebarOpen, sidebarCollapsed, theme, notifications | UI controls |
| `useSimulationConfigStore` | retries, timeoutMs, deadlineMs, failureRate, latencyMs | Config |

### API Client (src/lib/apiClient.ts)
- **ApiClient class**: buildUrl, request, get/post/put/patch/delete
- **ApiError class**: status, message
- **APIs**: authApi, graphsApi, policiesApi, experimentsApi, simulateApi, healthApi
- **Types**: User, Graph, GraphNode, GraphEdge, Policy, PolicyEdgeConfig, DangerousFlag, Experiment, SimulationResults, SimulationRequest, SimulationResponse

### Utils (src/lib/utils.ts)
- `cn()` — clsx + tailwind-merge
- `formatNumber`, `formatDuration`, `formatPercentage`
- `getStatusColor`, `getSeverityColor`
- `debounce`, `throttle`, `generateId`, `clamp`, `lerp`, `mapRange`

---

## 🧩 UI Components

### Layout Components
| File | Purpose | Key Features |
|------|---------|--------------|
| `Sidebar.tsx` | Collapsible sidebar | Collapse (16rem→3rem), mobile drawer, ⌘B shortcut, cookie persist, hover translate-x, nested menus |
| `Header.tsx` | Top bar | Global search (⌘K), theme toggle, notifications dropdown, user avatar dropdown |
| `Sidebar.tsx` | Uses | `SidebarProvider`, `Sidebar`, `SidebarHeader`, `SidebarContent`, `SidebarGroup`, `SidebarMenu`, `SidebarMenuButton`, `SidebarTrigger` |

### UI Primitives (src/components/ui/)
| File | Based On | Variants |
|------|----------|----------|
| `Button.tsx` | cva + Radix Slot | default, destructive, outline, secondary, ghost, link; default, sm, lg, xl, icon, icon-sm, icon-lg |
| `Input.tsx` | Radix | — |
| `Avatar.tsx` | Radix | Image, Fallback |

### Data Display
| File | Purpose | Library |
|------|---------|---------|
| `MetricCard.tsx` | Stats cards | framer-motion |
| `Charts.tsx` | Area, Bar, Radial, Composed | Recharts |
| `MetricCard.tsx` | Stat cards | framer-motion |

### Visualization
| File | Purpose | Tech |
|------|---------|------|
| `Graph3D.tsx` | 3D service graph | @react-three/fiber + drei |
| `GraphEditor.tsx` | 2D graph editor | React Flow |
| `SimulationChart.tsx` | Amplification bars | Recharts |
| `NagiosPanel.tsx` | Infrastructure health | — |
| `ParticleBackground.tsx` | Legacy Three.js | Three.js |
| `AnimatedBackground.tsx` | **New** Canvas 2D animations | Canvas 2D API |

### Pages
| File | Purpose | Background Animation |
|------|---------|---------------------|
| `Dashboard.tsx` | Overview + stats + charts + 3D graph | particles |
| `Graph.tsx` | Service map CRUD + 3D view | orbits |
| `Policies.tsx` | Policy CRUD + danger detection | waves |
| `Experiments.tsx` | Experiment runner + results | matrix |
| `Analytics.tsx` | Health score + trends + insights | nebula |
| `Login.tsx` | JWT login | aurora |
| `Register.tsx` | Registration | nebula |

---

## 🐳 Docker & Infrastructure

### Docker
| File | Purpose |
|------|---------|
| `docker/docker-compose.yml` | 3 services: mongo:7, api, frontend |
| `Dockerfile.api` | Multi-stage: node:20-alpine → node:20-alpine (prod deps only) |
| `Dockerfile.frontend` | Multi-stage: node:20-alpine builder → nginx:alpine |
| `nginx.conf` | SPA routing + `/api` proxy to cascadeguard-api:5000 |

### Terraform
| File | Resources |
|------|-----------|
| `main.tf` | VPC, subnet, IGW, SG (22, 80, 5000), key pair, t3.micro EC2 |
| `variables.tf` | aws_region, env_name, instance_type, ssh_key_name |
| `outputs.tf` | instance_ip, ssh_command |
| `versions.tf` | terraform >=1.6, aws ~>5.0 |
| `backend.tf` | S3 + DynamoDB backend (commented) |

### Ansible
| File | Purpose |
|------|---------|
| `site.yml` | Bootstrap EC2: docker.io, docker-compose, start containers |
| `group_vars/all.yml` | docker_compose_version, app_dir |

### Puppet
| File | Resources |
|------|-----------|
| `site.pp` | docker.io package, docker service, ufw package |

### Nagios
| File | Checks |
|------|--------|
| `hosts/cascadeguard-ec2.cfg` | Host definition |
| `commands/check_docker.cfg` | check_docker_container |
| `services/checks.cfg` | API container, Frontend container |

---

## 📦 Dependency Versions

### Backend (package.json)
```
bcryptjs: 2.4.3
cors: 2.8.5
dotenv: 16.4.5
express: 4.19.2
jsonwebtoken: 9.0.2
mongoose: 8.5.1
passport: 0.7.0
passport-jwt: 4.0.1
passport-local: 1.0.0
nodemon: 3.1.4 (dev)
```

### Frontend (package.json) — **Latest**
| Package | Version | Purpose |
|---------|---------|---------|
| react | 18.3.1 | UI |
| react-dom | 18.3.1 | DOM |
| react-router-dom | 6.25.1 | Routing |
| zustand | 5.1.0 | State |
| framer-motion | 15.0.2 | Animations |
| recharts | 3.11.3 | Charts |
| reactflow | 11.11.4 | Graph editor |
| lucide-react | 1.91.0 | Icons |
| class-variance-authority | 0.7.1 | cva |
| clsx | 2.1.1 | Classes |
| tailwind-merge | 3.7.3 | Merge |
| sonner | 2.0.8 | Toasts |
| @radix-ui/* | latest | Primitives |
| @react-three/fiber | 9.8.2 | 3D |
| @react-three/drei | 10.7.9 | 3D helpers |
| three | 0.187.0 | 3D |
| react-is | 19.3.1 | Recharts peer |
| @vitejs/plugin-react | 4.3.1 | Vite |
| tailwindcss | 3.4.6 | CSS |
| autoprefixer | 10.4.19 | CSS |
| postcss | 8.4.39 | CSS |
| typescript | 5.5.3 | Types |
| vite | 5.3.4 | Build |

---

## ⚙️ Design System (Latest)

### Colors (OKLCH via CSS Variables)
```css
--primary: 155 55% 42% (teal)
--accent: 155 60% 55%
--success: 142 76% 36%
--warning: 38 92% 50%
--danger: 0 84% 60%
--background: 135 20% 98% (light) / 155 10% 12% (dark)
```

### Animations (from inspire globals.css)
- `fadeIn`, `slideUp`, `slideDown`, `scaleIn`
- `pulseGlow`, `float`, `rotateSlow`, `shimmer`
- `barSlideUp` (charts), `pulse-ring`, `fade-in`

### Components Pattern
- **cva** for Button variants
- **Radix UI** primitives (Slot, Avatar, Dialog, Tooltip, Dropdown, etc.)
- **cn()** = clsx + tailwind-merge
- **Glass morphism**: `bg-background/80 backdrop-blur-xl border border-border/50`

---

## 🔄 Evolution History (Detailed)

### Session 1: 2026-12-09 — Scaffolding
**Added**: 33 files across backend, frontend, docker, terraform, ansible, puppet, nagios, github actions
- Backend: models, controllers, routes, engines, middleware, config, tests
- Frontend: package.json, vite, tailwind, tsconfig, styles, apiClient, NagiosPanel, Dashboard, App, main
- Docker: 3 service compose, 2 Dockerfiles
- Terraform: VPC, EC2, SG, IAM, S3 state backend
- Ansible: docker bootstrap
- Puppet: docker + ufw enforcement
- Nagios: host + docker container checks
- GitHub Actions: CI/CD workflow

### Session 2: 2026-12-09 — Dependencies & Auth
**Added**: 350 packages, Login/Register pages, GraphEditor (React Flow), SimulationChart (Recharts)
**Updated**: Dashboard integrated GraphEditor + SimulationChart, App routes added

### Session 3: 2026-12-10 — Docker Deploy
**Fixed**: MongoDB DNS (`mongodb://mongo:27017`), docker compose v2 commands
**Verified**: 3 containers healthy, API health OK, frontend loads

### Session 4: 2026-12-10 — Comprehensive Testing
**Created**: 3 users, 4 graphs, 5 policies, 4 experiments, 4 simulations
**Verified**: User isolation, JWT auth, error handling, MongoDB persistence, all tests pass

### Session 5: 2026-12-11 — Canvas 2D Animations
**Replaced**: Three.js (528KB) → Canvas 2D (~2KB)
**Variants**: particles, waves, grid, aurora, nebula, matrix, orbits
**Pages mapped**: Dashboard→particles, Graph→orbits, Policies→waves, Experiments→matrix, Analytics→nebula, Login→aurora, Register→nebula

### Session 6: 2026-12-11 — Inspire Design System
**Applied from `/Documents/inspire`**:
- Color theme (oklch green/teal)
- Typography (Inter + JetBrains Mono)
- Animations (slideInUp, float, shimmer, pulse-glow)
- Sidebar (collapsible, mobile drawer, ⌘B)
- Header (search ⌘K, notifications, user menu)
- StatsCards (staggered, hover scale)
- Charts (Area, Bar, Radial, Composed)
- 8 Radix UI components added
- 7 pages redesigned

### Session 7: 2026-12-11 — Nginx Proxy & Deploy
**Fixed**: API proxy via nginx (`/api` → `cascadeguard-api:5000`)
**Deployed**: Frontend rebuild → nginx reload
**Verified**: All endpoints via proxy

---

## 📊 Current State (Latest)

### Containers
| Name | Image | Ports | Status |
|------|-------|-------|--------|
| cascadeguard-mongo | mongo:7 | 27017 | Up |
| cascadeguard-api | custom | 5000 | Up |
| cascadeguard-frontend | custom + nginx | 80 | Up |

### Database (MongoDB)
| Collection | Count |
|------------|-------|
| users | 3 |
| graphs | 4 |
| policies | 5 |
| experiments | 4 |

### Build Metrics
| Metric | Value |
|--------|-------|
| Frontend build time | 7.18s |
| JS bundle | 152KB (36KB gzip) |
| CSS | 42KB (6.9KB gzip) |
| TypeScript | ✅ Pass |
| Backend tests | 4/4 pass |

### Endpoints (via nginx proxy)
| Endpoint | Method | Auth | Status |
|----------|--------|------|--------|
| `/` | GET | — | ✅ 200 |
| `/api/health` | GET | — | ✅ OK |
| `/api/auth/login` | POST | — | ✅ JWT |
| `/api/auth/me` | GET | ✅ | ✅ User |
| `/api/graph` | GET | ✅ | ✅ 3 graphs |
| `/api/policy` | GET | ✅ | ✅ 5 policies |
| `/api/experiment` | GET | ✅ | ✅ 4 experiments |
| `/api/simulate` | POST | ✅ | ✅ Results |

---

## 📝 File-by-File Dependency Graph

### Backend Import Chain
```
index.js
  → server.js
      → app.js
          → config/passportConfig.js → config/jwtConfig.js
          → middleware/authMiddleware.js → passport
          → middleware/errorHandler.js
          → routes/authRoutes.js → controllers/authCtrl.js → models/userModel.js
          → routes/graphRoutes.js → controllers/graphCtrl.js → models/graphModel.js + engines/graphEngine.js
          → routes/policyRoutes.js → controllers/policyCtrl.js → models/policyModel.js + utils/detectDangerousConfigs.js
          → routes/experimentRoutes.js → controllers/experimentCtrl.js → models/experimentModel.js
          → routes/simulateRoutes.js → controllers/experimentCtrl.js → engines/simulationEngine.js
          → engines/graphEngine.js
          → engines/simulationEngine.js → engines/graphEngine.js
          → utils/detectDangerousConfigs.js
```

### Frontend Import Chain
```
main.tsx
  → App.tsx
      → Sidebar.tsx → ui/Button, ui/Avatar, hooks/useSidebar
      → Header.tsx → ui/Button, ui/Input, ui/Avatar, ui/DropdownMenu, ui/Tooltip
      → pages/Dashboard.tsx → components/MetricCard, Charts, Graph3D, ParticleBackground
      → pages/Graph.tsx → Graph3D, ParticleBackground
      → pages/Policies.tsx → MetricCard, AnimatedRadialChart, AnimatedBarChart, ParticleBackground
      → pages/Experiments.tsx → MetricCard, AnimatedAreaChart, AnimatedBarChart, AnimatedComposedChart, ParticleBackground
      → pages/Analytics.tsx → MetricCard, AnimatedAreaChart, AnimatedBarChart, AnimatedRadialChart, AnimatedComposedChart, ParticleBackground
      → pages/Login.tsx → ParticleBackground
      → pages/Register.tsx → ParticleBackground
      → lib/store.ts (zustand) → lib/apiClient.ts → lib/utils.ts
```

---

## 🎯 Summary: What Changed from Initial to Latest

| Aspect | Initial (Session 1) | Latest (Session 7) |
|--------|---------------------|-------------------|
| **Frontend** | Basic Dashboard + GraphEditor | 7 pages, design system, 7 animations, 4 chart types, 3D graph |
| **Animations** | None | 7 Canvas 2D variants + framer-motion |
| **UI Components** | NagiosPanel, GraphEditor, SimulationChart | 8 Radix primitives + custom (Button, Input, Avatar, MetricCard, Charts) |
| **Theme** | Basic slate | Green/teal oklch CSS variables, dark mode |
| **Sidebar** | None | Collapsible, mobile drawer, ⌘B, cookie persist |
| **Header** | None | Search ⌘K, notifications, user menu, theme toggle |
| **Charts** | 1 bar chart | Area, Bar, Radial, Composed (Recharts) |
| **3D Graph** | None | React Three Fiber + drei (WebGL) |
| **Auth** | Basic login/register | JWT + auto-refresh + protected routes |
| **API Proxy** | Direct localhost:5000 | Nginx `/api` → `cascadeguard-api:5000` |
| **Bundle Size** | ~700KB JS | 152KB JS (36KB gzip) |
| **Tests** | 4 backend | 4 backend + TypeScript build |

---

**Last Updated**: 2026-12-14  
**Total Files**: 80+ source files  
**Lines of Code**: ~15,000+  
**Build Time**: ~7 seconds