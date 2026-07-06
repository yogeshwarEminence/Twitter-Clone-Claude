# Twitter Clone

A full-stack Twitter-style app: **React** frontend, **Spring Boot** backend, **PostgreSQL** (MySQL-compatible) database, JWT auth, and a seeded dataset of 100 users + posts + 1 admin account.

> You are viewing the **`dev`** branch — red theme, "DEV BRANCH" labels, runs on ports 3001/8081. Same features as `main`, which uses a blue theme on ports 3000/8080.

Two git branches — `main` and `dev` — ship the **same features** but with different visual identity, so you can tell them apart at a glance:

| | `main` | `dev` |
|---|---|---|
| Theme color | Blue (`#1D9BF0`) | Red (`#F4212E`) |
| Sidebar/login label | none | "DEV BRANCH" badge |
| Frontend port | 3000 | 3001 |
| Backend port | 8080 | 8081 |
| Database | `twitterclone` | `twitterclone_dev` |

## Quick start (Docker — recommended)

Requires Docker + Docker Compose.

```bash
# 1. Copy env files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 2. Run the main branch
git checkout main
docker compose up --build
# -> Frontend: http://localhost:3000
# -> Backend:  http://localhost:8080/api

# 3. Run the dev branch (different theme/ports), in another terminal
git checkout dev
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
# -> Frontend: http://localhost:3001 (red theme, "DEV BRANCH" badge)
# -> Backend:  http://localhost:8081/api
```

On first startup, the backend automatically seeds:
- **1 admin account** — username `admin`, password `Admin@123`
- **100 regular user accounts** — password `Password123` for all of them (usernames are printed in the seed and visible via Search)
- A random mix of posts, follows, and likes across all seeded users

## Manual setup (without Docker)

### Database
Create a Postgres database (or MySQL, see below):
```sql
CREATE DATABASE twitterclone;
CREATE USER twitter WITH PASSWORD 'twitter';
GRANT ALL PRIVILEGES ON DATABASE twitterclone TO twitter;
```

### Backend
```bash
cd backend
cp .env.example .env   # edit as needed
# Export the vars in .env into your shell, or use a tool like `direnv`/`dotenv`
mvn spring-boot:run
```

### Frontend
```bash
cd frontend
cp .env.example .env   # edit as needed
npm install
npm start
```

## Switching to MySQL instead of Postgres

In `backend/.env`, comment out the Postgres block and uncomment the MySQL block (already included in `.env.example`). Then swap the `postgres` service in `docker-compose.yml` for a `mysql:8` image, or point `DB_URL` at your own MySQL instance. No code changes needed — the backend ships with both drivers.

## Project structure

```
twitter-clone/
├── backend/                 # Spring Boot API (Java 17)
│   ├── src/main/java/com/twitterclone/
│   │   ├── entity/          # User, Post, Role
│   │   ├── repository/      # Spring Data JPA repos
│   │   ├── service/         # Auth, User, Post business logic
│   │   ├── controller/      # REST endpoints
│   │   ├── security/        # JWT filter, JWT service, current-user helper
│   │   └── config/          # Security config, seeder, exception handler
│   ├── .env.example
│   └── Dockerfile
├── frontend/                 # React app
│   ├── src/
│   │   ├── api/              # axios client + API calls
│   │   ├── components/       # Sidebar, PostCard, Composer, Avatar
│   │   ├── pages/             # Login, Register, Home, Profile, Search
│   │   ├── context/           # AuthContext
│   │   └── config.js          # reads branch/theme env vars
│   ├── .env.example
│   └── Dockerfile
├── docker-compose.yml         # main branch stack
├── docker-compose.dev.yml     # dev branch overrides (ports/theme/db name)
└── README.md
```

## API overview

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Log in, returns JWT |
| GET | `/api/users/me` | Yes | Current user profile |
| GET | `/api/users/{username}` | No | Public profile |
| GET | `/api/users/search?q=` | No | Search users |
| POST/DELETE | `/api/users/{username}/follow` | Yes | Follow / unfollow |
| GET | `/api/posts/feed` | No | Global feed |
| GET | `/api/posts/following-feed` | Yes | Feed from followed users |
| GET | `/api/posts/user/{username}` | No | A user's posts |
| POST | `/api/posts` | Yes | Create a post |
| POST/DELETE | `/api/posts/{id}/like` | Yes | Like / unlike |
| DELETE | `/api/posts/{id}` | Yes | Delete own post (or any post as admin) |
| GET | `/api/meta/info` | No | Returns which branch/env is running |

## Notes

- Passwords are hashed with BCrypt; JWTs are signed with HS256 (set a strong `JWT_SECRET` in production).
- `spring.jpa.hibernate.ddl-auto=update` auto-creates the schema on first run — fine for this project, but for a real production system you'd want managed migrations (Flyway/Liquibase).
- The 280-character limit, follow/feed model, and like system mirror core Twitter/X mechanics; things like retweets, DMs, and notifications aren't included but the codebase is structured so they're straightforward to add.
