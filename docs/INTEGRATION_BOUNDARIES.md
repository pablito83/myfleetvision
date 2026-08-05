# Integration boundaries

Phase 5 delivered a **disabled** tracking adapter and testing foundation. Original Phase 6 live staging discovery is **DEFERRED** (`docs/PHASE_6_DEFERRAL_REPORT.md`). No production network integration is enabled. Live Fleet2/Traccar activation reopens only through the Traccar Activation Phase after `docs/TRACCAR_INTEGRATION_ACTIVATION_CHECKLIST.md` is satisfied.
## Current boundary

The frontend obtains operational data from local mock seed + in-memory session store (`src/lib/mock-data.ts`, `src/lib/fleet-store.tsx`, `src/lib/services/fleet-service.ts`).

Telemetry abstraction: `src/lib/tracking` (`TrackingProvider`). Default `MockTrackingProvider`. `TraccarTrackingProvider` returns `DISABLED` and opens no sockets.

UI pages must continue to talk to these boundaries (or successors with the same surface), not to provider SDKs directly.

---

## Fleet2 / Traccar tracking

**Owner (target):** Tracking adapter (`TrackingProvider`) → mappers → domain / `FleetReadService`.

**Frontend responsibilities:**

- Render live positions, status, trails, trip history and playback using normalised types.
- Keep the simulated map replaceable via `FleetMap` props.

**Out of scope for UI:**

- Storing Traccar credentials in the browser
- Calling Traccar REST/WebSocket URLs directly from page components
- Inventing device protocol details unverified on the install

**Discovery status:** see `docs/TRACCAR_DISCOVERY_REPORT.md`, `docs/TRACKING_ADAPTER_DESIGN.md`, `docs/DATA_OWNERSHIP_MATRIX.md`.

---

## Authentication and organisation access

**Future owner:** Auth/session adapter + organisation context.

**Frontend responsibilities:**

- Gate routes once auth exists
- Drive organisation selector from authorised orgs (today: mock `organisations` + `setOrganisation`)

**Out of scope for UI:**

- Implementing production IdP flows in Phase 4
- Embedding API keys or session secrets in source

---

## SecurePay-powered billing

**Future owner:** Billing backend that may call SecurePay for payments/agreements.

**Frontend responsibilities:**

- Present plan, vehicle counts, invoices and payment status (today: mock `billing`)
- Keep SecurePay as a payment-provider indicator only until contracts exist

**Out of scope for UI:**

- Designing final SecurePay transaction workflows
- Embedding merchant credentials
- Reusing any SecurePayAPI repository as this product’s remote

---

## Notifications

**Future owner:** Notification service (email/SMS/push/in-app).

**Frontend responsibilities:**

- Display in-app alert lists and acknowledge/resolve actions (today: fleet store)
- Render notification centre UI when a feed exists

**Out of scope for UI:**

- Direct provider API calls from the browser
- Inventing webhook payloads

---

## File storage

**Future owner:** Document/object storage for vehicle/driver documents and exports.

**Frontend responsibilities:**

- Upload/download UX and document lists (today: mock empty/export toasts)

**Out of scope for UI:**

- Hard-coding bucket URLs or access keys

---

## Report generation

**Future owner:** Reporting service (scheduled/exportable artefacts).

**Frontend responsibilities:**

- Filters, chart presentation, export affordances (today: Recharts + toast exports on mock series)

**Out of scope for UI:**

- Server-side PDF/CSV generation contracts before discovery

---

## Adapter rule for later phases

1. Discover real system behaviour (especially Fleet2/Traccar).
2. Define adapter interfaces in `src/lib/services/` (or successor).
3. Map provider DTOs → existing domain types inside the adapter.
4. Keep page components free of provider-specific types.
5. Never commit secrets; use documented env placeholders only when the app actually needs them.
