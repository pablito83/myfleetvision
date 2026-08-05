import { getTrackingConfig, isLiveTrackingEnabled, type TrackingConfig } from "./config";
import { MockTrackingProvider } from "./mock-provider";
import type { TrackingProvider } from "./provider";
import { TraccarTrackingProvider } from "./traccar/provider";

export * from "./types";
export * from "./provider";
export * from "./normalize";
export * from "./errors";
export * from "./config";
export { MockTrackingProvider } from "./mock-provider";
export { TraccarTrackingProvider } from "./traccar/provider";
export { mapTraccarDevice, mapTraccarPosition, mapTraccarTrip } from "./traccar/mappers";
export type {
  TraccarDeviceDto,
  TraccarPositionDto,
  TraccarReportTripDto,
  TraccarSocketMessageDto,
} from "./traccar/transport-types";

/**
 * Factory — always returns a safe provider.
 * Networked Traccar is never activated while live integration is deferred.
 * Missing env config defaults to mock and cannot enable live mode.
 */
export function createTrackingProvider(
  envOverrides?: Record<string, string | undefined>,
): TrackingProvider {
  const config: TrackingConfig = getTrackingConfig(envOverrides);
  if (isLiveTrackingEnabled(config)) {
    // Unreachable while activation is deferred; retained as a fail-safe.
    throw new Error("Live tracking cannot initialize while activation is deferred.");
  }
  if (config.mode === "traccar-disabled") {
    return new TraccarTrackingProvider();
  }
  return new MockTrackingProvider();
}

export const trackingProvider: TrackingProvider = createTrackingProvider();
