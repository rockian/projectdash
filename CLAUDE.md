# Project Tracker Dashboard — Project Instructions

> Extends `~/.claude/CLAUDE.md` (WonderDev global rules apply).
> Rules here take precedence over the global file.

---

## 📌 Project Overview

**Name:** Project Dash  
**Purpose:** A lightweight web dashboard to create, track, and manage projects and tasks — with status boards, priorities, and team assignments.  
**Type:** Full-stack web application  

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript |
| Styling | Tailwind CSS |
| State management | Zustand |
| Backend | Node.js + Express |
| Database | PostgreSQL via Prisma ORM |
| Auth | JWT (access + refresh token pattern) |
| Testing | Vitest (unit) + Playwright (e2e) |
| Linter / Formatter | ESLint + Prettier |

---

## 📁 Project Structure

```
project-tracker/
├── .claude/
│   └── CLAUDE.md           # This file
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route-level page components
│   │   ├── stores/         # Zustand state stores
│   │   ├── hooks/          # Custom React hooks
│   │   ├── api/            # API client functions (one file per domain)
│   │   └── types/          # Shared TypeScript types
│   └── tests/
│       └── e2e/            # Playwright end-to-end tests
├── server/                 # Express backend
│   ├── src/
│   │   ├── routes/         # Express route handlers (one file per resource)
│   │   ├── controllers/    # Business logic
│   │   ├── services/       # External integrations and complex operations
│   │   ├── middleware/      # Auth, validation, error handling
│   │   ├── prisma/         # Prisma schema and migrations
│   │   └── types/          # Server-side TypeScript types
│   └── tests/
│       └── unit/           # Vitest unit tests
├── shared/                 # Types and constants shared by client and server
└── docs/
    └── adr/                # Architecture Decision Records
```

---

## 🗄️ Domain Model

### Core entities

```
User
  id, email, name, avatarUrl, role (admin | member), createdAt

Project
  id, name, description, status (active | archived), ownerId, createdAt

Task
  id, title, description, status (backlog | in_progress | review | done)
  priority (low | medium | high | urgent)
  projectId, assigneeId, dueDate, createdAt, updatedAt

Comment
  id, content, taskId, authorId, createdAt
```

### Relationships
- A `Project` has many `Tasks`
- A `User` can be assigned many `Tasks`
- A `Task` has many `Comments`
- A `User` can own many `Projects`

---

## 🛣️ API Conventions

- Base path: `/api/v1`
- REST resources: plural nouns — `/projects`, `/tasks`, `/users`
- Nested routes for owned resources: `/projects/:projectId/tasks`
- Auth required on all routes except `POST /auth/login` and `POST /auth/register`
- Responses always follow this envelope:

```json
// Success
{ "data": <payload>, "meta": { "total": 0, "page": 1 } }

// Error
{ "error": { "code": "TASK_NOT_FOUND", "message": "Human-readable message" } }
```

- HTTP status codes: `200` OK, `201` Created, `400` Validation error, `401` Unauthenticated, `403` Forbidden, `404` Not found, `409` Conflict, `500` Server error

---

## 🎨 Frontend Conventions

### Component rules
- One component per file, filename matches component name
- Co-locate styles, logic, and markup — no separate CSS files
- Props interfaces named `<ComponentName>Props`
- Use custom hooks to extract logic from components — keep JSX lean

### State management
- Server state: fetch directly in components or hooks via `api/` functions
- Client/UI state: Zustand stores in `client/src/stores/`
- One store per domain: `useProjectStore`, `useTaskStore`, `useAuthStore`
- No prop drilling beyond 2 levels — use a store instead

### Tailwind
- No custom CSS unless Tailwind genuinely cannot do it
- Extract repeated class groups into a component, not a custom class
- Dark mode: use `dark:` variants — do not hardcode dark colours

---

## 🔒 Auth Flow

```
Login → POST /auth/login → { accessToken, refreshToken }
                               ↓
                    Store accessToken in memory (not localStorage)
                    Store refreshToken in httpOnly cookie
                               ↓
              Attach accessToken as Bearer on every API request
                               ↓
              On 401 → POST /auth/refresh → new accessToken
```

- **Never** store the access token in `localStorage` or `sessionStorage`
- Refresh token rotation: issue a new refresh token on every refresh call

---

## 🧪 Testing Rules

### Unit tests (Vitest)
- Cover all controller and service functions
- Mock Prisma using `prisma-mock` — never hit a real database in unit tests
- File convention: `auth.controller.test.ts` lives next to `auth.controller.ts`

### E2E tests (Playwright)
- Cover the critical user journeys:
  1. Register → Login → Logout
  2. Create project → Create task → Move task across statuses
  3. Assign task to user → Add comment
- Use a dedicated test database seeded before each run
- Never depend on test execution order

---

## 🗃️ Database & Migrations

- All schema changes go through Prisma migrations — never edit the DB directly
- Migration naming: `YYYYMMDD_short_description` (e.g. `20240315_add_task_priority`)
- Seed file at `server/prisma/seed.ts` — must be idempotent
- Soft-delete pattern for Projects and Tasks: add `deletedAt` instead of hard delete

---

## 🚀 WonderDev Workflows for This Project

### Adding a new feature (e.g. "Task comments")
```
wonderdev-architect  → design schema change + API routes + component structure
wonderdev-coder      → implement migration, routes, controller, React component
wonderdev-reviewer   → audit for security (auth checks), API consistency, UI edge cases
```

### Fixing a bug
```
wonderdev-coder      → fix with minimal blast radius
wonderdev-reviewer   → confirm fix does not introduce regressions
```

### Refactor or performance work
```
wonderdev-architect  → assess impact and propose approach
wonderdev-coder      → implement
wonderdev-reviewer   → verify behaviour is unchanged
```

---

## ⚠️ Project-Specific Rules

1. **No direct Prisma calls in route handlers** — always go through a controller and service layer.
2. **All user input validated with Zod** before it reaches a controller.
3. **No `any` in TypeScript** — use `unknown` and narrow it.
4. **Pagination is mandatory** on all list endpoints — default page size: 20, max: 100.
5. **Every DB query must have a timeout** — set at the Prisma client level.
6. **Feature flags**: new major features behind an `isEnabled` flag in a `features` table until stable.

---

## 🔗 Useful References

- Prisma docs: https://www.prisma.io/docs
- Zustand docs: https://docs.pmnd.rs/zustand
- Playwright docs: https://playwright.dev/docs/intro
- ADRs: `docs/adr/` — read before making architectural decisions
