import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { LayoutGrid, List, Plus, Search, Truck, Fuel, MapPin, Wrench } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { AddVehicleDialog } from "@/components/flows";
import { Plate, StatusPill } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useFleet } from "@/lib/fleet-store";
import { driverName } from "@/lib/mock-data";

export const Route = createFileRoute("/vehicles/")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => {
    const q = typeof search.q === "string" ? search.q : undefined;
    return q ? { q } : {};
  },
  head: () => ({
    meta: [
      { title: "Vehicles — JapakGIS Fleet" },
      {
        name: "description",
        content:
          "Full fleet inventory with tracking status, odometer, fuel level, assigned driver and next service.",
      },
      { property: "og:title", content: "Vehicles — JapakGIS Fleet" },
      {
        property: "og:description",
        content: "Every unit in your fleet, with its status and service position.",
      },
    ],
  }),
  component: VehiclesPage,
});

function VehiclesPage() {
  const { vehicles } = useFleet();
  const { q } = Route.useSearch();
  const [query, setQuery] = useState(q ?? "");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("registration");
  const [view, setView] = useState<"table" | "cards">("table");

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return vehicles
      .filter((v) => {
        const matchQ =
          !term ||
          v.registration.toLowerCase().includes(term) ||
          v.name.toLowerCase().includes(term) ||
          driverName(v.driverId).toLowerCase().includes(term);
        return (
          matchQ &&
          (status === "all" || v.status === status) &&
          (category === "all" || v.category === category)
        );
      })
      .sort((a, b) => {
        if (sort === "odometer") return b.odometer - a.odometer;
        if (sort === "fuel") return a.fuelLevel - b.fuelLevel;
        if (sort === "service") return a.nextServiceKm - b.nextServiceKm;
        return a.registration.localeCompare(b.registration);
      });
  }, [query, status, category, sort]);

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title="Vehicles"
        description={`${vehicles.length} units registered on this organisation`}
        actions={<AddVehicleDialog />}
      />

      <Card className="p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search registration, model or driver"
              aria-label="Search vehicles"
              className="pl-9"
            />
          </div>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-36" aria-label="Filter by status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="moving">Moving</SelectItem>
              <SelectItem value="parked">Parked</SelectItem>
              <SelectItem value="idling">Idling</SelectItem>
              <SelectItem value="offline">Offline</SelectItem>
            </SelectContent>
          </Select>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger className="w-36" aria-label="Filter by category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {["Truck", "Pickup", "Van", "Bus", "Saloon", "Tanker", "Plant"].map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-44" aria-label="Sort vehicles">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="registration">Sort: Registration</SelectItem>
              <SelectItem value="odometer">Sort: Odometer</SelectItem>
              <SelectItem value="fuel">Sort: Lowest fuel</SelectItem>
              <SelectItem value="service">Sort: Service due</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex overflow-hidden rounded-md border border-border">
            <Button
              variant={view === "table" ? "secondary" : "ghost"}
              size="icon"
              className="rounded-none"
              aria-label="Table view"
              onClick={() => setView("table")}
            >
              <List className="size-4" />
            </Button>
            <Button
              variant={view === "cards" ? "secondary" : "ghost"}
              size="icon"
              className="rounded-none border-l border-border"
              aria-label="Card view"
              onClick={() => setView("cards")}
            >
              <LayoutGrid className="size-4" />
            </Button>
          </div>
        </div>
      </Card>

      {rows.length === 0 ? (
        <Card className="grid place-items-center gap-3 py-16 text-center">
          <Truck className="size-8 text-muted-foreground" />
          <div>
            <p className="font-medium">No vehicles match these filters</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Adjust the search or clear the filters to see the fleet.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setStatus("all");
              setCategory("all");
            }}
          >
            Clear filters
          </Button>
        </Card>
      ) : view === "table" ? (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60 text-xs text-muted-foreground">
                <tr>
                  {[
                    "Vehicle",
                    "Category",
                    "Driver",
                    "Status",
                    "Odometer",
                    "Fuel",
                    "Location",
                    "Next service",
                    "State",
                  ].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left font-medium whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((v) => (
                  <tr key={v.id} className="hover:bg-accent/50">
                    <td className="px-4 py-3">
                      <Link
                        to="/vehicles/$vehicleId"
                        params={{ vehicleId: v.id }}
                        className="flex items-center gap-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary">
                          <Truck className="size-4 text-muted-foreground" />
                        </span>
                        <span className="min-w-0">
                          <Plate>{v.registration}</Plate>
                          <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                            {v.make} {v.model}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {v.category}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{driverName(v.driverId)}</td>
                    <td className="px-4 py-3">
                      <StatusPill status={v.status} />
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {v.odometer.toLocaleString()} km
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex w-24 items-center gap-2">
                        <Progress
                          value={v.fuelLevel}
                          className={cn("h-1.5", v.fuelLevel < 20 && "[&>div]:bg-critical")}
                        />
                        <span className="text-xs tabular-nums">{v.fuelLevel}%</span>
                      </div>
                    </td>
                    <td className="max-w-56 truncate px-4 py-3 text-muted-foreground">
                      {v.location}
                    </td>
                    <td
                      className={cn(
                        "px-4 py-3 whitespace-nowrap tabular-nums",
                        v.nextServiceKm < 0
                          ? "text-critical"
                          : v.nextServiceKm < 500
                            ? "text-warning"
                            : "",
                      )}
                    >
                      {v.nextServiceKm < 0
                        ? `${Math.abs(v.nextServiceKm)} km overdue`
                        : `${v.nextServiceKm} km`}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {v.operational}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((v) => (
            <Card
              key={v.id}
              className="gap-0 overflow-hidden p-0 transition-shadow hover:shadow-md"
            >
              <div className="relative flex h-28 items-center justify-center bg-secondary/70">
                <Truck className="size-12 text-muted-foreground/60" strokeWidth={1.2} />
                <div className="absolute top-3 right-3">
                  <StatusPill status={v.status} />
                </div>
              </div>
              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <Plate>{v.registration}</Plate>
                  <span className="text-xs text-muted-foreground">{v.category}</span>
                </div>
                <div>
                  <p className="truncate text-sm font-medium">{v.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {v.make} {v.model} · {v.year}
                  </p>
                </div>
                <dl className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <dt className="text-muted-foreground">Driver</dt>
                    <dd className="truncate">{driverName(v.driverId)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Odometer</dt>
                    <dd className="tabular-nums">{v.odometer.toLocaleString()} km</dd>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <Fuel className="mt-0.5 size-3.5 text-muted-foreground" />
                    <div>
                      <dt className="text-muted-foreground">Fuel</dt>
                      <dd className="tabular-nums">{v.fuelLevel}%</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <Wrench className="mt-0.5 size-3.5 text-muted-foreground" />
                    <div>
                      <dt className="text-muted-foreground">Next service</dt>
                      <dd className={cn("tabular-nums", v.nextServiceKm < 0 && "text-critical")}>
                        {v.nextServiceKm < 0 ? "Overdue" : `${v.nextServiceKm} km`}
                      </dd>
                    </div>
                  </div>
                </dl>
                <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                  <MapPin className="size-3.5 shrink-0" /> {v.location}
                </p>
                <Button variant="outline" className="w-full" asChild>
                  <Link to="/vehicles/$vehicleId" params={{ vehicleId: v.id }}>
                    Open vehicle profile
                  </Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
