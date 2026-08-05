# JapakGIS Fleet

Fleet Management by JapakGIS — a geospatial fleet command console for African businesses.

**Tagline:** Know where every vehicle is. Know what it is doing. Know what it is costing.

## Current scope (Phase 6A)

This repository remains a **frontend-only** product with **mock mode as the default**. Phase 5 delivered mock-first adapter design and testing. Original Phase 6 live staging discovery is **DEFERRED**. Phase 6A formalises that deferral and the activation readiness gate.

**Not connected:**

- Fleet2 / Traccar live network integration (**DEFERRED** — awaiting authorised non-production access)
- SecurePay billing APIs
- Production authentication
- Production database
- Notifications
- Cloud file storage

See `docs/ROADMAP.md`, `docs/PHASE_6_DEFERRAL_REPORT.md`, and `docs/TRACCAR_INTEGRATION_ACTIVATION_CHECKLIST.md`.
## Technology stack

| Layer | Choice |
| --- | --- |
| Runtime UI | React 19 + TypeScript |
| App framework | TanStack Start (Vite 8) |
| Routing | TanStack Router (file-based) |
| Server data cache | TanStack Query (present; mock pages mostly use local store) |
| Styling | Tailwind CSS 4 + shadcn/ui (Radix) |
| Charts | Recharts |
| Map | Custom simulated Nairobi operational map (`src/components/fleet-map.tsx`) — no paid map provider |
| Package manager | Bun (`bun.lock`) |
| Unit / component tests | Vitest + Testing Library |
| Browser smoke | Playwright |
| Lint / format | ESLint 9 + Prettier |
| Build target | Vite + Nitro (Cloudflare in Lovable sandbox; Node preview locally) |

## Prerequisites

- [Bun](https://bun.sh) 1.1+ (preferred; lockfile is `bun.lock`)
- Or Node.js 22+ with `npm` / `pnpm` (install works, but Bun is the source of truth for the lockfile)

## Installation

```sh
git clone https://github.com/kimaniks001/fleet-vision-kenya.git
cd fleet-vision-kenya
bun install
```

## Local development

```sh
bun run dev
```

Open the URL Vite prints (typically `http://localhost:3000` or `5173` depending on environment).

## Type checking

```sh
bun run typecheck
```

## Testing

```sh
bun run test        # Vitest unit/component tests (mock data only)
bun run test:e2e    # Playwright flagship journey against local preview
```

Automated tests **must not** call Fleet2/Traccar. Tracking mapper tests use sanitised fixtures only.

## Linting

```sh
bun run lint
```

Format:

```sh
bun run format
```

## Production build

```sh
bun run build
bun run preview   # serves Nitro Node output: node .output/server/index.mjs
```

> Note: plain `vite preview` is not used. Outside the Lovable sandbox the production server lives under `.output/server/` (Nitro `node-server`). Inside Lovable’s sandbox the wrapper still builds the Cloudflare module target.

## Canonical mock data

| Concern | Location |
| --- | --- |
| Seed domain model & demonstration data | `src/lib/mock-data.ts` |
| Replaceable read service boundary | `src/lib/services/fleet-service.ts` |
| Session mutations (alerts, fuel, maintenance, geofences, reset) | `src/lib/fleet-store.tsx` |
| Flow dialogs (add vehicle/driver/fuel/geofence/maintenance) | `src/components/flows.tsx` |

### Canonical flagship unit

- Registration: **KDA 245M**
- Vehicle: **Isuzu FRR 10T** (`v1`)
- Driver: **Brian Otieno** (`d1`)
- Active trip: **t1** — Industrial Area Depot → Thika Distribution Hub

These identities must stay consistent across tracking, vehicle, trip, alert, fuel and maintenance views.

## Demonstration-data reset

Settings → Preferences → **Reset prototype data** restores the in-memory session store to the canonical Sanaa Logistics seed.

## Primary routes

| Product surface | Path |
| --- | --- |
| Fleet Command (Overview) | `/` (alias `/command`) |
| Live Tracking | `/live-tracking` (alias `/tracking`) |
| Vehicles | `/vehicles`, `/vehicles/$vehicleId` |
| Drivers | `/drivers`, `/drivers/$driverId` |
| Trips / playback | `/trips`, `/trips/$tripId` (alias `/trips/$tripId/playback`) |
| Geofences | `/geofences` |
| Alerts | `/alerts`, `/alerts/$alertId` |
| Fuel | `/fuel` |
| Maintenance | `/maintenance` |
| Reports | `/reports` |
| Billing | `/billing` |
| Settings | `/settings` |

## Documentation

- [Roadmap](docs/ROADMAP.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Integration boundaries](docs/INTEGRATION_BOUNDARIES.md)
- [Traccar discovery plan](docs/TRACCAR_DISCOVERY_PLAN.md)
- [Traccar discovery report](docs/TRACCAR_DISCOVERY_REPORT.md) (live install access blocked; reference-only)
- [Domain mapping](docs/TRACCAR_DOMAIN_MAPPING.md) (proposed; install verification blocked)
- [Tracking adapter design](docs/TRACKING_ADAPTER_DESIGN.md)
- [Data ownership matrix](docs/DATA_OWNERSHIP_MATRIX.md)
- [Integration risks](docs/TRACCAR_INTEGRATION_RISKS.md)
- [Activation checklist](docs/TRACCAR_INTEGRATION_ACTIVATION_CHECKLIST.md)
- [Staging runbook](docs/TRACCAR_STAGING_RUNBOOK.md)
- [Phase 4 report](docs/PHASE_4_REPORT.md)
- [Phase 5 report](docs/PHASE_5_REPORT.md)
- [Phase 6 deferral report](docs/PHASE_6_DEFERRAL_REPORT.md)
## Repository notes

This project remains connected to [Lovable](https://lovable.dev). The GitHub remote is `kimaniks001/fleet-vision-kenya`. Do not force-push or rewrite published history on the Lovable-connected branch.
