/**
 * Normalised tracking domain types used by adapters.
 * These are intentionally independent of Traccar transport field names.
 */

export type TrackingConnectivity = "online" | "offline" | "unknown";

export interface NormalisedPosition {
  deviceKey: string;
  fixTimeIso: string | null;
  serverTimeIso: string | null;
  latitude: number | null;
  longitude: number | null;
  /** Speed in kilometres per hour after normalisation. */
  speedKph: number | null;
  /** Course/heading in degrees [0, 360), null if missing. */
  courseDeg: number | null;
  altitudeM: number | null;
  accuracyM: number | null;
  address: string | null;
  valid: boolean | null;
  ignition: boolean | null;
  motion: boolean | null;
  stale: boolean;
  attributes: Record<string, unknown>;
}

export interface NormalisedDevice {
  deviceKey: string;
  uniqueId: string;
  name: string;
  status: TrackingConnectivity;
  disabled: boolean;
  lastUpdateIso: string | null;
  groupKey: string | null;
  phone: string | null;
  model: string | null;
  category: string | null;
  attributes: Record<string, unknown>;
}

export interface NormalisedTripSummary {
  deviceKey: string;
  startTimeIso: string | null;
  endTimeIso: string | null;
  startAddress: string | null;
  endAddress: string | null;
  /** Distance in kilometres. */
  distanceKm: number | null;
  /** Duration in seconds. */
  durationSec: number | null;
  maxSpeedKph: number | null;
  avgSpeedKph: number | null;
  driverUniqueId: string | null;
  driverName: string | null;
}

export interface TrackingError {
  code:
    | "NOT_CONFIGURED"
    | "DISABLED"
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "NOT_FOUND"
    | "RATE_LIMITED"
    | "NETWORK"
    | "INVALID_PAYLOAD"
    | "STALE_DATA"
    | "UNKNOWN";
  message: string;
  retryable: boolean;
  cause?: unknown;
}

export type TrackingResult<T> = { ok: true; data: T } | { ok: false; error: TrackingError };

export interface LiveSubscription {
  unsubscribe(): void;
}

export interface LiveHandlers {
  onDevices?: (devices: NormalisedDevice[]) => void;
  onPositions?: (positions: NormalisedPosition[]) => void;
  onError?: (error: TrackingError) => void;
}
