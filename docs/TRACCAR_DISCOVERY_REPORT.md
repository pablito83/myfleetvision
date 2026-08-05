# Traccar / Fleet2 discovery report

**Discovery date:** 2026-07-30  
**Repository:** `kimaniks001/fleet-vision-kenya`  
**Phase:** 5 (read-only)  
**Access level used:** None to a live Fleet2/Traccar instance — **BLOCKED**  
**Environment inspected:** Local Cursor Cloud workspace + public Traccar documentation only

---

## Executive summary

Phase 5 could **not** inspect a running Fleet2/Traccar deployment. No authorised base URL, read-only account, staging host, or administrator briefing was available in this environment (no matching env vars, secrets, config files, or related private repos with connection details).

Therefore:

- Installed **system/version** for the customer environment is **BLOCKED**
- Exact **Fleet2 ↔ Traccar** relationship for this deployment is **BLOCKED**
- Live API / WebSocket capability verification against the install is **BLOCKED**

What **was** collected is **REFERENCE** evidence from official Traccar public API documentation (OpenAPI `info.version` **6.14.5** on `traccar/traccar` master as of 2026-07-30) to design an **inert** adapter boundary. Reference material must not be treated as proof of the customer install.

Mock mode remains the only active runtime path.

---

## Requirements-to-evidence checklist

Derived from `docs/TRACCAR_DISCOVERY_PLAN.md`.

