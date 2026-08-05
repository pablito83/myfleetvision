# Traccar / Fleet2 discovery plan

**Status:** Phase 5 discovery attempted 2026-07-30 — **live install access BLOCKED**.  
See `docs/TRACCAR_DISCOVERY_REPORT.md` for the evidence checklist and outcomes.

Before any tracking integration, the following must be learned from the existing production/system-of-record environment. Answers should be captured as evidence (version strings, screenshots, API docs links, network traces) — not guessed.

## Platform identity

| Question | Why it matters |
| --- | --- |
| Exact Traccar version (server + web app) | API shape and feature availability differ by version |
| Hosting model (self-hosted VM, container, managed, Fleet2 wrapper) | Deployment, CORS, TLS, upgrade path |
| Existing customisations (plugins, themes, patched endpoints) | Avoid breaking or duplicating custom behaviour |
| Relationship between “Fleet2” branding and Traccar core | Clarify whether we talk to Traccar directly or a Fleet2 façade |

## Authentication and tenancy

| Question | Why it matters |
| --- | --- |
| Authentication mechanism (session cookie, token, Basic, OAuth, SSO) | Adapter design; browser vs BFF |
| Available API documentation (official + any Fleet2 docs) | Contract baseline |
| Existing users and organisations / accounts | Map to JapakGIS Fleet organisation selector |
| How devices relate to vehicles and customers | Identity mapping for `Vehicle.id` vs device uniqueId |
| Driver assignment model (if any) in Traccar/Fleet2 today | Whether driver data is Traccar-native or external |

## Telemetry and history

| Question | Why it matters |
| --- | --- |
| Position-update method (polling interval, WebSocket, MQTT, OsmAnd, etc.) | Live Tracking latency model |
| WebSocket or other live-update support | Whether command centre can stream |
| Trip and route-history capabilities (reports, stops, trips API) | Playback and trip list |
| Geofence and event behaviour (enter/exit, notifications) | Alerts mapping |
| Rate limits | Polling budgets / backoff |
| Data-retention rules | History depth for playback/reports |

## Network and operations

| Question | Why it matters |
| --- | --- |
| CORS and network constraints (public API vs VPN-only) | Need for a backend-for-frontend |
| Test environment availability | Safe integration without production risk |
| Current database ownership (who may read/write) | Avoid dual-write conflicts |
| Migration and rollback expectations | Phase cutover plan |
| Notification behaviour already owned by Traccar/Fleet2 | Prevent duplicate alerts |

## Explicit non-goals for discovery

- Do not call production Traccar from this frontend during Phase 4.
- Do not invent final DTO schemas in the UI repository before discovery answers exist.
- Do not store operator passwords or API tokens in git.

## Handoff to Phase 5

Phase 5 should start only after enough of the table above is answered to choose:

1. Direct browser access vs BFF
2. Polling vs streaming for live positions
3. Mapping of devices → vehicles → organisations
4. Which alert/event types are authoritative in Traccar vs JapakGIS Fleet
