import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Search,
  ChevronRight,
  Compass,
  Gauge,
  Power,
  Satellite,
  Clock,
  Phone,
  History,
  PlayCircle,
  Locate,
  Info,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { FleetMap } from "@/components/fleet-map";
import { FleetFeedRow } from "@/components/fleet-feed";
import { VehicleOverlayCard } from "@/components/vehicle-overlay-card";
import { Plate, StatusPill } from "@/components/status-pill";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import {
  driverById,
  driverName,
  relativeTime,
  type Vehicle,
  type VehicleStatus,
} from "@/lib/mock-data";

import { fetchLiveVehicles } from "@/lib/fleet-live-api";

export const Route = createFileRoute("/live-tracking")({
  head: () => ({
    meta: [
      { title: "Live Tracking — JapakGIS Fleet" },
      {
        name: "description",
        content:
          "Follow every vehicle in real time: speed, direction, ignition, GPS signal, route trail and driver details.",
      },
      { property: "og:title", content: "Live Tracking — JapakGIS Fleet" },
      {
        property: "og:description",
        content: "Real-time vehicle positions across Nairobi and beyond.",
      },
    ],
  }),
  component: LiveTracking,
});

const filters: Array<{ key: VehicleStatus | "all"; label: string }> = [
  { key: "all", label: "All" },
  { key: "moving", label: "Moving" },
  { key: "parked", label: "Parked" },
  { key: "idling", label: "Idling" },
  { key: "offline", label: "Offline" },
];

const compass = (deg: number) => {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
};

