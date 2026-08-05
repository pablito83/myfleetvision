# Traccar staging runbook

## Why activation is deferred

Original Phase 6 (live staging discovery and read-only pilot) is **DEFERRED — AWAITING AUTHORISED NON-PRODUCTION ACCESS**. No Fleet2/Traccar environment was contacted. Mock mode remains the default. See `docs/PHASE_6_DEFERRAL_REPORT.md`.

## Who must authorise access

A named person or role (for example fleet platform owner / security owner) must provide written confirmation that a specific non-production environment is approved for integration testing. Record that name/role in `docs/TRACCAR_INTEGRATION_ACTIVATION_CHECKLIST.md`.

## Where secrets belong

| Location | What may live there |
| --- | --- |
| Ignored local `.env.local` | Developer secrets for a future local BFF only |
| GitHub Environment Secrets (`traccar-staging`) | Staging-only secrets; not exposed to ordinary CI or untrusted fork PRs |
| Hosting platform encrypted secret manager | Deployed staging application secrets |
| Repository `.env.example` | Variable **names**, safe defaults, and descriptions only |

Do **not** create a real `.env.local` in git. Do **not** put secret values in the repository.

## Browser-visible vs server-side

**Browser-safe (`VITE_*` only when non-confidential):**

- `VITE_TRACKING_MODE` (default `mock`)
- `VITE_TRACKING_BASE_URL` (non-secret URL placeholder; empty by default)
- `VITE_TRACKING_REQUEST_TIMEOUT_MS`
- `VITE_TRACKING_LIVE_MODE`
- `VITE_TRACKING_PILOT_DEVICE_ID` (empty placeholder only)

**Server-side only (never `VITE_*`, never bundled):**

- `TRACKING_AUTH_TOKEN` — future BFF secret if a BFF is later introduced
- Do not invent a backend merely to hold an unused token
- Do not load this token in frontend code, errors, or logs

## Enabling staging mode later

1. Complete `docs/TRACCAR_INTEGRATION_ACTIVATION_CHECKLIST.md`
2. Place secrets only in the approved locations above
3. Open a dedicated **Traccar Activation Phase** PR
4. Implement transport only against verified evidence
5. Keep ordinary CI offline from staging

Until then, `VITE_TRACKING_MODE=traccar` (or `live`) must fail with a clear configuration error.

## Returning immediately to mock mode

- Set `VITE_TRACKING_MODE=mock` or remove the variable
- Remove any staging base URL from local env
- Restart the dev server
- Confirm UI source labelling shows demonstration data (when labelling exists in a later phase)

## Permitted vs prohibited operations

**Permitted (future activation, read-only):**

- Server/version metadata
- List devices in approved scope
- Read current positions for mapped pilot devices
- Optional authorised live-update proof

**Prohibited:**

- Device commands
- Geofence / driver / device mutations
- Production writes
- Using production credentials for casual local demos
- Contacting staging from ordinary CI

## Future opt-in staging verification

- Separate script/command only, not part of `bun run test` or default CI
- Requires explicit local opt-in and complete non-secret config
- Reads only; redacts output; refuses incomplete configuration

## CI and ordinary tests stay offline

Ordinary `bun run test`, Playwright smoke, and default GitHub CI must never load `traccar-staging` secrets or call Fleet2/Traccar. CI may validate mock mode and configuration fail-safes only.

## Log and report sanitisation

- Log config with `describeTrackingConfig()` (`baseUrl=[set]/ never the URL value)
- Never log tokens, passwords, cookies, or Authorization headers
- Discovery reports use redacted hostnames and synthetic device examples

## Credential rotation and revocation

- Named rotation owner required on the activation checklist
- Revocation procedure required before activation acceptance
- Staging rollback procedure required (return to mock immediately)

## Evidence required before activation is accepted

All rows in `docs/TRACCAR_INTEGRATION_ACTIVATION_CHECKLIST.md` must be PROVIDED, VERIFIED, or NOT APPLICABLE, recorded in the Traccar Activation Phase PR without embedding secrets.
