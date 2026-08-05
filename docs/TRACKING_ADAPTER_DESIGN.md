# Tracking adapter design

## Goal

Consume Fleet2/Traccar telemetry **safely** behind typed boundaries without coupling page components to provider DTOs. Phase 5 delivers design + **disabled** scaffolding. Runtime default remains **mock**.

## Layers

1. **JapakGIS domain models** — `src/lib/mock-data.ts` (`Vehicle`, `Trip`, …)  
2. **Generic tracking interfaces** — `src/lib/tracking/provider.ts` (`TrackingProvider`)  
3. **Traccar transport models** — `src/lib/tracking/traccar/transport-types.ts` (OpenAPI REFERENCE)  
4. **Mapping / units** — `src/lib/tracking/traccar/mappers.ts`, `normalize.ts`  
5. **Live-update transport** — `subscribeLive` (mock ticks; Traccar no-op)  
6. **Configuration** — `src/lib/tracking/config.ts` + `.env.example`  
7. **Authentication boundary** — not implemented; must be BFF or sealed secret store (TBD)  
8. **Errors** — `TrackingError` / `translateHttpStatus`  
9. **Cache / freshness** — `stale` flag via `isStaleFix` (default 5 minutes)  
10. **Mock implementation** — `MockTrackingProvider`

`FleetReadService` remains the page-facing operational read API. `TrackingProvider` is the telemetry-specific boundary that the future **Traccar Activation Phase** may feed into vehicle live fields after mapping is verified. Original Phase 6 live staging work is **DEFERRED** — see `docs/PHASE_6_DEFERRAL_REPORT.md`.

## Data flow (target)

```
Traccar REST/WS  →  transport DTOs  →  mappers/normalize  →  Normalised*
        ↑                                         ↓
   auth/BFF (future)                    FleetReadService / UI store
```

Phase 5 actual flow:

```
MockTrackingProvider  →  Normalised*  (demo)
TraccarTrackingProvider → always { ok:false, DISABLED }
```

## Units

| Quantity | Traccar OpenAPI (REFERENCE) | JapakGIS normalised |
| --- | --- | --- |
| Report speed | knots | km/h (`knotsToKph`) |
| Report distance | meters | km (`metersToKm`) |
| Position speed | **TODO verify** | assume knots until confirmed; mapper accepts `speedUnit` |
| Timestamps | ISO-8601 strings | ISO-8601 UTC via `parseIsoTimestamp` |

## Live updates

- Config `VITE_TRACKING_LIVE_MODE`: `none` | `poll` | `websocket-planned`  
- Official REFERENCE channel: `WS /api/socket` with session cookie  
- Reconnection, duplicates, ordering: **not verified** on install — document risks; do not implement production reconnect yet  
- Fallback: poll `/api/positions` if WS blocked (proposed, not coded)

## Organisation scope

Blocked on install. Adapter must eventually filter devices by authorised mapping for the selected `organisationId`. Mock ignores multi-tenant enforcement.

## Error handling

Normalised codes: `NOT_CONFIGURED`, `DISABLED`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `RATE_LIMITED`, `NETWORK`, `INVALID_PAYLOAD`, `STALE_DATA`, `UNKNOWN`.

## Testing

- Mapper/unit tests use **sanitised** fixtures only  
- Providers: mock succeeds; Traccar disabled  
- E2E smoke uses local mock preview — **no Traccar network**

## Configuration

See `.env.example`. Empty `VITE_TRACKING_BASE_URL`. `VITE_TRACKING_MODE=mock` by default. Explicit `traccar` / `live` modes raise `TrackingConfigurationError` while activation is deferred. `isLiveTrackingEnabled()` always returns `false` in this deferred state. Config log summaries never include URL values or tokens (`describeTrackingConfig`).

Browser-safe: `VITE_TRACKING_*` non-secret placeholders only.  
Server-side only (future BFF, not wired today): `TRACKING_AUTH_TOKEN`.

## Activation prerequisites (Traccar Activation Phase)

Live activation is **deferred**. Reopen only via the dedicated Traccar Activation Phase after completing:

1. `docs/TRACCAR_INTEGRATION_ACTIVATION_CHECKLIST.md`
2. `docs/TRACCAR_STAGING_RUNBOOK.md`
3. Read-only staging account stored outside git
4. Verified install version, Fleet2 relationship, units, auth, CORS/BFF
5. Device↔vehicle mapping for an approved test device
6. Explicit feature-flag flip reviewed in PR
7. Secret scanning + no browser-stored passwords