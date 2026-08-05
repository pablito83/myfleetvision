# JapakGIS Fleet roadmap

## Phase status

| Phase | Scope | Status |
| --- | --- | --- |
| Phase 4 | Repository foundation and technical audit | **COMPLETE** (merged via PR #1) |
| Phase 5 | Mock-first adapter design and testing foundation | **COMPLETE** (merged via PR #2) |
| Original Phase 6 | Live staging discovery and read-only tracking pilot | **DEFERRED** — awaiting authorised non-production access |
| Phase 6A | Deferral formalisation and activation readiness | **Current** |
| Traccar Activation Phase | Gated live staging discovery and pilot | **Future** — opens only when activation checklist is satisfied |
| Next product-development phase | Mock-independent product work | **May proceed** if it does not depend on live tracking |

## Supersession rules

- Phase 5 remains valid and complete.
- Original Phase 6 is not COMPLETE, FAILED, VERIFIED, or PRODUCTION READY — it is **DEFERRED**.
- Phase 6A formalises that deferral and removes live Traccar access as a blocker to unrelated mock-first development.
- The **Traccar Activation Phase** reopens the full live checklist: installed version, Fleet2 relationship, authentication, tenant isolation, device-to-vehicle mapping, position fields/units, freshness rules, read-only provider, optional live updates, UI source labelling, and staging-only proof.
- Do not renumber completed phases. Do not claim live tracking readiness until the Activation Phase completes.

## What may continue now

Mock-first work against canonical data and generic boundaries:

- Vehicle / driver / trips / playback / alerts / fuel / maintenance / reports
- Organisation administration UI
- UI refinement, accessibility, testing
- Offline demonstration journeys

These must not be presented as live Traccar capabilities.

## What remains gated

- Production telemetry and real current positions
- Real route history and WebSocket tracking
- Installed-system claims and real device mappings
- Tracking authentication and tenant-isolation claims
- Device commands and production activation
