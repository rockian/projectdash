# Project Dash

A lightweight full-stack web application for creating, tracking, and managing projects and tasks with status boards, priorities, and team assignments.

## Features

- User authentication (register, login, JWT with refresh tokens)
- Project management (create, read, update, soft delete)
- Task management with kanban board (backlog, in_progress, review, done)
- Priority levels (low, medium, high, urgent)
- Task assignment and due dates
- Commenting on tasks
- Responsive UI with dark mode support

## Tech Stack

**Frontend:**
- React 18 + TypeScript
- Tailwind CSS for styling
- Zustand for state management
- Axios for API communication
- React Router for navigation

**Backend:**
- Node.js + Express
- TypeScript
- Prisma ORM with PostgreSQL
- JWT authentication (access + refresh tokens)
- Zod validation

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database

### Installation

1. Clone the repository and navigate to the project directory.

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:

   **Server (.env):**
   ```env
   DATABASE_URL=postgresql://user:password@localhost:5432/projectdash
   JWT_SECRET=your-secret-key-change-this
   JWT_REFRESH_SECRET=your-refresh-secret-change-this
   CLIENT_URL=http://localhost:5173
   NODE_ENV=development
   ```

   **Client (client/.env):**
   ```env
   VITE_API_URL=/api
   ```

4. Set up the database:
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

5. Start the development servers:
   ```bash
   npm run dev
   ```

   This runs both the backend (port 3001) and frontend (port 5173) concurrently.

6. Open http://localhost:5173 in your browser.

### Demo Credentials

- Email: demo@example.com
- Password: password123

## Project Structure

```
projectdash/
├── client/                 # React frontend
├── server/                 # Express backend
├── shared/                 # Shared TypeScript types
├── package.json           # Root package.json with workspaces
├── tsconfig.json          # Base TypeScript config
└── CLAUDE.md             # Project instructions for Claude Code
```

## Available Scripts

```bash
# Development
npm run dev              # Start both frontend and backend
npm run dev:server      # Start only the backend
npm run dev:client      # Start only the frontend

# Build
npm run build           # Build all workspaces

# Database
npm run db:generate     # Generate Prisma client
npm run db:push         # Push schema to database
npm run db:migrate      # Create and run migration
npm run db:seed         # Seed the database

# Testing (when implemented)
npm run test           # Run all tests
npm run test:server    # Run server tests
npm run test:client    # Run client tests
npm run test:e2e       # Run e2e tests

# Code quality
npm run lint           # Run ESLint
```

## API Endpoints

All endpoints are prefixed with `/api/v1`.

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - Logout (clears refresh cookie)

### Projects
- `GET /projects` - List user's projects (paginated)
- `POST /projects` - Create project
- `GET /projects/:id` - Get project by ID
- `PATCH /projects/:id` - Update project
- `DELETE /projects/:id` - Soft delete project

### Tasks
- `GET /tasks` - List tasks (supports filtering by projectId, assigneeId)
- `POST /tasks` - Create task
- `GET /tasks/:id` - Get task by ID
- `PATCH /tasks/:id` - Update task
- `DELETE /tasks/:id` - Soft delete task

### Comments
- `GET /comments/task/:taskId` - Get comments for a task
- `POST /comments` - Create comment
- `DELETE /comments/:id` - Delete comment

### Users
- `GET /users/me` - Get current user
- `GET /users/:id` - Get user by ID

## Database Schema

Core entities:
- **User**: id, email (unique), password (hashed), name, avatarUrl, role
- **Project**: id, name, description, status, ownerId (FK to User)
- **Task**: id, title, description, status, priority, projectId (FK), assigneeId (FK), dueDate
- **Comment**: id, content, taskId (FK), authorId (FK)
- **Feature**: feature flags table

All deletes are soft deletes using the `deletedAt` field.

## Testing

Unit tests use Vitest. E2E tests use Playwright.

```bash
npm run test           # All tests
npm run test:e2e       # Only e2e tests
```

## Security Features

- Passwords hashed with bcrypt (10 rounds)
- JWT access tokens (15 min expiry) + refresh tokens (7 day expiry)
- Refresh tokens stored in httpOnly cookies
- All API routes validate user via middleware
- Soft delete pattern for data retention
- Input validation with Zod schemas
- Pagination enforced on all list endpoints

## Contributing

This project follows the WonderDev agent workflow using Claude Code:

1. Feature design: `wonderdev-architect`
2. Implementation: `wonderdev-coder`
3. Code review: `wonderdev-reviewer`

See `.claude/CLAUDE.md` for coding standards and conventions.