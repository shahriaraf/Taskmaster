# Task Management System

> Built for Tech Analytica Limited — Full-stack task management with role-based access control and audit logging.

## Tech Stack

| Layer    | Technology |
|----------|-----------|
| Frontend | Next.js 14 (App Router), Tailwind CSS |
| Backend  | NestJS, TypeORM, Passport JWT |
| Database | PostgreSQL 16 |
| Infra    | Docker + Docker Compose |

---

## Quick Start (Clone & Run)

Only **Docker Desktop** is required.

```bash
# 1. Clone
git clone https://github.com/YOUR_USERNAME/task-manager.git
cd task-manager

# 2. Run everything
docker compose up --build

# 3. Open browser
# Frontend → http://localhost:3000
# Backend  → http://localhost:3001
# Swagger  → http://localhost:3001/api
```

> First build takes ~3–5 minutes. After that, just `docker compose up`.

```bash
# Stop
docker compose down

# Stop and wipe database
docker compose down -v
```

---

## Demo Credentials

| Role  | Email             | Password  |
|-------|-------------------|-----------|
| Admin | admin@taskman.com | Admin@123 |
| User  | john@taskman.com  | User@123  |
| User  | jane@taskman.com  | User@123  |

Users are seeded automatically on first backend startup. No manual setup needed.

---

## Role Permissions

| Feature | Admin | User |
|---------|-------|------|
| Create task | ✅ | ❌ |
| Edit task | ✅ | ❌ |
| Delete task | ✅ | ❌ |
| Assign task to user | ✅ | ❌ |
| View all tasks | ✅ | ❌ |
| View own tasks | ✅ | ✅ |
| Update task status | ✅ | ✅ (own tasks only) |
| View audit logs | ✅ | ❌ |

---

## Project Structure

```
task-manager/
├── docker-compose.yml
├── README.md
├── backend/                        # NestJS API
│   ├── Dockerfile
│   └── src/
│       ├── main.ts                 # Bootstrap, CORS, Swagger
│       ├── app.module.ts           # Root module, TypeORM config
│       ├── auth/                   # JWT login & strategy
│       ├── users/                  # User entity + seeder
│       ├── tasks/                  # Task CRUD + role guards
│       ├── audit/                  # Audit log entity & service
│       └── common/                 # RolesGuard, @Roles, @CurrentUser
└── frontend/                       # Next.js 14
    ├── Dockerfile
    └── src/
        ├── app/(admin)/            # Admin pages
        │   ├── admin-dashboard/    # Stats + recent activity
        │   ├── admin-tasks/        # Full task CRUD table
        │   ├── admin-audit-logs/   # Paginated audit log viewer
        │   └── admin-users/        # User list
        ├── app/(user)/             # User pages
        │   ├── user-dashboard/     # Personal task summary
        │   └── user-tasks/         # My tasks + status updater
        ├── app/login/              # Login page
        ├── components/             # Sidebar, Modal, TaskForm, StatusBadge
        └── lib/                    # API client (axios), auth helpers
```

---

## Database Schema

```
users
  id            uuid        PK
  name          varchar
  email         varchar     UNIQUE
  password      varchar     (bcrypt hashed)
  role          enum        admin | user
  createdAt     timestamp

tasks
  id            uuid        PK
  title         varchar
  description   text
  status        enum        PENDING | PROCESSING | DONE
  assignedUserId uuid       FK → users.id
  createdAt     timestamp
  updatedAt     timestamp

audit_logs
  id            uuid        PK
  actorId       uuid        (who did it)
  actorName     varchar
  action        enum        TASK_CREATED | TASK_UPDATED | TASK_DELETED
                            | STATUS_CHANGED | ASSIGNMENT_CHANGED
  taskId        uuid
  taskTitle     varchar
  before        jsonb       (snapshot before change)
  after         jsonb       (snapshot after change)
  createdAt     timestamp
```

---

## API Endpoints

### Auth
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /auth/login | Public |

### Tasks
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | /tasks | Admin |
| POST | /tasks | Admin |
| PATCH | /tasks/:id | Admin |
| DELETE | /tasks/:id | Admin |
| GET | /tasks/my | User |
| PATCH | /tasks/:id/status | User |

### Users
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | /users | Admin |
| GET | /users/assignable | Admin |

### Audit Logs
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | /audit-logs | Admin |

---

## Key Architecture Decisions

**1. Audit Log as a dedicated service**
`AuditService` is injected into `TasksService` and called after every mutation. Each log stores a full `before`/`after` JSON snapshot so changes are fully traceable without querying history.

**2. Role-based guards via decorator pattern**
A custom `@Roles()` decorator + `RolesGuard` reads the role from the JWT payload. No extra database lookup per request — the role is embedded in the token at login.

**3. Predefined users via idempotent seeder**
`UsersService` implements `OnModuleInit` and seeds the three predefined users on every startup. It checks for existence first, so it's safe to run multiple times.

**4. Specific audit actions for traceability**
When a task update includes a status change or reassignment, the service logs both a general `TASK_UPDATED` entry AND a specific `STATUS_CHANGED` / `ASSIGNMENT_CHANGED` entry. This makes filtering and reading the log much cleaner.

**5. Route groups for layout sharing**
Next.js route groups `(admin)` and `(user)` share layouts (sidebar, auth guard) without affecting the URL. Page folders use unique names (`admin-dashboard`, `user-tasks`) to avoid Next.js parallel route conflicts.

---

## AI Prompts Used

This project was built with Claude (Anthropic). Below are the major prompts and the reasoning behind each.

---

**Prompt 1 — Initial architecture analysis**
> *"I need you to understand the requirement and evaluation criteria and make it for me. Analyze first then make it."*
> *(attached the PDF task brief)*

**Why:** Rather than jumping straight to code, I asked Claude to analyze the requirements first so the architecture decisions (audit log pattern, role guard pattern, seeder approach) were deliberate and explained — which directly maps to the evaluation criteria of "architecture decisions" and "code structure."

---

**Prompt 2 — Fixing the Docker build error**

> *"[pasted the full Docker build error log showing Next.js parallel route conflict]*"

**Why:** The error was a Next.js-specific routing constraint (route groups can't share page names). Pasting the full error log gave Claude exact context to identify the root cause and rename all affected directories and internal links in one pass.

---

**Prompt 3 — Deployment guide**
> *"Now how to deploy it in vercel or render?"*

**Why:** To get a practical, platform-specific deployment guide covering the split-service nature of the project (frontend on Vercel, backend + DB on Render), including environment variables, CORS config, and free-tier limitations.

---

**Overall approach:** AI was used to accelerate boilerplate-heavy tasks (entity definitions, DTO classes, Docker config, Tailwind component styling). All architectural decisions — audit log design, role guard pattern, seeder strategy — were intentional design choices made before code generation, not afterthoughts.