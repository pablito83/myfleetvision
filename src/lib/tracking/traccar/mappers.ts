import {
  isStaleFix,
  knotsToKph,
  metersToKm,
  normaliseCourseDeg,
  parseIsoTimestamp,
} from "../normalize";
import type { NormalisedDevice, NormalisedPosition, NormalisedTripSummary } from "../types";
import type { TraccarDeviceDto, TraccarPositionDto, TraccarReportTripDto } from "./transport-types";

const DEFAULT_STALE_MS = 5 * 60 * 1000;

function attrBool(attrs: Record<string, unknown> | undefined, key: string): boolean | null {
  if (!attrs || !(key in attrs)) return null;
  const v = attrs[key];
  if (typeof v === "boolean") return v;
  if (v === 0 || v === "0" || v === "false") return false;
  if (v === 1 || v === "1" || v === "true") return true;
  return null;
}

export function mapTraccarDevice(dto: TraccarDeviceDto): NormalisedDevice {
  const statusRaw = (dto.status ?? "").toLowerCase();
  const status =
    statusRaw === "online" ? "online" : statusRaw === "offline" ? "offline" : "unknown";

  return {
    deviceKey: String(dto.id),
    uniqueId: dto.uniqueId,
    name: dto.name,
    status,
    disabled: Boolean(dto.disabled),
    lastUpdateIso: parseIsoTimestamp(dto.lastUpdate ?? null),
    groupKey: dto.groupId == null ? null : String(dto.groupId),
    phone: dto.phone ?? null,
    model: dto.model ?? null,
    category: dto.category ?? null,
    attributes: dto.attributes ?? {},
  };
}

export function mapTraccarPosition(
  dto: TraccarPositionDto,
  opts: { nowMs?: number; staleMs?: number; speedUnit?: "knots" | "kph" } = {},
): NormalisedPosition {
  const nowMs = opts.nowMs ?? Date.now();
  const staleMs = opts.staleMs ?? DEFAULT_STALE_MS;
  const fixTimeIso = parseIsoTimestamp(dto.fixTime ?? dto.deviceTime ?? null);
  const speedRaw = dto.speed ?? null;
  // TODO(discovery): confirm whether /api/positions speed is knots or km/h on the installed build.
  const speedKph =
    speedRaw == null ? null : opts.speedUnit === "kph" ? speedRaw : knotsToKph(speedRaw);
  const attrs = dto.attributes ?? {};

  return {
    deviceKey: String(dto.deviceId),
    fixTimeIso,
    serverTimeIso: parseIsoTimestamp(dto.serverTime ?? null),
    latitude: dto.latitude ?? null,
    longitude: dto.longitude ?? null,
    speedKph,
    courseDeg: normaliseCourseDeg(dto.course),
    altitudeM: dto.altitude ?? null,
    accuracyM: dto.accuracy ?? null,
    address: dto.address ?? null,
    valid: dto.valid ?? null,
    ignition: attrBool(attrs, "ignition"),
    motion: attrBool(attrs, "motion"),
    stale: isStaleFix(fixTimeIso, nowMs, staleMs),
    attributes: attrs,
  };
}

export function mapTraccarTrip(dto: TraccarReportTripDto): NormalisedTripSummary {
  return {
    deviceKey: String(dto.deviceId),
    startTimeIso: parseIsoTimestamp(dto.startTime ?? null),
    endTimeIso: parseIsoTimestamp(dto.endTime ?? null),
    startAddress: dto.startAddress ?? null,
    endAddress: dto.endAddress ?? null,
    distanceKm: metersToKm(dto.distance),
    durationSec: dto.duration ?? null,
    maxSpeedKph: knotsToKph(dto.maxSpeed),
    avgSpeedKph: knotsToKph(dto.averageSpeed),
    driverUniqueId: dto.driverUniqueId ?? null,
    driverName: dto.driverName ?? null,
  };
}
