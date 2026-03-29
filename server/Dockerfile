# Stage 1: Build the application
FROM node:18 AS builder

WORKDIR /app

# Copy root package files (monorepo uses workspaces with root lockfile)
COPY  ./package-lock.json ./
COPY ./package*.json ./
COPY ./tsconfig.json ./

# Create workspace directories
RUN mkdir -p client server shared

# Copy workspace package.json files
COPY ./shared/package*.json ./shared/
COPY ./shared/tsconfig.json ./shared/
COPY ./server/package*.json ./server/
COPY ./server/tsconfig.json ./server/

# Install dependencies - npm will recognize workspaces from package.json
RUN npm ci

# Copy source code (build context is project root)
COPY ./server/. ./server/
COPY ./shared/. ./shared/

# Generate Prisma client
RUN npm run db:generate -w server

# Build shared first, then server
RUN npm run build -w shared && npm run build -w server

# Stage 2: Production image
FROM node:18 AS production
WORKDIR /app

# Copy production files from builder
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/tsconfig.json ./
COPY --from=builder /app/shared ./shared
COPY --from=builder /app/server/dist ./dist
COPY --from=builder /app/node_modules ./node_modules

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3001/health || exit 1

# Start the application
CMD ["node", "dist/index.js"]
