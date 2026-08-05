import { describe, expect, it } from "vitest";

import {
  isStaleFix,
  knotsToKph,
  metersToKm,
  normaliseCourseDeg,
  parseIsoTimestamp,
} from "@/lib/tracking/normalize";
import {
  mapTraccarDevice,
  mapTraccarPosition,
  mapTraccarTrip,
} from "@/lib/tracking/traccar/mappers";
import { TraccarTrackingProvider } from "@/lib/tracking/traccar/provider";
import { MockTrackingProvider } from "@/lib/tracking/mock-provider";
import { translateHttpStatus } from "@/lib/tracking/errors";
import type { TraccarDeviceDto, TraccarPositionDto, TraccarReportTripDto } from "@/lib/tracking";

/** Sanitised fixtures — synthetic IDs only, no production data. */
const sampleDevice: TraccarDeviceDto = {
  id: 101,
  name: "DEMO-UNIT-1",
  uniqueId: "IMEI-000000000000001",
  status: "online",
  disabled: false,
  lastUpdate: "2026-07-30T09:00:00.000Z",
  groupId: 7,
  model: "FMB920",
  category: "truck",
  attributes: {},
};

const samplePosition: TraccarPositionDto = {
  id: 9001,
  deviceId: 101,
  deviceTime: "2026-07-30T08:59:50.000Z",
  fixTime: "2026-07-30T08:59:50.000Z",
  serverTime: "2026-07-30T09:00:01.000Z",
  valid: true,
  latitude: -1.286,
  longitude: 36.817,
  altitude: 1660,
  speed: 30, // knots in fixture assuming OpenAPI report convention
  course: 450,
  address: "Demo Road",
  accuracy: 8,
  attributes: { ignition: true, motion: true },
};

const stalePosition: TraccarPositionDto = {
  deviceId: 101,
  fixTime: "2026-07-30T07:00:00.000Z",
  attributes: {},
};

const sampleTrip: TraccarReportTripDto = {
  deviceId: 101,
  deviceName: "DEMO-UNIT-1",
  maxSpeed: 50,
  averageSpeed: 25,
  distance: 12400,
  duration: 3600,
  startTime: "2026-07-30T06:00:00.000Z",
  endTime: "2026-07-30T07:00:00.000Z",
  startAddress: "Depot A",
  endAddress: "Site B",
  driverUniqueId: "DRV-1",
  driverName: "Demo Driver",
};

describe("unit normalisation", () => {
  it("converts knots and meters", () => {
    expect(knotsToKph(30)).toBeCloseTo(55.56, 2);
    expect(metersToKm(12400)).toBeCloseTo(12.4, 5);
    expect(knotsToKph(null)).toBeNull();
  });

  it("parses timestamps and detects stale GPS", () => {
    expect(parseIsoTimestamp("not-a-date")).toBeNull();
    expect(parseIsoTimestamp("2026-07-30T09:00:00.000Z")).toBe("2026-07-30T09:00:00.000Z");
    const now = Date.parse("2026-07-30T09:10:00.000Z");
    expect(isStaleFix("2026-07-30T09:00:00.000Z", now, 5 * 60_000)).toBe(true);
    expect(isStaleFix("2026-07-30T09:08:00.000Z", now, 5 * 60_000)).toBe(false);
    expect(isStaleFix(null, now, 5 * 60_000)).toBe(true);
  });

  it("normalises course degrees", () => {
    expect(normaliseCourseDeg(450)).toBe(90);
    expect(normaliseCourseDeg(-90)).toBe(270);
  });
});

describe("traccar mappers (sanitised fixtures)", () => {
  it("maps device identity", () => {
    const d = mapTraccarDevice(sampleDevice);
    expect(d.deviceKey).toBe("101");
    expect(d.uniqueId).toBe("IMEI-000000000000001");
    expect(d.status).toBe("online");
  });

  it("maps position with missing/stale GPS", () => {
    const now = Date.parse("2026-07-30T09:00:00.000Z");
    const fresh = mapTraccarPosition(samplePosition, { nowMs: now, staleMs: 10 * 60_000 });
    expect(fresh.speedKph).toBeCloseTo(55.56, 2);
    expect(fresh.courseDeg).toBe(90);
    expect(fresh.ignition).toBe(true);
    expect(fresh.stale).toBe(false);

    const stale = mapTraccarPosition(stalePosition, { nowMs: now, staleMs: 5 * 60_000 });
    expect(stale.latitude).toBeNull();
    expect(stale.longitude).toBeNull();
    expect(stale.speedKph).toBeNull();
    expect(stale.stale).toBe(true);
  });

  it("maps trip summary units", () => {
    const t = mapTraccarTrip(sampleTrip);
    expect(t.distanceKm).toBeCloseTo(12.4, 5);
    expect(t.maxSpeedKph).toBeCloseTo(92.6, 1);
    expect(t.driverName).toBe("Demo Driver");
  });
});

describe("providers", () => {
  it("keeps mock provider online with canonical vehicle", async () => {
    const provider = new MockTrackingProvider();
    const devices = await provider.listDevices();
    expect(devices.ok).toBe(true);
    if (devices.ok) {
      expect(devices.data.some((d) => d.deviceKey === "v1")).toBe(true);
    }
  });

  it("keeps Traccar provider disabled (no network)", async () => {
    const provider = new TraccarTrackingProvider();
    const result = await provider.listDevices();
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("DISABLED");
  });

  it("translates HTTP statuses", () => {
    expect(translateHttpStatus(401).code).toBe("UNAUTHORIZED");
    expect(translateHttpStatus(429).retryable).toBe(true);
  });
});
