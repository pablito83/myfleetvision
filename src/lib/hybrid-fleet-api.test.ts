import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchHybridSnapshot } from "@/lib/hybrid-fleet-api";
import type { Driver } from "@/lib/mock-data";

const fallbackDrivers: Driver[] = [];

afterEach(() => {
  vi.restoreAllMocks();
});

describe("fetchHybridSnapshot", () => {
  it("normalises Traccar history and Fleet2 drivers", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          generatedAt: "2026-08-06T10:00:00Z",
          tracking: {
            devices: [{ id: "7", name: "KDA 245M" }],
            trips: [
              {
                deviceId: "7",
                startTime: "2026-08-06T08:00:00Z",
                endTime: "2026-08-06T09:00:00Z",
                startAddress: "Nairobi",
                endAddress: "Thika",
                distance: 42000,
                duration: 3600000,
                averageSpeed: 20,
                maxSpeed: 40,
              },
            ],
            events: [
              {
                id: "99",
                type: "deviceOverspeed",
                deviceId: "7",
                eventTime: "2026-08-06T08:30:00Z",
              },
            ],
            geofences: [
              {
                id: "3",
                name: "Depot",
                description: "Industrial Area",
                attributes: { type: "Depot", active: true },
              },
            ],
          },
          business: {
            drivers: [{ id: "d7", name: "Jane Doe", duty: "On duty" }],
          },
        }),
      }),
    );

    const snapshot = await fetchHybridSnapshot(fallbackDrivers);

    expect(snapshot.trips[0]).toMatchObject({
      vehicleId: "7",
      origin: "Nairobi",
      destination: "Thika",
      distance: 42,
      maxSpeed: 74,
    });
    expect(snapshot.alerts[0]).toMatchObject({
      type: "Speeding",
      vehicleId: "7",
      severity: "warning",
    });
    expect(snapshot.geofences[0]).toMatchObject({
      name: "Depot",
      events24h: 0,
    });
    expect(snapshot.drivers[0]).toMatchObject({
      id: "d7",
      name: "Jane Doe",
      duty: "On duty",
    });
  });

  it("rejects unsuccessful responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 502,
      }),
    );

    await expect(
      fetchHybridSnapshot(fallbackDrivers),
    ).rejects.toThrow("Fleet snapshot API returned 502");
  });
});
