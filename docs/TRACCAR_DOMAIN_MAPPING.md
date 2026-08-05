# Traccar domain mapping (to JapakGIS Fleet)

**Status:** Proposed mapping using **REFERENCE** Traccar OpenAPI 6.14.5 + JapakGIS mock domain.  
**Install verification:** **BLOCKED** — see `TRACCAR_DISCOVERY_REPORT.md`.  
**Production data:** none included.

## Mapping table

| JapakGIS concept | Frontend type | Fleet2/Traccar concept (REFERENCE) | Verified source | Identifier strategy | Required transformation | Source-of-truth owner | Confidence | Unresolved |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Organisation | `{ id, name, plan, vehicles }` | User / Group / custom Fleet2 tenant | BLOCKED on install; OpenAPI User/Group | Do not reuse Traccar user id as org id until confirmed | Custom mapping table | UNDECIDED | Low | Fleet2 tenancy model unknown |
| User / role | Settings mock | `User` (+ administrator/readonly flags) | OpenAPI User | External auth later | Role projection | JAPAKGIS (future auth) | Low | Auth provider unknown |
| Vehicle | `Vehicle` | **Not identical** to `Device` | Design decision | Stable JapakGIS `vehicleId`; link `device.uniqueId` / `device.id` via mapping | Device→Vehicle profile merge | JAPAKGIS profile + TRACCAR device | Medium (design) | Multi-device vehicles? |
| Device / tracker | (none yet) | `Device` | OpenAPI Device | `deviceKey=String(id)`; keep `uniqueId` | Status string → connectivity | TRACCAR | Medium (reference) | Install custom fields |
| Driver | `Driver` | `Driver` (`uniqueId`, `name`) | OpenAPI Driver | Prefer business id; store Traccar `uniqueId` | Assignment history unknown | UNDECIDED | Low | Historical assignment |
| Live position | Vehicle lat/lng/speed… | `Position` | OpenAPI Position | Position id ephemeral | Knots→kph (**confirm**); ISO times; attributes→ignition/motion | TRACCAR | Medium | Speed unit on `/positions` |
| Trip | `Trip` | `ReportTrips` | OpenAPI ReportTrips | Synthetic JapakGIS trip id until mapping exists | meters→km; knots→kph; duration sec | TRACCAR (reports) / DERIVED | Medium | In-progress trips vs reports |
| Stops | (playback detail) | `ReportStops` | OpenAPI | — | duration sec | TRACCAR | Medium | — |
| Route history | trail / playback | `/reports/route` or positions range | OpenAPI | — | Order by fixTime | TRACCAR | Medium | — |
| Geofence | `Geofence` | `Geofence` | OpenAPI | Map area WKT/CIRCLE string → UI model | Geometry parse | UNDECIDED | Low | Custom Fleet2 fences? |
| Traccar event | — | `Event` / notifications | OpenAPI | — | type map → alert candidates | TRACCAR | Low | Which types surface in UI |
| Operational alert | `FleetAlert` | Partially from events + JapakGIS rules | Design | JapakGIS alert id | Enrich with vehicle business profile | JAPAKGIS (+ derived) | Medium | Dedup with Traccar notifications |
| Fuel entry | `FuelEntry` | Position attributes / spentFuel reports (partial) | OpenAPI spentFuel on trips | Business entries stay JapakGIS | Do not overwrite manual fuel logs | JAPAKGIS | High (product) | Sensor fuel later |
| Maintenance | `MaintenanceRecord` | Traccar `Maintenance` (odometer/hours thresholds) | OpenAPI Maintenance | Separate ids | Different semantics | JAPAKGIS (ops) vs TRACCAR (threshold) | Medium | Dual maintenance models |
| Documents | mock | None native | — | — | — | JAPAKGIS / EXTERNAL | High | — |
| Billing | mock `billing` | None | — | — | SecurePay later | EXTERNAL (future) | High | — |

## Explicit non-assumptions

1. A Traccar **device is not** automatically a JapakGIS **vehicle**.  
2. Devices may be reassigned — mapping must be versioned (unverified on install).  
3. Disabled/unknown devices must not invent registrations.  
4. Demo unit **KDA 245M** remains mock-canonical until a real mapping row exists.

## Identifier strategy (proposed)

```
japakgis.vehicleId  ←→  mapping.deviceUniqueId (Traccar Device.uniqueId)
japakgis.driverId   ←→  mapping.driverUniqueId (optional)
japakgis.orgId      ←→  mapping.traccarUserId | groupId | fleet2TenantId (TBD)
```

Persist mapping outside Traccar (JapakGIS-owned) once activation begins.
