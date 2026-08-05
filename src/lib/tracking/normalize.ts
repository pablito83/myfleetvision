/** Unit and timestamp normalisation helpers (pure, testable). */

const KNOTS_TO_KPH = 1.852;
const METERS_TO_KM = 0.001;

/**
 * Traccar OpenAPI (master / documented 6.14.5) describes report speeds in knots
 * and distances in meters. Confirm against the installed Fleet2/Traccar build
 * before activation — TODO(discovery): verify units on installed version.
 */
export function knotsToKph(knots: number | null | undefined): number | null {
  if (knots == null || Number.isNaN(knots)) return null;
  return knots * KNOTS_TO_KPH;
}

export function metersToKm(meters: number | null | undefined): number | null {
  if (meters == null || Number.isNaN(meters)) return null;
  return meters * METERS_TO_KM;
}

export function parseIsoTimestamp(value: string | null | undefined): string | null {
  if (!value) return null;
  const ms = Date.parse(value);
  if (Number.isNaN(ms)) return null;
  return new Date(ms).toISOString();
}

export function isStaleFix(fixTimeIso: string | null, nowMs: number, maxAgeMs: number): boolean {
  if (!fixTimeIso) return true;
  const fixMs = Date.parse(fixTimeIso);
  if (Number.isNaN(fixMs)) return true;
  return nowMs - fixMs > maxAgeMs;
}

export function normaliseCourseDeg(course: number | null | undefined): number | null {
  if (course == null || Number.isNaN(course)) return null;
  const mod = ((course % 360) + 360) % 360;
  return mod;
}
