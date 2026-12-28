# EarthSystem AI

India-first weather and climate research platform.

## Project layout
- `frontend/`: Next.js 15 App Router + TypeScript UI and Supabase Auth.
- `backend/`: FastAPI service foundation.
- `docs/`: architecture, implementation checklists and SQL setup.
- Supabase: PostgreSQL, Auth and row-level security.

## Frontend local setup
1. Copy `frontend/.env.example` to `frontend/.env.local`.
2. Fill in the Supabase project URL and publishable key.
3. Run:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
4. Open `http://localhost:3000`.

## Supabase Auth setup
1. Run `docs/phase-1-authentication.sql` once in the Supabase SQL Editor.
2. In Authentication > URL Configuration, set the Site URL to your deployed frontend origin when deployed.
3. Add redirect URLs for local development (`http://localhost:3000/auth/callback`) and the deployed frontend (`https://YOUR-VERCEL-DOMAIN/auth/callback`).
4. Use the project's publishable key only in the frontend. Never expose service-role or secret keys.

## Backend local setup
```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Scientific integrity
Forecast and climate outputs will be shown only after real provider integration, validation and provenance tracking. The current UI is a foundation, not a source of live forecasts.
