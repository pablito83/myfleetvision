import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  FileText,
  Fuel,
  Gauge,
  MapPin,
  Truck,
  Wrench,
  Download,
  Phone,
} from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { FleetMap } from "@/components/fleet-map";
import { Plate, SeverityPill, StatusPill } from "@/components/status-pill";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  alerts,
  driverById,
  driverName,
  fuelEntries,
  kes,
  maintenance,
  relativeTime,
  trips,
} from "@/lib/mock-data";
import { fleetReadService } from "@/lib/services/fleet-service";

export const Route = createFileRoute("/vehicles/$vehicleId")({
  loader: ({ params }) => {
    const vehicle = fleetReadService.getVehicle(params.vehicleId);
    if (!vehicle) throw notFound();
    return { vehicle };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Vehicle unavailable — JapakGIS Fleet" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const title = `${loaderData.vehicle.registration} — JapakGIS Fleet`;
    const description = `${loaderData.vehicle.name} profile: live location, trips, fuel, maintenance and documents.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: VehicleDetail,
});

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-2.5 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="truncate text-sm font-medium">{value}</span>
    </div>
  );
}

function VehicleDetail() {
  const { vehicle } = Route.useLoaderData();
  const driver = driverById(vehicle.driverId);
  const vTrips = trips.filter((t) => t.vehicleId === vehicle.id);
  const vFuel = fuelEntries.filter((f) => f.vehicleId === vehicle.id);
  const vMaint = maintenance.filter((m) => m.vehicleId === vehicle.id);
  const vAlerts = alerts.filter((a) => a.vehicleId === vehicle.id);

  return (
    <div className="space-y-5 p-4 md:p-6">
      <Button variant="ghost" size="sm" className="-ml-2 gap-2 text-muted-foreground" asChild>
        <Link to="/vehicles">
          <ArrowLeft className="size-4" /> All vehicles
        </Link>
      </Button>

      <PageHeader
        title={vehicle.registration}
        description={`${vehicle.name} · ${vehicle.make} ${vehicle.model} (${vehicle.year})`}
        actions={
          <>
            <StatusPill status={vehicle.status} animated />
            <Button variant="outline" onClick={() => toast.success("Vehicle report exported")}>
              <Download className="size-4" /> Export
            </Button>
            <Button asChild>
              <Link to="/live-tracking">Track live</Link>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          label="Odometer"
          value={vehicle.odometer.toLocaleString()}
          unit="km"
          icon={Gauge}
        />
        <StatCard
          label="Fuel level"
          value={vehicle.fuelLevel}
          unit="%"
          icon={Fuel}
          tone={vehicle.fuelLevel < 20 ? "critical" : "info"}
          delta={`${Math.round((vehicle.fuelLevel / 100) * vehicle.tankSize)} L of ${vehicle.tankSize} L`}
        />
        <StatCard
          label="Distance today"
          value={vehicle.todayDistance}
          unit="km"
          icon={Truck}
          tone="success"
        />
        <StatCard
          label="Next service"
          value={vehicle.nextServiceKm < 0 ? "Overdue" : vehicle.nextServiceKm.toLocaleString()}
          unit={vehicle.nextServiceKm < 0 ? undefined : "km"}
          icon={Wrench}
          tone={vehicle.nextServiceKm < 0 ? "critical" : "warning"}
          delta={vehicle.nextServiceDate}
        />
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="flex-wrap">
          {[
            "overview",
            "location",
            "trips",
            "drivers",
            "fuel",
            "maintenance",
            "documents",
            "alerts",
          ].map((t) => (
            <TabsTrigger key={t} value={t} className="capitalize">
              {t === "location" ? "Live location" : t}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Vehicle details</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Row label="Registration" value={<Plate>{vehicle.registration}</Plate>} />
              <Row label="Category" value={vehicle.category} />
              <Row label="Make & model" value={`${vehicle.make} ${vehicle.model}`} />
              <Row label="Year" value={vehicle.year} />
              <Row label="Operational status" value={vehicle.operational} />
              <Row label="Assigned driver" value={driverName(vehicle.driverId)} />
              <Row
                label="Tracker signal"
                value={<span className="capitalize">{vehicle.gpsSignal}</span>}
              />
              <Row label="Last update" value={relativeTime(vehicle.lastUpdateSec)} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Compliance & readiness</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <Row label="Insurance expiry" value={vehicle.insuranceExpiry} />
              <Row label="Inspection expiry" value={vehicle.inspectionExpiry} />
              <Row label="Next service date" value={vehicle.nextServiceDate} />
              <div className="pt-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Fuel level</span>
                  <span className="tabular-nums">{vehicle.fuelLevel}%</span>
                </div>
                <Progress value={vehicle.fuelLevel} className="mt-2 h-2" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="location" className="mt-4 space-y-4">
          <FleetMap vehicles={[vehicle]} selectedId={vehicle.id} className="h-[420px]" />
          <Card>
            <CardContent className="grid gap-4 pt-6 sm:grid-cols-3">
              <div>
                <p className="text-xs text-muted-foreground uppercase">Location</p>
                <p className="mt-1 flex items-start gap-1.5 text-sm">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />{" "}
                  {vehicle.location}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Coordinates</p>
                <p className="mt-1 text-sm tabular-nums">
                  {vehicle.lat.toFixed(4)}, {vehicle.lng.toFixed(4)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Speed / ignition</p>
                <p className="mt-1 text-sm">
                  {vehicle.speed} km/h · {vehicle.ignition ? "Ignition on" : "Ignition off"}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trips" className="mt-4">
          <Card className="overflow-hidden p-0">
            {vTrips.length === 0 ? (
              <EmptyState text="No trips recorded for this vehicle yet." />
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-secondary/60 text-xs text-muted-foreground">
                  <tr>
                    {[
                      "Route",
                      "Driver",
                      "Start",
                      "Distance",
                      "Duration",
                      "Max speed",
                      "Status",
                    ].map((h) => (
                      <th key={h} className="px-4 py-2.5 text-left font-medium whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {vTrips.map((t) => (
                    <tr key={t.id} className="hover:bg-accent/50">
                      <td className="px-4 py-3">
                        <Link
                          to="/trips/$tripId"
                          params={{ tripId: t.id }}
                          className="font-medium text-primary hover:underline"
                        >
                          {t.origin} → {t.destination}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{driverName(t.driverId)}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{t.start}</td>
                      <td className="px-4 py-3 tabular-nums">{t.distance} km</td>
                      <td className="px-4 py-3 tabular-nums">{t.duration}</td>
                      <td className="px-4 py-3 tabular-nums">{t.maxSpeed} km/h</td>
                      <td className="px-4 py-3">{t.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="drivers" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              {driver ? (
                <div className="flex flex-wrap items-center gap-4">
                  <span className="grid size-14 place-items-center rounded-full bg-secondary text-lg font-semibold">
                    {driver.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-semibold">{driver.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {driver.duty} · Safety score {driver.safetyScore} ·{" "}
                      {driver.distanceMonth.toLocaleString()} km this month
                    </p>
                  </div>
                  <Button variant="outline" onClick={() => toast(`Calling ${driver.phone}`)}>
                    <Phone className="size-4" /> Call
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/drivers/$driverId" params={{ driverId: driver.id }}>
                      Driver profile
                    </Link>
                  </Button>
                </div>
              ) : (
                <EmptyState text="No driver is currently assigned to this vehicle." />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="fuel" className="mt-4">
          <Card className="overflow-hidden p-0">
            {vFuel.length === 0 ? (
              <EmptyState text="No fuel entries captured for this vehicle." />
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-secondary/60 text-xs text-muted-foreground">
                  <tr>
                    {["Date", "Station", "Litres", "Cost", "Odometer", "Efficiency"].map((h) => (
                      <th key={h} className="px-4 py-2.5 text-left font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {vFuel.map((f) => (
                    <tr key={f.id} className="hover:bg-accent/50">
                      <td className="px-4 py-3">{f.date}</td>
                      <td className="px-4 py-3">{f.station}</td>
                      <td className="px-4 py-3 tabular-nums">{f.litres} L</td>
                      <td className="px-4 py-3 tabular-nums">{kes(f.costKes)}</td>
                      <td className="px-4 py-3 tabular-nums">{f.odometer.toLocaleString()}</td>
                      <td className="px-4 py-3 tabular-nums">{f.efficiency} km/l</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="maintenance" className="mt-4">
          <Card className="overflow-hidden p-0">
            {vMaint.length === 0 ? (
              <EmptyState text="No maintenance history for this vehicle." />
            ) : (
              <ul className="divide-y divide-border">
                {vMaint.map((m) => (
                  <li
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{m.type}</p>
                      <p className="text-xs text-muted-foreground">
                        {m.provider} · Due {m.dueDate} · {m.downtimeDays} day(s) downtime
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium tabular-nums">{kes(m.costKes)}</p>
                      <p
                        className={`text-xs ${m.status === "Overdue" ? "text-critical" : m.status === "Completed" ? "text-success" : "text-warning"}`}
                      >
                        {m.status}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="mt-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { name: "Logbook", expiry: "—" },
              { name: "Insurance certificate", expiry: vehicle.insuranceExpiry },
              { name: "NTSA inspection", expiry: vehicle.inspectionExpiry },
              { name: "Tracker installation note", expiry: "—" },
            ].map((doc) => (
              <Card key={doc.name} className="flex-row items-center gap-3 p-4">
                <span className="grid size-10 place-items-center rounded-lg bg-secondary">
                  <FileText className="size-4 text-muted-foreground" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{doc.name}</p>
                  <p className="text-xs text-muted-foreground">Expires {doc.expiry}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Download ${doc.name}`}
                  onClick={() => toast("Demo document — not available")}
                >
                  <Download className="size-4" />
                </Button>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="alerts" className="mt-4">
          <Card className="overflow-hidden p-0">
            {vAlerts.length === 0 ? (
              <EmptyState text="No alerts raised for this vehicle in the last 7 days." />
            ) : (
              <ul className="divide-y divide-border">
                {vAlerts.map((a) => (
                  <li
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{a.type}</p>
                      <p className="truncate text-xs text-muted-foreground">{a.detail}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {a.time} · {a.location}
                      </p>
                    </div>
                    <SeverityPill severity={a.severity} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="grid place-items-center gap-2 px-6 py-14 text-center">
      <Truck className="size-7 text-muted-foreground" />
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}
