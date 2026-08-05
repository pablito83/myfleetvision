import type {
  LiveHandlers,
  LiveSubscription,
  NormalisedDevice,
  NormalisedPosition,
  NormalisedTripSummary,
  TrackingResult,
} from "./types";

/**
 * Generic tracking provider boundary.
 *
 * Page components must not call Traccar transport directly. Wire providers
 * through this interface (and later into FleetReadService) once activation is
 * authorised.
 */
export interface TrackingProvider {
  readonly id: string;
  listDevices(): Promise<TrackingResult<NormalisedDevice[]>>;
  getLatestPositions(deviceKeys?: string[]): Promise<TrackingResult<NormalisedPosition[]>>;
  getRouteHistory(input: {
    deviceKey: string;
    fromIso: string;
    toIso: string;
  }): Promise<TrackingResult<NormalisedPosition[]>>;
  getTrips(input: {
    deviceKey: string;
    fromIso: string;
    toIso: string;
  }): Promise<TrackingResult<NormalisedTripSummary[]>>;
  /**
   * Live updates. Mock may emit synthetic ticks; Traccar provider remains
   * disabled while activation is deferred and must not open network sockets.
   */
  subscribeLive(handlers: LiveHandlers): LiveSubscription;
}
