# ──────────────────────────────────────────────────────────
# Docker file (OPTIONAL — only needed if you want to run
# the server inside a Docker container).
# You do NOT need Docker to run the project locally.
# ──────────────────────────────────────────────────────────

# Step 1: Build the TypeScript code
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Step 2: Run the compiled JavaScript
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["node", "dist/index.js"]