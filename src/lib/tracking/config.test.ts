import { describe, expect, it } from "vitest";

import {
  TrackingConfigurationError,
  createTrackingProvider,
  describeTrackingConfig,
  getTrackingConfig,
  isLiveTrackingEnabled,
  resolveTrackingMode,
} from "@/lib/tracking";
import { MockTrackingProvider } from "@/lib/tracking/mock-provider";
import { TraccarTrackingProvider } from "@/lib/tracking/traccar/provider";

describe("tracking configuration fail-safes", () => {
  it("defaults to mock mode when no environment variables are supplied", () => {
    const config = getTrackingConfig({});
    expect(config.mode).toBe("mock");
    expect(config.baseUrl).toBeNull();
    expect(config.requestTimeoutMs).toBe(10_000);
    expect(config.liveUpdateMode).toBe("none");
    expect(config.pilotDeviceId).toBeNull();
    expect(isLiveTrackingEnabled(config)).toBe(false);
  });

  it("does not enable live tracking when base URL is set but mode is missing", () => {
    const config = getTrackingConfig({
      VITE_TRACKING_BASE_URL: "https://example.invalid",
    });
    expect(config.mode).toBe("mock");
    expect(isLiveTrackingEnabled(config)).toBe(false);
    expect(
      createTrackingProvider({ VITE_TRACKING_BASE_URL: "https://example.invalid" }),
    ).toBeInstanceOf(MockTrackingProvider);
  });

  it("rejects invalid tracking mode with a clear configuration error", () => {
    expect(() => resolveTrackingMode("production")).toThrow(TrackingConfigurationError);
    expect(() => getTrackingConfig({ VITE_TRACKING_MODE: "production" })).toThrow(
      TrackingConfigurationError,
    );
  });

  it("rejects deferred live mode without enabling network", () => {
    expect(() => resolveTrackingMode("traccar")).toThrow(/deferred/i);
    expect(() => getTrackingConfig({ VITE_TRACKING_MODE: "traccar" })).toThrow(
      TrackingConfigurationError,
    );
    expect(isLiveTrackingEnabled()).toBe(false);
  });

  it("selects the inert Traccar provider for traccar-disabled mode", async () => {
    const provider = createTrackingProvider({ VITE_TRACKING_MODE: "traccar-disabled" });
    expect(provider).toBeInstanceOf(TraccarTrackingProvider);
    const result = await provider.listDevices();
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("DISABLED");
      expect(JSON.stringify(result.error)).not.toMatch(/token|password|cookie/i);
    }
  });

  it("never includes confidential values in config log summaries", () => {
    const summary = describeTrackingConfig(
      getTrackingConfig({
        VITE_TRACKING_MODE: "mock",
        VITE_TRACKING_BASE_URL: "https://example.invalid",
        VITE_TRACKING_PILOT_DEVICE_ID: "device-placeholder",
      }),
    );
    expect(summary).toContain("mode=mock");
    expect(summary).toContain("baseUrl=[set]");
    expect(summary).not.toContain("https://example.invalid");
    expect(summary).not.toContain("device-placeholder");
    expect(summary).not.toMatch(/token|password|cookie/i);
  });
});
