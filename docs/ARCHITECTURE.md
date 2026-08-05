# Architecture — JapakGIS Fleet

## Application structure

```
src/
  routes/                 # TanStack file-based routes + app shell (__root)
  components/             # Product UI (map, shell, flows) + ui/ (shadcn)
  lib/
    mock-data.ts          # Canonical domain types + seed data
    fleet-store.tsx       # Session-owned mutable fleet state
    fleet-calculations.ts # Pure demo helpers (filter/totals)
    services/
      fleet-service.ts    # Replaceable operational read-service boundary
    tracking/             # TrackingProvider + mock + disabled Traccar scaffold
    utils.ts              # cn() helper
  hooks/                  # Shared hooks (e.g. mobile breakpoint)
  styles.css              # Design tokens + Tailwind
  router.tsx              # Router factory + QueryClient
  start.ts / server.ts    # TanStack Start SSR entry & error normalisation
e2e/                      # Playwright smoke journeys (mock only)
public/                   # Static assets (favicon, robots)
docs/                     # Technical documentation
```

## Domain model

Canonical types live in `src/lib/mock-data.ts`:

- **Organisation** — demo tenants (e.g. Sanaa Logistics Ltd)
- **Vehicle** — registration, make/model, status, telemetry, service windows
- **Driver** — assignment, duty, safety score, licence
- **Trip** — origin/destination, speeds, stops, status
- **FleetAlert** — severity, type, acknowledgement
- **FuelEntry** — litres, cost (KES), anomaly flags
- **MaintenanceRecord** — schedule, cost, status
- **Geofence** — polygonal/circular demo zones on the simulated map

Flagship consistency rule: **KDA 245M / Isuzu FRR 10T / Brian Otieno / trip t1**.

## Data flow

```
mock-data.ts (immutable seed)
        │
        ├─► fleet-service.ts (read boundary used by detail loaders)
        │
        └─► fleet-store.tsx (cloned seed → session mutations)
                 │
                 ▼
           Route components / flows / dialogs
```

- List and interactive pages that mutate (vehicles list, alerts, fuel, maintenance, geofences, settings reset) read from **`useFleet()`**.
- Detail loaders for vehicle / driver / trip resolve entities through **`fleetReadService`** so a future adapter can replace the mock without rewriting the page shell.
- Charts and trends still read static series from `mock-data.ts`.

## State ownership

| State | Owner | Lifetime |
| --- | --- | --- |
| Seed operational data | `mock-data.ts` | Build-time constant |
| Session fleet mutations | `FleetProvider` (`fleet-store.tsx`) | In-memory until refresh/reset |
| Theme preference | `theme-provider.tsx` | `localStorage` key `japak-theme` only |
| UI selection (map marker, filters) | Route/component local state | Ephemeral |
| React Query client | `router.tsx` / root | Present for future server data; unused by mock pages |

There is no persisted operational database in Phase 4.

## Routing

TanStack Router file routes under `src/routes/`. Generated tree: `src/routeTree.gen.ts` (do not hand-edit; regenerate via Vite).

| Spec name | Implemented path |
| --- | --- |
| Command | `/` (+ redirect `/command`) |
| Tracking | `/live-tracking` (+ redirect `/tracking`) |
| Trip playback | `/trips/$tripId` (+ redirect `/trips/$tripId/playback`) |

Invalid entity IDs throw `notFound()` and render the root not-found UI.

## Map boundary

`src/components/fleet-map.tsx` is a **simulated** Nairobi command map (SVG roads, area labels, status-coloured markers, trails, geofence overlays, zoom/style/traffic toggles).

It is intentionally not Leaflet/Mapbox/Google Maps. Later phases may introduce a real map adapter behind this component’s props (`vehicles`, `selectedId`, `onSelect`, overlays) without replacing the surrounding command-centre composition.

## Mock-service boundary

- **Read (ops):** `src/lib/services/fleet-service.ts` → `FleetReadService` / `mockFleetReadService`
- **Write (session):** `src/lib/fleet-store.tsx`
- **Tracking telemetry:** `src/lib/tracking` → `TrackingProvider` (`MockTrackingProvider` default; `TraccarTrackingProvider` disabled)
- **Dialogs:** `src/components/flows.tsx`

`FleetReadService` is sufficient for mock operational pages. It is **not** yet a full async/paginated/live telemetry API. Phase 5 keeps it stable and adds `TrackingProvider` beside it. Merging live positions into vehicles requires verified device↔vehicle mapping (blocked).

Future adapters should implement tracking behind `TrackingProvider` and map into domain types without putting Traccar DTOs into UI components.

## Design-token ownership

Tokens and brand colours live in `src/styles.css` (CSS variables for navy/charcoal shell, emerald success, amber attention, critical red, route accents, typography). Product mark: `src/components/japak-mark.tsx`. Registration plates and signal indicators: `status-pill.tsx` / map markers.

Do not replace these with generic dashboard themes.

## Testing strategy

- `bun run typecheck`
- `bun run lint`
- `bun run test` — Vitest + Testing Library (domain, store, tracking mappers)
- `bun run test:e2e` — Playwright flagship journey against Nitro preview
- `bun run build` + preview smoke

Tests use mock data / sanitised fixtures only. They must never contact Fleet2/Traccar.