| Discovery question | Status | Evidence / notes |
| --- | --- | --- |
| Exact Traccar version (server + web) | **BLOCKED** | No install access; OpenAPI master reports doc version 6.14.5 as **REFERENCE only** |
| Fleet2 product/version if distinct | **BLOCKED** | No Fleet2 host, binary, or admin docs available; public web search found no authoritative “Fleet2”=Traccar product identity for this org |
| Hosting model / topology | **BLOCKED** | — |
| Public or private deployment | **BLOCKED** | — |
| Base URL (redacted) | **BLOCKED** | Not provided |
| Fleet2 vs customised Traccar web vs façade | **BLOCKED** | Cannot establish without the running system |
| Custom modules / branding / integrations | **BLOCKED** | — |
| Database engine | **BLOCKED** | — |
| Deployment/upgrade ownership | **BLOCKED** | — |
| Staging/test environment | **BLOCKED** | — |
| Authentication method (install) | **BLOCKED** | Official Traccar docs: session cookie, HTTP Basic, Bearer token — **REFERENCE** only ([traccar-api](https://www.traccar.org/traccar-api/)) |
| Session/token behaviour (install) | **BLOCKED** | — |
| API vs browser credentials | **BLOCKED** | — |
| Org/tenant isolation | **BLOCKED** | Traccar User/Device/Group/Permission model is **REFERENCE** |
| Roles/permissions | **BLOCKED** | — |
| CORS / WebSocket auth (install) | **BLOCKED** | Official docs: `/api/socket` uses session cookie — **REFERENCE** |
| Rate limits | **NOT VERIFIED** | Not observed; not clearly stated for all endpoints in scanned docs |
| Read-only integration account | **BLOCKED** | None available |
| Safe non-production account | **BLOCKED** | None available |
| Device↔vehicle mapping (install) | **BLOCKED** | Must not assume Device ≡ Vehicle |
| Driver assignment (install) | **BLOCKED** | Traccar has `/api/drivers` in OpenAPI — **REFERENCE** |
| Position update method (install) | **BLOCKED** | Official: WebSocket `/api/socket` + REST `/api/positions` — **REFERENCE** |
| Trip/route history (install) | **BLOCKED** | OpenAPI reports `/api/reports/trips`, `/api/reports/route`, `/api/reports/stops` — **REFERENCE** |
| Geofence/events (install) | **BLOCKED** | OpenAPI `/api/geofences`, `/api/events/{id}`, `/api/reports/events` — **REFERENCE** |
| Data retention | **BLOCKED** | — |
| Notification ownership | **BLOCKED** | — |

### Classification legend

- **VERIFIED** — observed on the target system or authoritative local artefact for this product  
- **PARTIALLY VERIFIED** — partial evidence  
- **NOT VERIFIED** — attempted/applicable but inconclusive  
- **BLOCKED** — cannot proceed without access/approval  
- **NOT APPLICABLE** — does not apply  

**REFERENCE** (annotation): public Traccar documentation consulted for adapter design; **not** install verification.

---

## Fleet2 relationship

**Status: BLOCKED**

No evidence in-repo or in this environment identifies the customer’s “Fleet2” system. Public search did not establish that “Fleet2” is a specific branded Traccar distribution owned by this organisation. Do **not** equate it with unrelated Kenyan products (e.g. marketing sites mentioning Traccar) without administrator confirmation.

**Required from stakeholders before the Traccar Activation Phase:**

1. Confirm Fleet2 base URL (staging preferred)  
2. Confirm whether clients call Traccar REST directly or a Fleet2 façade  
3. Provide server version string (`GET /api/server` → `version` on stock Traccar — **REFERENCE**)  
4. Provide read-only credentials via a secret store (never git)

---

## Authentication findings

| Topic | Status | Notes |
| --- | --- | --- |
| Supported methods on install | BLOCKED | — |
| Official Traccar options | REFERENCE | Session cookie (`/api/session`), HTTP authorization header, Bearer token; token session via `/api/session?token=` ([traccar-api](https://www.traccar.org/traccar-api/)) |
| WebSocket auth | REFERENCE | Official page states session cookie for `/api/socket` |
| OpenID | REFERENCE | OpenAPI lists `/session/openid/*` and Server flags `openIdEnabled` / `openIdForce` |
| Dedicated RO account | BLOCKED | Not provisioned for this agent |

**Security rule for this phase:** no credentials were used, stored, or committed.

---

## Capabilities (REFERENCE — not install-verified)

From Traccar OpenAPI 6.14.5 (master, 2026-07-30):

| Capability | Mechanism (REFERENCE) | Notes |
| --- | --- | --- |
| List devices | `GET /api/devices` | Pagination params `limit`/`offset` present |
| Latest positions | `GET /api/positions` | Docs recommend WebSocket over polling |
| History | `GET /api/positions?deviceId&from&to` | ISO-8601 times |
| Route report | `GET /api/reports/route` | — |
| Trips report | `GET /api/reports/trips` | Speeds in **knots**, distance in **meters** (schema descriptions) |
| Stops report | `GET /api/reports/stops` | — |
| Drivers | `GET /api/drivers` | `uniqueId` + `name` |
| Geofences | `GET /api/geofences` | `area` geometry string |
| Events | `GET /api/events/{id}`, reports | — |
| Live updates | `WS /api/socket` | Message keys `devices`, `positions`, `events` |
| Server version | `GET /api/server` | Field `version` |

Ignition/motion typically appear under position `attributes` (convention — **confirm on install**).

---

## Live-update findings

**Install:** BLOCKED  

**REFERENCE:** Traccar documents WebSocket `/api/socket` with universal JSON frames. Official text states session-cookie auth for the socket. Duplicate/out-of-order guarantees were **not** verified.

Phase 5 adapter exposes `subscribeLive` but the Traccar implementation is **disabled** and opens no sockets.

---

## Limits, redactionsactions data, confidence

- **Redactionsations:** none required — no production payloads were retrieved.  
- **Confidence in install facts:** **none** (blocked).  
- **Confidence in official API reference for stock Traccar 6.x docs:** **medium-high** for design scaffolding only.  
- **Confidence that customer Fleet2 matches stock OpenAPI:** **unknown**.

---

## Blocked questions (must unblock before Traccar Activation Phase)

1. What is the authorised staging/production base URL?  
2. Exact Traccar/Fleet2 versions?  
3. Is Fleet2 a skin, fork, or façade?  
4. Which auth method is approved for integration (prefer token + BFF)?  
5. Device ↔ vehicle ↔ organisation mapping rules?  
6. Are `/api/positions` speeds knots or km/h on this build?  
7. CORS / network path (browser-direct vs BFF)?  
8. Retention, rate limits, RO account, rollback owner?

---

## Evidence references

1. This repository Phase 4 docs (`docs/TRACCAR_DISCOVERY_PLAN.md`, `docs/PHASE_4_REPORT.md`)  
2. https://www.traccar.org/traccar-api/ (fetched 2026-07-30)  
3. https://raw.githubusercontent.com/traccar/traccar/master/openapi.yaml (`info.version` 6.14.5, fetched 2026-07-30)  
4. Cursor Cloud environment for this run: no Traccar-related secrets/env; egress unrestricted but unused for live discovery
