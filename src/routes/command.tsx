import { createFileRoute, redirect } from "@tanstack/react-router";

/** Spec alias for the Fleet Command overview (`/`). */
export const Route = createFileRoute("/command")({
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
});
