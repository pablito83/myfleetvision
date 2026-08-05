import { cn } from "@/lib/utils";
import { Navigation, ArrowUpRight, WifiOff, Gauge } from "lucide-react";
import { relativeTime, type Vehicle, driverName } from "@/lib/mock-data";

const tone = {
  moving: { text: "text-success", bg: "bg-success", soft: "bg-success-soft" },
  parked: { text: "text-route", bg: "bg-route", soft: "bg-route-soft" },
  idling: { text: "text-info", bg: "bg-info", soft: "bg-info-soft" },
  offline: { text: "text-muted-foreground", bg: "bg-neutral-state", soft: "bg-neutral-state-soft" },
} as const;

const compass = (h: number) => {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(h / 45) % 8];
};

export function FleetFeedRow({
  v,
  selected,
  onSelect,
}: {
  v: Vehicle;
  selected: boolean;
  onSelect: () => void;
}) {
  const t = tone[v.status];
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "relative grid w-full grid-cols-[3px_auto_minmax(0,1fr)_auto] items-center gap-3 px-3 py-2.5 text-left transition-colors",
        selected ? "bg-accent/70" : "hover:bg-accent/40",
      )}
    >
      <span
        className={cn("h-full min-h-9 w-[3px] rounded-full", selected ? t.bg : "bg-transparent")}
      />

      <span className="relative grid size-8 shrink-0 place-items-center">
        {v.status === "moving" ? (
          <span style={{ transform: `rotate(${v.heading}deg)` }}>
            <Navigation className={cn("size-4", t.text)} fill="currentColor" strokeWidth={0} />
          </span>
        ) : v.status === "offline" ? (
          <WifiOff className={cn("size-4", t.text)} />
        ) : (
          <Gauge className={cn("size-4", t.text)} />
        )}
        {v.status === "moving" ? (
          <span className={cn("pulse-ring absolute inset-1.5 rounded-full", t.text)} />
        ) : null}
      </span>

      <span className="min-w-0">
        <span className="flex items-center gap-2">
          <span className="plate truncate text-[12.5px] text-foreground">{v.registration}</span>
          <span className="truncate text-[11px] text-muted-foreground">{v.name}</span>
        </span>
        <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <span className="truncate">
            {v.driverName || driverName(v.driverId)}
          </span>
          <span className="text-border">·</span>
          <span className="truncate">{v.location}</span>
        </span>
      </span>

      <span className="shrink-0 text-right">
        <span className={cn("figure-num block text-sm font-semibold", t.text)}>
          {v.status === "offline" ? "—" : `${v.speed}`}
          {v.status !== "offline" ? (
            <span className="ml-0.5 text-[10px] font-medium text-muted-foreground">km/h</span>
          ) : null}
        </span>
        <span className="tnum mt-0.5 flex items-center justify-end gap-1 text-[10px] text-muted-foreground">
          {v.status === "moving" ? (
            <>
              <ArrowUpRight
                className="size-3"
                style={{ transform: `rotate(${v.heading - 45}deg)` }}
              />
              {compass(v.heading)}
              <span className="text-border">·</span>
            </>
          ) : null}
          {relativeTime(v.lastUpdateSec)}
        </span>
      </span>
    </button>
  );
}
