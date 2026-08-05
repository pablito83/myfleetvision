import { describe, expect, it } from "vitest";

import { FleetProvider, useFleet } from "@/lib/fleet-store";
import { renderHook, act } from "@testing-library/react";
import type { ReactNode } from "react";

function wrapper({ children }: { children: ReactNode }) {
  return <FleetProvider>{children}</FleetProvider>;
}

describe("fleet store mutations", () => {
  it("acknowledges an alert", () => {
    const { result } = renderHook(() => useFleet(), { wrapper });
    const open = result.current.alerts.find((a) => a.status === "Open");
    expect(open).toBeTruthy();
    act(() => {
      result.current.setAlertStatus(open!.id, "Acknowledged");
    });
    expect(result.current.alerts.find((a) => a.id === open!.id)?.status).toBe("Acknowledged");
  });

  it("adds a fuel entry and resets demonstration data", () => {
    const { result } = renderHook(() => useFleet(), { wrapper });
    const before = result.current.fuel.length;
    act(() => {
      result.current.addFuelEntry({
        vehicleId: "v1",
        driverId: "d1",
        date: "2026-07-30",
        station: "Test Station",
        litres: 10,
        costKes: 2000,
        odometer: 184400,
        efficiency: 8,
        anomaly: false,
      });
    });
    expect(result.current.fuel.length).toBe(before + 1);
    act(() => {
      result.current.reset();
    });
    expect(result.current.fuel.length).toBe(before);
  });

  it("schedules maintenance", () => {
    const { result } = renderHook(() => useFleet(), { wrapper });
    const before = result.current.maintenance.length;
    act(() => {
      result.current.scheduleService({
        vehicleId: "v1",
        type: "Inspection",
        provider: "Test Garage",
        dueDate: "2026-08-30",
        dueKm: 1000,
        status: "Upcoming",
        costKes: 0,
        downtimeDays: 0,
        notes: "Phase 5 test",
      });
    });
    expect(result.current.maintenance.length).toBe(before + 1);
  });
});
