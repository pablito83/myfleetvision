# Traccar integration risks

| Risk | Severity | Mitigation |
| --- | --- | --- |
| Production-data exposure in git/CI | Critical | Mock-only tests; sanitised fixtures; no raw dumps; secret scanning |
| Tenant leakage across orgs | Critical | Verify permission model before multi-tenant UI; server-side filter |
| Unstable identifiers (device rename/recreate) | High | Map via `uniqueId` + JapakGIS vehicle id; avoid display name as key |
| Device reassignment | High | Versioned mapping; show “unmapped device” states |
| Missing telemetry / null GPS | High | `stale` + null-safe mappers; UI already supports offline |
| Stale GPS presented as live | High | Freshness window; last-update indicators |
| Duplicate live updates | Medium | Idempotent apply by position id/time; coalesce |
| Network failure | High | TrackingError codes; keep mock demo offline-capable |
| Time-zone mistakes | High | Normalise to ISO UTC; display Africa/Nairobi in UI layer only |
| Unit conversion errors (knots/meters) | High | Central helpers; verify on install |
| Custom Fleet2 behaviour diverging from OpenAPI | High | Discovery unblock; contract tests against staging |
| API-version mismatch | High | Record `Server.version`; pin adapter expectations |
| Rate limits | Medium | Prefer WebSocket; backoff on 429 |
| Rollback | Medium | Feature flag; default mock; no DB migration in frontend |
| Observability | Medium | Structured TrackingError; avoid logging PII/tokens |
| Credential handling | Critical | No browser passwords; BFF/token; never commit `.env` secrets |

Until discovery unblocks, **do not activate** `TraccarTrackingProvider` network paths.
