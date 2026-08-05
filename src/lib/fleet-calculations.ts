import type { FuelEntry, MaintenanceRecord, Vehicle, VehicleStatus } from "@/lib/mock-data";

/** Pure helpers for demonstration calculations and filtering (unit-tested). */

export function countByStatus(vehicles: Vehicle[]): Record<VehicleStatus, number> {
  return vehicles.reduce(
    (acc, v) => {
      acc[v.status] += 1;
      return acc;
    },
    { moving: 0, parked: 0, idling: 0, offline: 0 } as Record<VehicleStatus, number>,
  );
}

export function filterVehicles(
  vehicles: Vehicle[],
  opts: { q?: string; status?: VehicleStatus | "all" } = {},
): Vehicle[] {
  const q = opts.q?.trim().toLowerCase();
  return vehicles.filter((v) => {
    if (opts.status && opts.status !== "all" && v.status !== opts.status) return false;
    if (!q) return true;
    return (
      v.registration.toLowerCase().includes(q) ||
      v.name.toLowerCase().includes(q) ||
      v.area.toLowerCase().includes(q)
    );
  });
}

export function totalFuelLitres(entries: FuelEntry[], vehicleId?: string): number {
  return entries
    .filter((e) => (vehicleId ? e.vehicleId === vehicleId : true))
    .reduce((sum, e) => sum + e.litres, 0);
}

export function totalFuelCostKes(entries: FuelEntry[], vehicleId?: string): number {
  return entries
    .filter((e) => (vehicleId ? e.vehicleId === vehicleId : true))
    .reduce((sum, e) => sum + e.costKes, 0);
}

export function updateMaintenanceStatus(
  records: MaintenanceRecord[],
  id: string,
  status: MaintenanceRecord["status"],
): MaintenanceRecord[] {
  return records.map((r) => (r.id === id ? { ...r, status } : r));
}
