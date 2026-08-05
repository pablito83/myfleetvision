import { trackingError } from "../errors";
import type { TrackingProvider } from "../provider";
import type { LiveHandlers, LiveSubscription, TrackingResult } from "../types";

/**
 * Disabled Traccar provider placeholder.
 *
 * Live Fleet2/Traccar activation is deferred. This class must not open
 * sockets, HTTP connections, or polling loops. All methods return DISABLED.
 */
export class TraccarTrackingProvider implements TrackingProvider {
  readonly id = "traccar-disabled";
  async listDevices(): Promise<TrackingResult<never>> {
    return this.blocked();
  }

  async getLatestPositions(): Promise<TrackingResult<never>> {
    return this.blocked();
  }

  async getRouteHistory(): Promise<TrackingResult<never>> {
    return this.blocked();
  }

  async getTrips(): Promise<TrackingResult<never>> {
    return this.blocked();
  }

  subscribeLive(_handlers: LiveHandlers): LiveSubscription {
    return {
      unsubscribe() {
        /* no-op */
      },
    };
  }

  private blocked(): TrackingResult<never> {
    return {
      ok: false,
      error: trackingError(
        "DISABLED",
        "TraccarTrackingProvider is disabled. Live activation is deferred until authorised non-production access exists. See docs/TRACCAR_INTEGRATION_ACTIVATION_CHECKLIST.md.",
      ),
    };
  }
}
