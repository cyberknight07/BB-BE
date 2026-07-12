# ---- Stage 1: Install dependencies & generate Prisma client ----
FROM node:20-alpine AS builder
WORKDIR /app

# Prisma's engine binary needs OpenSSL to be present to detect the right version —
# without it, it silently falls back to an incompatible openssl-1.1.x build.
RUN apk add --no-cache openssl

# Enable corepack so pnpm is available (pinned — pnpm's newest majors require Node >= 22,
# which node:20-alpine doesn't have)
RUN corepack enable && corepack prepare pnpm@9 --activate

# Copy manifests first for layer-caching
COPY package.json pnpm-lock.yaml ./
COPY prisma ./prisma/

# Skip lifecycle scripts here; we'll run prisma generate explicitly below
RUN pnpm install --frozen-lockfile --ignore-scripts

# Generate the Prisma client for the current (linux) platform
RUN npx prisma generate

# ---- Stage 2: Lean production image ----
FROM node:20-alpine
WORKDIR /app

RUN apk add --no-cache openssl

ENV NODE_ENV=production

# Bring in installed node_modules (includes generated Prisma client)
COPY --from=builder /app/node_modules ./node_modules

# Copy application source
COPY prisma ./prisma/
COPY src    ./src/
COPY server.js package.json ./

# Startup script
COPY entrypoint.sh ./
RUN chmod +x entrypoint.sh

EXPOSE 3000

ENTRYPOINT ["./entrypoint.sh"]
