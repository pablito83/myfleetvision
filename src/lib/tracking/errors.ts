import type { TrackingError } from "./types";

export function trackingError(
  code: TrackingError["code"],
  message: string,
  opts: { retryable?: boolean; cause?: unknown } = {},
): TrackingError {
  return {
    code,
    message,
    retryable: opts.retryable ?? false,
    cause: opts.cause,
  };
}

export function translateHttpStatus(status: number): TrackingError {
  if (status === 401) return trackingError("UNAUTHORIZED", "Tracking authentication required");
  if (status === 403) return trackingError("FORBIDDEN", "Tracking permission denied");
  if (status === 404) return trackingError("NOT_FOUND", "Tracking resource not found");
  if (status === 429)
    return trackingError("RATE_LIMITED", "Tracking rate limit exceeded", { retryable: true });
  if (status >= 500)
    return trackingError("NETWORK", `Tracking upstream error (${status})`, { retryable: true });
  return trackingError("UNKNOWN", `Unexpected tracking response (${status})`);
}
