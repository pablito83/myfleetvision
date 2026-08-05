/**
 * Traccar transport shapes — REFERENCE ONLY.
 *
 * Source: official Traccar OpenAPI (`openapi.yaml` from traccar/traccar master,
 * info.version 6.14.5) retrieved 2026-07-30, plus https://www.traccar.org/traccar-api/
 * for WebSocket notes.
 *
 * TODO(discovery): verify field presence, units, and auth behaviour against the
 * installed Fleet2/Traccar version before enabling network calls.
 */

export interface TraccarDeviceDto {
  id: number;
  name: string;
  uniqueId: string;
  status?: string;
  disabled?: boolean;
  lastUpdate?: string | null;
  positionId?: number | null;
  groupId?: number | null;
  phone?: string | null;
  model?: string | null;
  contact?: string | null;
  category?: string | null;
  attributes?: Record<string, unknown>;
}

export interface TraccarPositionDto {
  id?: number;
  deviceId: number;
  protocol?: string;
  deviceTime?: string;
  fixTime?: string;
  serverTime?: string;
  valid?: boolean;
  latitude?: number;
  longitude?: number;
  altitude?: number;
  /** OpenAPI report docs describe speed in knots for reports; confirm for /positions. */
  speed?: number;
  course?: number;
  address?: string;
  accuracy?: number;
  geofenceIds?: number[];
  attributes?: Record<string, unknown>;
}

export interface TraccarReportTripDto {
  deviceId: number;
  deviceName?: string;
  maxSpeed?: number; // knots per OpenAPI description
  averageSpeed?: number; // knots
  distance?: number; // meters
  spentFuel?: number; // liters
  duration?: number; // seconds
  startTime?: string;
  startAddress?: string;
  startLat?: number;
  startLon?: number;
  endTime?: string;
  endAddress?: string;
  endLat?: number;
  endLon?: number;
  driverUniqueId?: string;
  driverName?: string;
}

export interface TraccarSocketMessageDto {
  devices?: TraccarDeviceDto[];
  positions?: TraccarPositionDto[];
  events?: Array<Record<string, unknown>>;
}
