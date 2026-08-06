import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, PlayCircle, Search, Route as RouteIcon } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Plate } from "@/components/status-pill";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useFleet } from "@/lib/fleet-store";

export const Route = createFileRoute("/trips/")({
  head: () => ({
    meta: [
      { title: "Trips — JapakGIS Fleet" },
      {
        name: "description",
        content:
          "Trip history with origin, destination, distance, duration, speeds, stops and route playback.",
      },
      { property: "og:title", content: "Trips — JapakGIS Fleet" },
      {
        property: "og:description",
        content: "Every journey your fleet has made, with cost-relevant detail.",
      },
    ],
  }),
  component: TripsPage,
});

const statusTone: Record<string, string> = {
  Completed: "bg-success-soft text-success",
  "In progress": "bg-info-soft text-info",
  Cancelled: "bg-neutral-state-soft text-muted-foreground",
};

function TripsPage() {
  const { trips, vehicles, drivers } = useFleet();
  const vehicleLabel = (id: string) =>
    vehicles.find((vehicle) => vehicle.id === id)?.registration ?? id;
  const driverName = (id: string) =>
    drivers.find((driver) => driver.id === id)?.name ?? "Unassigned";
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trips.filter(
      (t) =>
        (!q ||
          vehicleLabel(t.vehicleId).toLowerCase().includes(q) ||
          driverName(t.driverId).toLowerCase().includes(q) ||
          `${t.origin} ${t.destination}`.toLowerCase().includes(q)) &&
        (status === "all" || t.status === status),
    );
  }, [query, status]);

  const totalDistance = Math.round(trips.reduce((s, t) => s + t.distance, 0));
  const avgSpeed = trips.length
    ? Math.round(trips.reduce((s, t) => s + t.avgSpeed, 0) / trips.length)
    : 0;
  const totalStops = trips.reduce((s, t) => s + t.stops, 0);

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title="Trips"
        description="Journey history across the whole fleet"
        actions={
          <Button variant="outline" onClick={() => toast.success("Trip export queued (CSV)")}>
            <Download className="size-4" /> Export
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Trips (48h)" value={trips.length} icon={RouteIcon} />
        <StatCard label="Distance" value={totalDistance.toLocaleString()} unit="km" />
        <StatCard label="Average speed" value={avgSpeed} unit="km/h" />
        <StatCard label="Stops recorded" value={totalStops} />
      </div>

      <Card className="p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search vehicle, driver or route"
              aria-label="Search trips"
              className="pl-9"
            />
          </div>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-40" aria-label="Filter trip status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="In progress">In progress</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
              <SelectItem value="Cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {rows.length === 0 ? (
        <Card className="grid place-items-center gap-3 py-16 text-center">
          <RouteIcon className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No trips match this search.</p>
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60 text-xs text-muted-foreground">
                <tr>
                  {[
                    "Vehicle",
                    "Driver",
                    "Origin → Destination",
                    "Start",
                    "End",
                    "Distance",
                    "Duration",
                    "Max / Avg",
                    "Stops",
                    "Status",
                    "",
                  ].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left font-medium whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((t) => (
                  <tr key={t.id} className="hover:bg-accent/50">
                    <td className="px-4 py-3">
                      <Plate>{vehicleLabel(t.vehicleId)}</Plate>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{driverName(t.driverId)}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2">
                        <span className="size-1.5 shrink-0 rounded-full bg-success" />
                        {t.origin}
                        <span className="text-muted-foreground">→</span>
                        <span className="size-1.5 shrink-0 rounded-full bg-critical" />
                        {t.destination}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{t.start}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{t.end}</td>
                    <td className="px-4 py-3 tabular-nums">{t.distance} km</td>
                    <td className="px-4 py-3 whitespace-nowrap tabular-nums">{t.duration}</td>
                    <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                      <span className={cn(t.maxSpeed > 100 && "text-critical")}>{t.maxSpeed}</span>{" "}
                      / {t.avgSpeed} km/h
                    </td>
                    <td className="px-4 py-3 tabular-nums">{t.stops}</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
                          statusTone[t.status],
                        )}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to="/trips/$tripId"
                        params={{ tripId: t.id }}
                        className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-primary hover:bg-accent"
                      >
                        <PlayCircle className="size-4" /> Playback
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
