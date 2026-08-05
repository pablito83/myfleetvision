import { CANONICAL } from "@/lib/services/fleet-service";
import { vehicles } from "@/lib/mock-data";

import type { TrackingProvider } from "./provider";
import type {
  LiveHandlers,
  LiveSubscription,
  NormalisedDevice,
  NormalisedPosition,
  NormalisedTripSummary,
  TrackingResult,
} from "./types";

function ok<T>(data: T): TrackingResult<T> {
  return { ok: true, data };
}

/**
 * Mock tracking provider backed by canonical demonstration vehicles.
 * Remains the default runtime implementation.
 */
export class MockTrackingProvider implements TrackingProvider {
  readonly id = "mock";

  async listDevices(): Promise<TrackingResult<NormalisedDevice[]>> {
    return ok(
      vehicles.map((v) => ({
        deviceKey: v.id,
        uniqueId: `MOCK-${v.registration.replace(/\s+/g, "")}`,
        name: v.registration,
        status: v.status === "offline" ? "offline" : "online",
        disabled: false,
        lastUpdateIso: new Date(Date.now() - v.lastUpdateSec * 1000).toISOString(),
        groupKey: null,
        phone: null,
        model: v.model,
        category: v.category,
        attributes: { vehicleId: v.id, driverId: v.driverId },
      })),
    );
  }

  async getLatestPositions(deviceKeys?: string[]): Promise<TrackingResult<NormalisedPosition[]>> {
    const selected = deviceKeys?.length
      ? vehicles.filter((v) => deviceKeys.includes(v.id))
      : vehicles;
    return ok(
      selected.map((v) => ({
        deviceKey: v.id,
        fixTimeIso: new Date(Date.now() - v.lastUpdateSec * 1000).toISOString(),
        serverTimeIso: new Date().toISOString(),
        latitude: v.lat,
        longitude: v.lng,
        speedKph: v.speed,
        courseDeg: v.heading,
        altitudeM: null,
        accuracyM: null,
        address: v.location,
        valid: v.status !== "offline",
        ignition: v.ignition,
        motion: v.status === "moving",
        stale: v.status === "offline",
        attributes: {},
      })),
    );
  }

  async getRouteHistory(input: {
    deviceKey: string;
    fromIso: string;
    toIso: string;
  }): Promise<TrackingResult<NormalisedPosition[]>> {
    const v = vehicles.find((x) => x.id === input.deviceKey);
    if (!v) return ok([]);
    // Deterministic synthetic trail from stylised map points — not real GPS.
    return ok(
      v.trail.map((p, i) => ({
        deviceKey: v.id,
        fixTimeIso: new Date(Date.parse(input.fromIso) + i * 60_000).toISOString(),
        serverTimeIso: new Date(Date.parse(input.fromIso) + i * 60_000).toISOString(),
        latitude: v.lat + (p.y - 50) * 0.001,
        longitude: v.lng + (p.x - 50) * 0.001,
        speedKph: v.speed,
        courseDeg: v.heading,
        altitudeM: null,
        accuracyM: null,
        address: v.location,
        valid: true,
        ignition: true,
        motion: true,
        stale: false,
        attributes: { synthetic: true },
      })),
    );
  }

  async getTrips(input: {
    deviceKey: string;
    fromIso: string;
    toIso: string;
  }): Promise<TrackingResult<NormalisedTripSummary[]>> {
    if (input.deviceKey !== CANONICAL.vehicleId) return ok([]);
    return ok([
      {
        deviceKey: CANONICAL.vehicleId,
        startTimeIso: input.fromIso,
        endTimeIso: input.toIso,
        startAddress: "Industrial Area Depot",
        endAddress: "Thika Distribution Hub",
        distanceKm: 62.4,
        durationSec: 9660,
        maxSpeedKph: 84,
        avgSpeedKph: 41,
        driverUniqueId: CANONICAL.driverId,
        driverName: CANONICAL.driverName,
      },
    ]);
  }

  subscribeLive(handlers: LiveHandlers): LiveSubscription {
    let alive = true;
    const tick = async () => {
      if (!alive) return;
      const devices = await this.listDevices();
      const positions = await this.getLatestPositions();
      if (devices.ok) handlers.onDevices?.(devices.data);
      if (positions.ok) handlers.onPositions?.(positions.data);
    };
    void tick();
    const timer = setInterval(() => void tick(), 15_000);
    return {
      unsubscribe() {
        alive = false;
        clearInterval(timer);
      },
    };
  }
}