function LiveTracking() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<VehicleStatus | "all">("all");
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const i = setInterval(() => setTick((t) => t + 1), 5000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadVehicles = async () => {
      try {
        const liveVehicles = await fetchLiveVehicles();

        if (!mounted) {
          return;
        }

        setVehicles(liveVehicles);

        setSelectedId((currentId) => {
          if (
            currentId &&
            liveVehicles.some(
              (vehicle) => vehicle.id === currentId
            )
          ) {
            return currentId;
          }

          return liveVehicles[0]?.id ?? null;
        });
      } catch (error) {
        console.error(
          "Failed to load live vehicles",
          error
        );

        if (mounted) {
          toast.error(
            "Unable to load live fleet data"
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void loadVehicles();

    const interval = window.setInterval(
      () => void loadVehicles(),
      30_000
    );

    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, []);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vehicles.filter((v) => {
      const matchQ =
        !q ||
        v.registration.toLowerCase().includes(q) ||
        v.name.toLowerCase().includes(q) ||
        (v.driverName || driverName(v.driverId))
          .toLowerCase()
          .includes(q);
      const matchF = filter === "all" || v.status === filter;
      return matchQ && matchF;
    });
  }, [vehicles, query, filter]);

  const selected = vehicles.find((v) => v.id === selectedId) ?? null;
  const driver = driverById(
    selected?.driverId ?? null,
  );

  const selectedDriverName =
    selected?.driverName ||
    driver?.name ||
    "No driver assigned";

  const selectedDriverPhone =
    selected?.driverPhone ||
    driver?.phone ||
    "";
  const liveSeconds = (base: number) => base + tick * 5;

  return (
    <div className="flex h-[calc(100vh-4rem)] min-h-0 flex-col lg:flex-row">
      {/* Vehicle list panel */}
      <div className="flex w-full shrink-0 flex-col border-b border-border bg-card lg:h-full lg:w-84 lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between gap-2 border-b border-border px-3.5 py-3">
          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-semibold text-foreground">Live tracking</h1>
            <p className="plate truncate text-[10px] text-muted-foreground">
              NAIROBI METRO · {list.length} UNITS IN VIEW
            </p>
          </div>
          <span className="plate flex shrink-0 items-center gap-1.5 rounded-sm bg-success-soft px-1.5 py-0.5 text-[10px] text-success">
            <span className="size-1.5 animate-pulse rounded-full bg-success" />
            {loading ? "SYNCING" : "LIVE"}
          </span>
        </div>
        <div className="space-y-2.5 border-b border-border p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Registration, driver or vehicle"
              aria-label="Search vehicles"
              className="h-9 pl-9 text-[12.5px]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                aria-pressed={filter === f.key}
                className={cn(
                  "rounded-sm border px-2.5 py-1 text-[11.5px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  filter === f.key
                    ? "border-primary/40 bg-primary/12 text-primary"
                    : "border-border text-muted-foreground hover:bg-accent",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <ScrollArea className="max-h-72 flex-1 lg:max-h-none">
          {list.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium">
                {loading
                  ? "Loading live vehicles…"
                  : vehicles.length === 0
                    ? "No live vehicles available"
                    : "No vehicles match"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {loading
                  ? "Connecting to the Fleet2 tracking service."
                  : vehicles.length === 0
                    ? "No vehicle positions were returned by the tracking service."
                    : "Try a different registration, driver name or status filter."}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
              >
                Clear filters
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {list.map((v) => (
                <li key={v.id}>
                  <FleetFeedRow
                    v={v}
                    selected={selectedId === v.id}
                    onSelect={() => {
                      setSelectedId(v.id);
                      setDetailsOpen(true);
                    }}
                  />
                </li>
              ))}
            </ul>
          )}
        </ScrollArea>
      </div>

      {/* Map */}
      <div className="relative min-h-96 flex-1 p-3">
        <FleetMap
          vehicles={list}
          selectedId={selectedId}
          onSelect={(id) => {
            setSelectedId(id);
            setDetailsOpen(true);
          }}
          className="h-full min-h-96"
          overlay={
            selected && !detailsOpen ? (
              <VehicleOverlayCard v={selected} onClose={() => setSelectedId(null)} />
            ) : null
          }
        />
      </div>

      {/* Details panel */}
      {selected && detailsOpen ? (
        <aside className="w-full shrink-0 overflow-y-auto border-t border-border bg-card lg:h-full lg:w-88 lg:border-t-0 lg:border-l">
          <div className="flex items-start justify-between gap-2 border-b border-border p-4">
            <div className="min-w-0">
              <Plate>{selected.registration}</Plate>
              <h2 className="mt-1.5 truncate text-base font-semibold">{selected.name}</h2>
              <p className="truncate text-xs text-muted-foreground">
                {selected.make} {selected.model} · {selected.year}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close details"
              onClick={() => setDetailsOpen(false)}
            >
              <X className="size-4" />
            </Button>
          </div>

          <div className="space-y-4 p-4">
            <StatusPill status={selected.status} animated />

            <div className="grid grid-cols-2 gap-2">
              {[
                { icon: Gauge, label: "Speed", value: `${selected.speed} km/h` },
                {
                  icon: Compass,
                  label: "Heading",
                  value: `${compass(selected.heading)} ${selected.heading}°`,
                },
                { icon: Power, label: "Ignition", value: selected.ignition ? "On" : "Off" },
                { icon: Satellite, label: "GPS", value: selected.gpsSignal },
                {
                  icon: Clock,
                  label: "Last update",
                  value: relativeTime(liveSeconds(selected.lastUpdateSec)),
                },
                { icon: Locate, label: "Today", value: `${selected.todayDistance} km` },
              ].map((row) => (
                <div key={row.label} className="rounded-lg border border-border p-2.5">
                  <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground uppercase">
                    <row.icon className="size-3.5" /> {row.label}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-medium">{row.value}</p>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-border bg-secondary/50 p-3">
              <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
                Current location
              </p>
              <p className="mt-0.5 text-sm">{selected.location}</p>
              <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                {selected.lat.toFixed(4)}, {selected.lng.toFixed(4)} · {selected.area}
              </p>
            </div>

            <div>
              <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
                Current trip
              </p>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Duration</span>
                <span className="font-medium tabular-nums">{selected.tripDuration}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Distance today</span>
                <span className="font-medium tabular-nums">{selected.todayDistance} km</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Fuel level</span>
                <span className="font-medium tabular-nums">{selected.fuelLevel}%</span>
              </div>
            </div>

            <Separator />

            <div>
              <p className="text-[11px] tracking-wide text-muted-foreground uppercase">Driver</p>
              {selectedDriverName !== "No driver assigned" ? (
                <div className="mt-2 flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold">
                    {selectedDriverName
                      .split(" ")
                      .slice(0, 2)
                      .map((part) => part.charAt(0))
                      .join("")
                      .toUpperCase()}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {selectedDriverName}
                    </p>

                    <p className="truncate text-xs text-muted-foreground">
                      Safety {selected?.driverSafetyScore ?? "—"}
                    </p>

                    {selectedDriverPhone && (
                      <p className="truncate text-xs text-muted-foreground">
                        {selectedDriverPhone}
                      </p>
                    )}
                  </div>

                  {selectedDriverPhone && (
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Call driver"
                      onClick={() =>
                        toast(`Calling ${selectedDriverPhone}`)
                      }
                    >
                      <Phone className="size-4" />
                    </Button>
                  )}
                </div>
              ) : (
                <p className="mt-2 rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">
                  No driver assigned to this unit.
                </p>
              )}
            </div>

            <Separator />

            <div>
              <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
                Recent route trail
              </p>
              <ol className="mt-2 space-y-2 border-l border-border pl-4">
                {[
                  `${selected.area} — current position`,
                  "Passed Kasarani interchange",
                  "Departed Industrial Area Depot",
                ].map((step, i) => (
                  <li key={step} className="relative text-sm">
                    <span
                      className={cn(
                        "absolute top-1.5 -left-[21px] size-2 rounded-full",
                        i === 0 ? "bg-success" : "bg-border",
                      )}
                    />
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button variant="outline" className="justify-start gap-2" asChild>
                <Link to="/trips">
                  <History className="size-4" /> Trip history
                </Link>
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2"
                onClick={() => toast("Route playback starting for " + selected.registration)}
              >
                <PlayCircle className="size-4" /> Playback
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2"
                onClick={() => toast("3 vehicles found within 5 km")}
              >
                <Locate className="size-4" /> Nearby
              </Button>
              <Button variant="outline" className="justify-start gap-2" asChild>
                <Link to="/vehicles/$vehicleId" params={{ vehicleId: selected.id }}>
                  <Info className="size-4" /> Details
                </Link>
              </Button>
            </div>
          </div>
        </aside>
      ) : null}
    </div>
  );
}
