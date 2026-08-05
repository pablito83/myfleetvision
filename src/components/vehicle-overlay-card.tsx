import { Link } from "@tanstack/react-router";
import { Fuel, KeyRound, Radio, Timer, Route as RouteIcon, X, ArrowUpRight } from "lucide-react";
import { StatusPill } from "@/components/status-pill";
import { driverName, relativeTime, type Vehicle } from "@/lib/mock-data";

export function VehicleOverlayCard({ v, onClose }: { v: Vehicle; onClose?: () => void }) {
  const facts = [
    { icon: Timer, label: "Trip duration", value: v.tripDuration },
    { icon: RouteIcon, label: "Distance today", value: `${v.todayDistance} km` },
    { icon: KeyRound, label: "Ignition", value: v.ignition ? "On" : "Off", ok: v.ignition },
    {
      icon: Radio,
      label: "GPS",
      value: v.status === "offline" ? "No signal" : "Connected",
      ok: v.status !== "offline",
    },
    { icon: Fuel, label: "Fuel", value: `${v.fuelLevel}%` },
  ];

  return (
    <div className="rise-in absolute bottom-16 left-3 z-40 w-[19.5rem] max-w-[calc(100%-1.5rem)] overflow-hidden rounded-lg border border-border bg-card/97 shadow-raised backdrop-blur">
      <div className="flex items-start gap-2 border-b border-border px-3.5 py-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="plate text-sm text-foreground">{v.registration}</span>
            <StatusPill status={v.status} animated />
          </div>
          <p className="mt-1 truncate text-xs text-muted-foreground">
            {v.name} · {v.driverName || driverName(v.driverId)}
          </p>
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close vehicle card"
            className="rounded-sm p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        ) : null}
      </div>

      <div className="flex items-end justify-between gap-3 border-b border-border px-3.5 py-3">
        <div className="min-w-0">
          <p className="label-xs uppercase">Current location</p>
          <p className="mt-0.5 truncate text-[12.5px] font-medium text-foreground">{v.location}</p>
          <p className="plate mt-0.5 text-[10px] text-muted-foreground">
            {v.lat.toFixed(4)}, {v.lng.toFixed(4)}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="figure-num text-3xl leading-none font-semibold text-success">{v.speed}</p>
          <p className="label-xs">km/h</p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-3 gap-y-2 px-3.5 py-3">
        {facts.map((f) => (
          <div key={f.label} className="flex items-center gap-2">
            <f.icon className="size-3.5 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <dt className="text-[10px] tracking-wide text-muted-foreground uppercase">
                {f.label}
              </dt>
              <dd
                className={`tnum truncate text-[12px] font-medium ${
                  f.ok === false ? "text-critical" : "text-foreground"
                }`}
              >
                {f.value}
              </dd>
            </div>
          </div>
        ))}
      </dl>

      <div className="flex items-center justify-between border-t border-border px-3.5 py-2">
        <span className="tnum text-[10.5px] text-muted-foreground">
          Last update {relativeTime(v.lastUpdateSec)}
        </span>
        <Link
          to="/vehicles/$vehicleId"
          params={{ vehicleId: v.id }}
          className="inline-flex items-center gap-1 text-[11.5px] font-medium text-primary hover:underline"
        >
          Open profile <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}
