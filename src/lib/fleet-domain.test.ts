import { describe, expect, it } from "vitest";

import {
  countByStatus,
  filterVehicles,
  totalFuelCostKes,
  totalFuelLitres,
  updateMaintenanceStatus,
} from "@/lib/fleet-calculations";
import { fuelEntries, fleetSummary, maintenance, vehicles } from "@/lib/mock-data";
import { CANONICAL, fleetReadService } from "@/lib/services/fleet-service";

describe("canonical fleet identity", () => {
  it("keeps KDA 245M as Isuzu FRR 10T assigned to Brian Otieno", () => {
    const vehicle = fleetReadService.getVehicle(CANONICAL.vehicleId);
    const driver = fleetReadService.getDriver(CANONICAL.driverId);
    expect(vehicle?.registration).toBe("KDA 245M");
    expect(vehicle?.name).toBe("Isuzu FRR 10T");
    expect(vehicle?.driverId).toBe(CANONICAL.driverId);
    expect(driver?.name).toBe("Brian Otieno");
    expect(driver?.vehicleId).toBe(CANONICAL.vehicleId);
  });

  it("exposes active trip t1 for the flagship vehicle", () => {
    const trip = fleetReadService.getTrip(CANONICAL.activeTripId);
    expect(trip?.vehicleId).toBe(CANONICAL.vehicleId);
    expect(trip?.driverId).toBe(CANONICAL.driverId);
    expect(trip?.status).toBe("In progress");
    expect(trip?.origin).toContain("Industrial Area");
    expect(trip?.destination).toContain("Thika");
  });
});

describe("fleet totals and filtering", () => {
  it("matches canonical fleetSummary totals", () => {
    const counts = countByStatus(vehicles);
    expect(counts.moving + counts.parked + counts.idling + counts.offline).toBe(vehicles.length);
    expect(fleetSummary.total).toBe(vehicles.length);
  });

  it("filters vehicles by registration query", () => {
    const found = filterVehicles(vehicles, { q: "KDA 245M" });
    expect(found).toHaveLength(1);
    expect(found[0].id).toBe("v1");
  });

  it("filters vehicles by status", () => {
    const moving = filterVehicles(vehicles, { status: "moving" });
    expect(moving.every((v) => v.status === "moving")).toBe(true);
    expect(moving.length).toBe(countByStatus(vehicles).moving);
  });
});

describe("fuel and maintenance helpers", () => {
  it("sums fuel litres and cost for a vehicle", () => {
    const litres = totalFuelLitres(fuelEntries, "v1");
    const cost = totalFuelCostKes(fuelEntries, "v1");
    expect(litres).toBeGreaterThan(0);
    expect(cost).toBeGreaterThan(0);
  });

  it("updates maintenance status immutably", () => {
    const first = maintenance[0];
    const next = updateMaintenanceStatus(maintenance, first.id, "Completed");
    expect(next.find((r) => r.id === first.id)?.status).toBe("Completed");
    expect(maintenance.find((r) => r.id === first.id)?.status).toBe(first.status);
  });
});

describe("invalid entity handling", () => {
  it("returns undefined for unknown vehicle/driver/trip/alert ids", () => {
    expect(fleetReadService.getVehicle("missing")).toBeUndefined();
    expect(fleetReadService.getDriver("missing")).toBeUndefined();
    expect(fleetReadService.getTrip("missing")).toBeUndefined();
    expect(fleetReadService.getAlert("missing")).toBeUndefined();
  });
});
