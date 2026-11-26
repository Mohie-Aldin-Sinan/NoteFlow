# NoteFlow

A notes API built with FastAPI and SQLAlchemy. It supports JWT authentication with refresh tokens, per-user notes with filtering and pagination, and file uploads.

## Features

- **Authentication:** register, login, refresh tokens, logout and a current-user endpoint (`/auth`).
- **Notes:** create, read, update and delete notes, with filtering, search and pagination. Each user sees only their own notes (`/notes`).
- **Uploads:** upload a file and receive a stored path (`/upload`). Uploaded files are served from `/uploads`.
- **Migrations:** schema managed with Alembic.
- **Containerised:** Docker and Docker Compose with PostgreSQL 17.

## Quick start (Docker)

```bash
cp .env.example .env        # then set SECRET_KEY to a long random string
docker compose up --build
```

The API runs on http://localhost:8000. Interactive docs are at http://localhost:8000/docs.

## Local development

```bash
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # set DATABASE_URL to a reachable database
alembic upgrade head
uvicorn app.main:app --reload
```

## Running the tests

```bash
pytest
```

The tests use a local SQLite database (`test.db`) and do not need PostgreSQL.

## Configuration

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | SQLAlchemy database URL |
| `SECRET_KEY` | Signs JWT access tokens. Required, and must be kept secret |
| `ALGORITHM` | JWT signing algorithm (default `HS256`) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access token lifetime (default `30`) |
| `REFRESH_TOKEN_EXPIRE_DAYS` | Refresh token lifetime |

## Project layout

```
app/
  main.py          application setup and routers
  routers/         auth, notes and upload endpoints
  services/        business logic
  models/ schemas/ database models and request/response schemas
  security.py      password hashing and JWT helpers
alembic/           database migrations
tests/             API tests
```

## Known limitations

- The upload endpoint does not yet require authentication, and files are served publicly from `/uploads`.
- There is no web frontend yet; the API is the current interface.
