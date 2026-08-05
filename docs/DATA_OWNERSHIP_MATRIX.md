# Data ownership matrix

Proposed ownership for the intended architecture. **Install-specific confirmation is BLOCKED.**

| Domain | Ownership | Notes |
| --- | --- | --- |
| Live position | **TRACCAR SOURCE** | Via TrackingProvider once activated |
| Device connectivity | **TRACCAR SOURCE** | Device.status |
| Raw telemetry / attributes | **TRACCAR SOURCE** | Keep raw attrs out of UI components |
| Route history | **TRACCAR SOURCE** | Reports/positions |
| Trips (GPS-derived) | **TRACCAR SOURCE** | ReportTrips; may be **DERIVED IN JAPAKGIS** for UX ids |
| Stops | **TRACCAR SOURCE** | ReportStops |
| Geofences (device) | **UNDECIDED** | Stock Traccar vs Fleet2 custom vs JapakGIS-only demo fences |
| Traccar events | **TRACCAR SOURCE** | |
| JapakGIS operational alerts | **JAPAKGIS SOURCE** | May **DERIVE** candidates from events |
| Vehicle business profile | **JAPAKGIS SOURCE** | Registration, make/model, insurance, documents |
| Driver business profile | **JAPAKGIS SOURCE** | Licence, phone, HR fields |
| Vehicle documents | **JAPAKGIS SOURCE** / **EXTERNAL SOURCE** (storage later) | |
| Driver documents | **JAPAKGIS SOURCE** / **EXTERNAL SOURCE** | |
| Fuel entries (manual) | **JAPAKGIS SOURCE** | Sensor fuel later may be DERIVED |
| Maintenance records (ops) | **JAPAKGIS SOURCE** | Traccar Maintenance thresholds ≠ business work orders |
| Organisation membership | **UNDECIDED** | Needs Fleet2 tenancy discovery |
| User roles | **JAPAKGIS SOURCE** (future auth) | |
| Subscription / billing | **EXTERNAL SOURCE** (SecurePay later) | UI remains mock; no SecurePay contract |
| Reports (ops analytics) | **DERIVED IN JAPAKGIS** | May combine Traccar aggregates + business data |
| Audit records | **UNDECIDED** | |

## Synchronisation implications

- Dual-write of fuel/maintenance into Traccar is **out of scope** and discouraged until ownership is confirmed.  
- Vehicle profile edits must not mutate Traccar device `name` unless a deliberate sync policy exists.  
- Alerts should deduplicate against Traccar notifications to avoid double paging operators.  
- SecurePay remains billing-only in a later phase.
