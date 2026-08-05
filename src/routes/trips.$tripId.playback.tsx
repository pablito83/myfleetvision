import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * Spec alias for route playback.
 * Playback is implemented on the trip detail route itself.
 */
export const Route = createFileRoute("/trips/$tripId/playback")({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: "/trips/$tripId",
      params: { tripId: params.tripId },
    });
  },
});
