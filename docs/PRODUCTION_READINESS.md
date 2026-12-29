# EarthSystem AI — Production readiness

## Current architecture

- Frontend: Next.js on Vercel.
- Backend: FastAPI, deployed separately on a Python-compatible host.
- Identity and persistence: the existing Supabase project.
- Gemini: server-side only; the API reports configuration presence but does not expose the key.

## Backend environment variables

Set these in the backend host's secret/environment settings:

- `ALLOWED_ORIGINS`: comma-separated exact frontend origins, without paths. Include localhost only for development. Never use `*` with credentialed CORS.
- `SUPABASE_URL`: `https://thdltpyvzvgorxubbjzr.supabase.co`.
- `SUPABASE_PUBLISHABLE_KEY`: the Supabase publishable key. Do not use a service-role key for user authentication.
- `GEMINI_API_KEY`: optional until the Gemini assistant endpoint is implemented; keep it server-side.

Do not commit real credentials. Use `backend/.env.example` as a template.

## Authentication

FastAPI `/api/v1/me` validates bearer access tokens by calling Supabase Auth's `/auth/v1/user` endpoint. It does not trust a user ID supplied in request data.

The example admin health route reads the `role` claim from trusted `app_metadata`. Do not authorize using user-editable `user_metadata`. Assign admin claims only through a trusted administrative process, then refresh the user's session to receive updated claims.

## Supabase persistence and document storage

Migrations `20261229144910` and `20261229145142` add:
- Owner-scoped research conversations and messages.
- Owner-scoped PDF document metadata.
- A private `research-documents` Storage bucket with a 10 MiB limit and PDF MIME allowlist.
- Row-level security and per-user Storage folder policies.
- Explicit table grants (no anonymous table privileges and no client TRUNCATE privilege).
- Same-owner workspace checks and user-only message insertion from authenticated clients.

Use object paths shaped like `<authenticated-user-uuid>/<random-file-id>.pdf`. Validate the actual PDF signature and size on the server before processing; MIME metadata alone is not sufficient. Never expose private Storage objects publicly.

## Still required before public launch

- Add and test authenticated CRUD routes for workspaces, conversations, messages and documents.
- Add the actual PDF upload/parser pipeline and verify signature, size, ownership and content handling server-side.
- Implement RAG retrieval with ownership filters enforced before retrieval and before returning chunks.
- Implement Gemini model calls and safe fallback behavior; a configured key alone does not implement the assistant.
- Implement complete admin APIs and audit logging; the sample admin health route is only an authorization smoke test.
- Configure environment variables in Vercel and the backend host; test production redirect URLs and CORS.
- Add rate limits, abuse controls, observability, backups, retention/deletion flows and security tests.
- Verify multi-user isolation with at least two separate test accounts.

## Verification endpoints

- `GET /health`: process liveness.
- `GET /api/v1/health`: integration configuration presence (never returns secret values).
- `GET /api/v1/me`: Supabase bearer-token validation.
- `GET /api/v1/admin/health`: app_metadata admin-claim check.

These endpoints are foundation checks, not a declaration that the entire product is production-ready.


## Vercel FastAPI deployment

The separate `earthsystem-ai-api` Vercel project uses `backend` as its Root Directory and detects the FastAPI framework. Its ASGI entrypoint is `backend/api/index.py`, which exports `app` from `app.main`.

Configure the following environment variables in the API project (Production, Preview and Development as appropriate):

- `ALLOWED_ORIGINS`: exact trusted frontend origins, comma-separated.
- `SUPABASE_URL`: existing Supabase project URL.
- `SUPABASE_PUBLISHABLE_KEY`: Supabase publishable key.
- `GEMINI_API_KEY`: optional until the Gemini model endpoint is implemented.

The API project must remain separate from the existing Next.js `earthsystem-ai` project. Do not change the frontend project's Root Directory.
