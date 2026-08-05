import { createFileRoute, redirect } from "@tanstack/react-router";

/** Spec alias for Live Tracking (`/live-tracking`). */
export const Route = createFileRoute("/tracking")({
  beforeLoad: () => {
    throw redirect({ to: "/live-tracking" });
  },
});
