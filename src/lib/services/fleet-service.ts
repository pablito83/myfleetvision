/**
 * Replaceable fleet data boundary.
 *
 * Phase 4/5: operational pages use mock seed + session store. Tracking
 * telemetry has a separate `TrackingProvider` boundary under
 * `@/lib/tracking` (default mock; Traccar provider disabled).
 *
 * Do not invent Traccar or SecurePay payload shapes here. Do not enable
 * production network calls from this module.
 */

import {
  alerts,
  drivers,
  fuelEntries,
  geofences,
  maintenance,
  organisations,
  trips,
  vehicles,
  vehicleById,
  driverById,
  type Driver,
  type FleetAlert,
  type FuelEntry,
  type Geofence,
  type MaintenanceRecord,
  type Trip,
  type Vehicle,
} from "@/lib/mock-data";

/** Stable identifiers used by the approved demonstration experience. */
export const CANONICAL = {
  organisationId: "org-1",
  vehicleId: "v1",
  driverId: "d1",
  registration: "KDA 245M",
  vehicleName: "Isuzu FRR 10T",
  driverName: "Brian Otieno",
  activeTripId: "t1",
} as const;

export interface FleetReadService {
  listVehicles(): Vehicle[];
  getVehicle(id: string): Vehicle | undefined;
  listDrivers(): Driver[];
  getDriver(id: string): Driver | undefined;
  listTrips(): Trip[];
  getTrip(id: string): Trip | undefined;
  listAlerts(): FleetAlert[];
  getAlert(id: string): FleetAlert | undefined;
  listFuelEntries(): FuelEntry[];
  listMaintenance(): MaintenanceRecord[];
  listGeofences(): Geofence[];
  listOrganisations(): typeof organisations;
}

/** In-memory mock implementation backed by the canonical seed dataset. */
export const mockFleetReadService: FleetReadService = {
  listVehicles: () => vehicles,
  getVehicle: (id) => vehicleById(id) ?? undefined,
  listDrivers: () => drivers,
  getDriver: (id) => driverById(id) ?? undefined,
  listTrips: () => trips,
  getTrip: (id) => trips.find((t) => t.id === id),
  listAlerts: () => alerts,
  getAlert: (id) => alerts.find((a) => a.id === id),
  listFuelEntries: () => fuelEntries,
  listMaintenance: () => maintenance,
  listGeofences: () => geofences,
  listOrganisations: () => organisations,
};

/** Active read service. Swap this binding in later phases — not page imports. */
export let fleetReadService: FleetReadService = mockFleetReadService;

export function setFleetReadService(next: FleetReadService) {
  fleetReadService = next;
}

/** Reset to the canonical mock read service (tests / demo reset helpers). */
export function resetFleetReadService() {
  fleetReadService = mockFleetReadService;
}
