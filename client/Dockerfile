# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy root package files (monorepo uses workspaces with root lockfile)
COPY package.json package-lock.json ./
COPY tsconfig.json ./

# Create workspace directories
RUN mkdir -p client shared

# Copy workspace package.json files
COPY client/package.json client/
COPY client/tsconfig.json client/
COPY shared/package*.json shared/
COPY shared/tsconfig.json shared/

# Install all workspace dependencies
RUN npm ci

# Copy source code (build context is project root)
COPY shared/. shared/
COPY client/. client/

# Build shared first, then client
RUN npm run build -w shared && npm run build -w client

# Production stage
FROM nginx:alpine AS production

# Copy built application from builder stage
COPY --from=builder /app/client/dist /usr/share/nginx/html

# Copy nginx configuration
COPY client/nginx.conf /etc/nginx/nginx.conf

# Expose port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
