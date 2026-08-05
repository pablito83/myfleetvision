/**
 * Tracking configuration.
 *
 * Default runtime mode is always mock. Live Traccar activation is DEFERRED
 * until the Traccar Activation Phase prerequisites are met (verified install,
 * authorised account, and credentials stored outside git).
 *
 * Browser-safe (VITE_*): mode, optional non-secret base URL, timeout, live mode,
 * optional pilot device id placeholder.
 *
 * Server-side only (never VITE_*, never read by this frontend module):
 * TRACKING_AUTH_TOKEN — documented for a future BFF if one is introduced.
 * Do not invent a backend merely to hold an unused token.
 */

export type TrackingMode = "mock" | "traccar-disabled";
export type LiveUpdateMode = "none" | "poll" | "websocket-planned" | "disabled";

export class TrackingConfigurationError extends Error {
  readonly code = "TRACKING_CONFIGURATION_ERROR" as const;

  constructor(message: string) {
    super(message);
    this.name = "TrackingConfigurationError";
  }
}

export interface TrackingConfig {
  mode: TrackingMode;
  liveUpdateMode: LiveUpdateMode;
  /** Browser-visible non-secret base URL placeholder only. Never put tokens here. */
  baseUrl: string | null;
  requestTimeoutMs: number;
  /** Empty placeholder for a future approved test device id — not a secret. */
  pilotDeviceId: string | null;
}

const DEFAULT_TIMEOUT_MS = 10_000;
const VALID_LIVE_MODES = new Set(["none", "poll", "websocket-planned", "disabled"]);

function readEnv(name: string): string | undefined {
  const env = typeof import.meta !== "undefined" ? import.meta.env : undefined;
  const value = env?.[name];
  return typeof value === "string" ? value : undefined;
}

/**
 * Resolve tracking mode from raw env input.
 * Missing/empty → mock. Explicit "traccar"/"live" cannot enable network while deferred.
 */
export function resolveTrackingMode(raw: string | undefined): TrackingMode {
  if (raw == null || raw.trim() === "") return "mock";
  const mode = raw.trim().toLowerCase();
  if (mode === "mock") return "mock";
  if (mode === "traccar-disabled") return "traccar-disabled";
  if (mode === "traccar" || mode === "live") {
    throw new TrackingConfigurationError(
      `Tracking mode "${raw}" is deferred. Live Fleet2/Traccar activation awaits authorised non-production access. Use "mock" (default) or "traccar-disabled". See docs/TRACCAR_INTEGRATION_ACTIVATION_CHECKLIST.md.`,
    );
  }
  throw new TrackingConfigurationError(
    `Invalid tracking mode "${raw}". Allowed: mock, traccar-disabled. Live activation is deferred. See docs/TRACCAR_STAGING_RUNBOOK.md.`,
  );
}

export function resolveLiveUpdateMode(raw: string | undefined): LiveUpdateMode {
  if (raw == null || raw.trim() === "") return "none";
  const mode = raw.trim().toLowerCase();
  if (VALID_LIVE_MODES.has(mode)) return mode as LiveUpdateMode;
  throw new TrackingConfigurationError(
    `Invalid tracking live-update mode "${raw}". Allowed: none, poll, websocket-planned, disabled.`,
  );
}

export function resolveRequestTimeoutMs(raw: string | undefined): number {
  if (raw == null || raw.trim() === "") return DEFAULT_TIMEOUT_MS;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) {
    throw new TrackingConfigurationError(
      `Invalid VITE_TRACKING_REQUEST_TIMEOUT_MS "${raw}". Must be a positive number.`,
    );
  }
  return n;
}

export function getTrackingConfig(
  envOverrides?: Record<string, string | undefined>,
): TrackingConfig {
  const read = (name: string) => (envOverrides ? envOverrides[name] : readEnv(name));

  return {
    mode: resolveTrackingMode(read("VITE_TRACKING_MODE")),
    liveUpdateMode: resolveLiveUpdateMode(read("VITE_TRACKING_LIVE_MODE")),
    baseUrl: read("VITE_TRACKING_BASE_URL")?.trim() || null,
    requestTimeoutMs: resolveRequestTimeoutMs(read("VITE_TRACKING_REQUEST_TIMEOUT_MS")),
    pilotDeviceId: read("VITE_TRACKING_PILOT_DEVICE_ID")?.trim() || null,
  };
}

/**
 * Live tracking is never enabled while activation is deferred.
 * Missing config cannot accidentally enable live mode.
 */
export function isLiveTrackingEnabled(_config: TrackingConfig = getTrackingConfig()): boolean {
  return false;
}

/** Safe summary for logs — never includes tokens or other confidential values. */
export function describeTrackingConfig(config: TrackingConfig): string {
  return [
    `mode=${config.mode}`,
    `liveUpdateMode=${config.liveUpdateMode}`,
    `baseUrl=${config.baseUrl ? "[set]" : "[empty]"}`,
    `requestTimeoutMs=${config.requestTimeoutMs}`,
    `pilotDeviceId=${config.pilotDeviceId ? "[set]" : "[empty]"}`,
  ].join(" ");
}
