import { cn } from "@/lib/utils";

/**
 * Abstract route-and-location emblem: a route polyline threading two
 * waypoint nodes. Used as the JapakGIS master brand mark.
 */
export function JapakMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={cn("size-8", className)} aria-hidden="true">
      <path
        d="M6 25c0-5 6-4 6-9s-6-4-6-9"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M9 26c6 0 5-7 10-7s7 3 7 3"
        stroke="var(--color-route)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="0.1 4.4"
      />
      <path
        d="M6 25c0-5 6-4 6-9s-6-4-6-9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="9 22"
      />
      <circle cx="23" cy="9" r="4.2" stroke="currentColor" strokeWidth="2" />
      <circle cx="23" cy="9" r="1.4" fill="currentColor" />
    </svg>
  );
}
