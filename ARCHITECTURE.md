# EarthSystem AI — Phase 1 Architecture

## Scope
India-first research platform; initial validation region: Andhra Pradesh. Geography is configurable and must not be hard-coded into scientific services.

## Components
1. Next.js frontend: navigation, protected page shells, charts/maps in later phases.
2. FastAPI backend: API boundary, provider adapters, scientific services and agent tools.
3. Supabase: identity, PostgreSQL metadata, research records and controlled document storage.
4. Background worker (later phase): scheduled forecast ingestion and historical data jobs.
5. External providers (later phase): Open-Meteo and individually validated ECMWF, NOAA GFS, DWD ICON and historical/reanalysis sources.
6. Gemini (later phase): server-side scientific explanation only; numerical results must originate from deterministic Python tools.

## Trust boundaries
- Browser receives only public configuration and publishable keys.
- Secrets remain server-side.
- All exposed database tables require RLS and least-privilege policies.
- Forecast, observation and reanalysis products remain explicitly distinguished.
- Every scientific result carries source, model/dataset, initialization time, valid time, retrieval time, units and method metadata where available.

## Initial API contract
- `GET /health`: liveness endpoint.
- `GET /api/v1/health`: versioned service status.
- Later: forecast, location, event timing, climate and research endpoints.

## Phase gates
- P1: repository, app skeleton, environment conventions, health checks and Supabase project decision.
- P2: live provider adapters and provenance.
- P3: deterministic scientific calculations and tests.
- P4: operational dashboards and map.
- P5: grounded AI agent and RAG.
- P6: sector risk modules.
- P7: research workspace, roles and exports.
- P8: validation, monitoring and production release.
