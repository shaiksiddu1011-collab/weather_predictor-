# EarthSystem AI

Phase 1 foundation scaffold for an India-first Earth-system weather and climate research platform.

## Architecture
- `frontend/`: Next.js App Router + TypeScript UI.
- `backend/`: FastAPI service and health endpoint.
- Supabase: PostgreSQL, Auth and Storage (connect after creating/selecting a dedicated project).
- Deployment: Vercel for frontend; a free-tier Python host for FastAPI, subject to provider limits and sleep/cold-start behavior.

## Local setup

### Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
Open `http://127.0.0.1:8000/health`.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000`.

## Environment
Copy `.env.example` to `.env` in the relevant app directory. Never commit secrets.
The Supabase project URL and publishable key may be used by the browser only after RLS and access policies are configured. Never expose a service-role key or Gemini key in frontend variables.

## Phase 1 status
This is a starter scaffold, not a deployed or connected application. Repository creation, Supabase project selection, authentication wiring, database migrations and deployment are pending.
