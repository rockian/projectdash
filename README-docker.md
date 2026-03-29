# Docker Compose Deployment

This project can be deployed using Docker Compose with the following services:

## Services
- **postgres**: PostgreSQL 15 database
- **backend**: Node.js Express API server
- **frontend**: React application served by Nginx

## Quick Start

1. **Build and start all services:**
   ```bash
   docker-compose up --build
   ```

2. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - Database: localhost:5432 (adminer available at http://localhost:8080 if enabled)

3. **Stop all services:**
   ```bash
   docker-compose down
   ```

## Development Workflow

### First Time Setup
1. Start the services:
   ```bash
   docker-compose up --build
   ```

2. Initialize the database:
   ```bash
   docker-compose exec backend npm run db:push
   docker-compose exec backend npm run db:seed
   ```

### Normal Development
- Frontend changes: Hot reload is enabled
- Backend changes: Restart the backend service to apply changes
- Database changes: Run migrations as needed

## Environment Variables

The following environment variables can be set in a `.env` file:

```env
# Database
POSTGRES_DB=projectdash
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres

# Backend
PORT=3001
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/projectdash
CLIENT_URL=http://localhost:3000

# Frontend
VITE_API_URL=http://localhost:3001/api/v1
```

## Useful Commands

### View logs
```bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

### Execute commands in containers
```bash
# Run database migrations
docker-compose exec backend npm run db:migrate

# Run tests
docker-compose exec backend npm test
docker-compose exec frontend npm test

# Access the database
docker-compose exec postgres psql -U postgres -d projectdash
```

### Cleanup
```bash
# Stop and remove containers
docker-compose down

# Stop and remove containers with volumes (complete cleanup)
docker-compose down -v

# Remove unused images
docker image prune -f
```

## Port Mapping

| Service | Host Port | Container Port |
|---------|-----------|----------------|
| Frontend | 3000 | 3000 |
| Backend | 3001 | 3001 |
| PostgreSQL | 5432 | 5432 |
