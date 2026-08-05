import { cn } from "@/lib/utils";
import type { VehicleStatus } from "@/lib/mock-data";

const map: Record<VehicleStatus, string> = {
  moving: "bg-success-soft text-success border-success/25",
  parked: "bg-route-soft text-route border-route/25",
  idling: "bg-info-soft text-info border-info/25",
  offline: "bg-neutral-state-soft text-muted-foreground border-border",
};

const dot: Record<VehicleStatus, string> = {
  moving: "bg-success",
  parked: "bg-route",
  idling: "bg-info",
  offline: "bg-neutral-state",
};

const labels: Record<VehicleStatus, string> = {
  moving: "Moving",
  parked: "Parked",
  idling: "Idling",
  offline: "Offline",
};

export function StatusPill({
  status,
  className,
  animated,
}: {
  status: VehicleStatus;
  className?: string;
  animated?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[11px] font-medium tracking-wide",
        map[status],
        className,
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          dot[status],
          animated && status === "moving" && "animate-pulse",
        )}
      />
      {labels[status]}
    </span>
  );
}

export function SeverityPill({ severity }: { severity: "critical" | "warning" | "info" }) {
  const styles = {
    critical: "bg-critical-soft text-critical border-critical/25",
    warning: "bg-route-soft text-route border-route/25",
    info: "bg-info-soft text-info border-info/25",
  }[severity];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border px-2 py-0.5 text-[11px] font-medium tracking-wide capitalize",
        styles,
      )}
    >
      {severity}
    </span>
  );
}

export function Plate({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "plate inline-flex items-center rounded-sm border border-border bg-secondary px-1.5 py-0.5 text-[11px] text-secondary-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}
