# BB Backend

A production-friendly blog backend built with Node.js, Express, Prisma, and PostgreSQL. It supports authentication, users, posts, comments, likes, and tags.

## Features

- JWT-based authentication with access and refresh tokens
- User registration, login, profile management, and self-profile lookup
- Blog posts with slug-based routing and draft/published status
- Comments and threaded replies
- Post likes
- Tag management
- Prisma ORM with PostgreSQL
- Docker support for local development and deployment

## Tech Stack

- Node.js
- Express
- Prisma ORM
- PostgreSQL
- JWT (jsonwebtoken)
- Zod for validation
- Docker + Docker Compose

## Project Structure

```text
src/
  app.js
  config/
  lib/
  middleware/
  modules/
    auth/
    comments/
    likes/
    posts/
    tags/
    users/
  utils/
prisma/
  schema.prisma
  seed.js
server.js
```

## Prerequisites

- Node.js 20+
- pnpm
- PostgreSQL (or Docker)

## Environment Configuration

1. Copy the example environment file:

```bash
cp .env.example .env
```

2. Update the values in `.env` for your local setup.

Example variables:

```env
PORT=3000
NODE_ENV=development
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/blog_db"
JWT_ACCESS_SECRET=your_access_token_secret_here
JWT_REFRESH_SECRET=your_refresh_token_secret_here
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3001
```

## Local Development

### 1) Install dependencies

```bash
pnpm install
```

### 2) Start PostgreSQL

You can either:

- run PostgreSQL locally, or
- use Docker Compose

### 3) Run Prisma migrations

```bash
pnpm db:migrate
```

### 4) Seed the database (optional)

```bash
pnpm db:seed
```

### 5) Start the server

```bash
pnpm dev
```

The API will be available at:

- http://localhost:3000
- health check: http://localhost:3000/health

## Docker Setup

### Run with Docker Compose

```bash
docker compose up --build
```

This will start:

- PostgreSQL on port 5432
- The API on port 3000

### Useful Docker commands

```bash
docker compose down
docker compose logs -f api
docker compose exec db psql -U postgres -d blog_db
```

## Available Scripts

```bash
pnpm start         # start production server
pnpm dev           # start development server with nodemon
pnpm db:migrate    # run Prisma migrations
pnpm db:generate   # generate Prisma client
pnpm db:studio     # open Prisma Studio
pnpm db:seed       # seed demo data
pnpm db:reset      # reset database and re-run migrations
```

## API Overview

### Authentication

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/me`

### Users

- `GET /api/users/:username`
- `GET /api/users/:username/posts`
- `PUT /api/users/me`

### Posts

- `GET /api/posts`
- `GET /api/posts/:slug`
- `POST /api/posts`
- `PUT /api/posts/:slug`
- `DELETE /api/posts/:slug`

### Comments

- `GET /api/posts/:slug/comments`
- `POST /api/posts/:slug/comments`
- `PUT /api/comments/:id`
- `DELETE /api/comments/:id`

### Tags

- `GET /api/tags`
- `GET /api/tags/:slug`

### Likes

- `GET /api/posts/:slug/likes`
- `POST /api/posts/:slug/likes`

## Default Seed Users

After running the seed script, you can sign in with:

- `admin@blog.dev` / `password123`
- `jane@blog.dev` / `password123`

## Notes

- The app uses CORS settings from `ALLOWED_ORIGINS`.
- JWT secrets should be changed from the defaults in production.
- Prisma migrations are applied automatically in the Docker entrypoint.
