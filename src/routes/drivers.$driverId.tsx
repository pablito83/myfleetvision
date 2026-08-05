import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  Phone,
  FileText,
  Download,
  Gauge,
  ShieldCheck,
  TriangleAlert,
  Route as RouteIcon,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Plate, SeverityPill } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { alerts, trips, vehicleById, vehicleLabel } from "@/lib/mock-data";
import { fleetReadService } from "@/lib/services/fleet-service";

export const Route = createFileRoute("/drivers/$driverId")({
  loader: ({ params }) => {
    const driver = fleetReadService.getDriver(params.driverId);
    if (!driver) throw notFound();
    return { driver };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Driver unavailable — JapakGIS Fleet" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const title = `${loaderData.driver.name} — JapakGIS Fleet`;
    const description = `Driver profile: safety score, assigned vehicle, trip history, alerts and documents.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: DriverDetail,
});

const weeks = ["W24", "W25", "W26", "W27", "W28"];

function DriverDetail() {
  const { driver } = Route.useLoaderData();
  const vehicle = vehicleById(driver.vehicleId);
  const dTrips = trips.filter((t) => t.driverId === driver.id);
  const dAlerts = alerts.filter((a) => a.driverId === driver.id);

  const perf = weeks.map((w, i) => ({
    week: w,
    score: Math.max(60, Math.min(100, driver.safetyScore - 6 + i * 2 + (i % 2 ? 1 : -1))),
    distance: Math.round(driver.distanceMonth / 4 + i * 40),
  }));

  return (
    <div className="space-y-5 p-4 md:p-6">
      <Button variant="ghost" size="sm" className="-ml-2 gap-2 text-muted-foreground" asChild>
        <Link to="/drivers">
          <ArrowLeft className="size-4" /> All drivers
        </Link>
      </Button>

      <PageHeader
        title={driver.name}
        description={`${driver.duty} · Licence ${driver.licenceNo} · With the fleet since ${driver.since}`}
        actions={
          <>
            <Button variant="outline" onClick={() => toast(`Calling ${driver.phone}`)}>
              <Phone className="size-4" /> {driver.phone}
            </Button>
            <Button onClick={() => toast.success("Driver scorecard exported")}>
              <Download className="size-4" /> Scorecard
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          label="Safety score"
          value={driver.safetyScore}
          icon={ShieldCheck}
          tone={
            driver.safetyScore >= 90 ? "success" : driver.safetyScore >= 80 ? "warning" : "critical"
          }
        />
        <StatCard
          label="Distance this month"
          value={driver.distanceMonth.toLocaleString()}
          unit="km"
          icon={Gauge}
        />
        <StatCard
          label="Incidents"
          value={driver.incidents}
          icon={TriangleAlert}
          tone={driver.incidents > 2 ? "critical" : "neutral"}
        />
        <StatCard label="Trips logged" value={dTrips.length} icon={RouteIcon} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Performance trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={perf} margin={{ left: -20, right: 6, top: 6 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="week"
                  stroke="var(--color-muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="var(--color-muted-foreground)"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  width={44}
                  domain={[50, 100]}
                />
                <RTooltip
                  contentStyle={{
                    background: "var(--color-popover)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="score"
                  name="Safety score"
                  fill="var(--color-chart-1)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={34}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Behaviour breakdown (30 days)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { label: "Speeding events", value: driver.rating.speeding, max: 20 },
              { label: "Harsh braking", value: driver.rating.harshBraking, max: 20 },
              { label: "Excessive idling", value: driver.rating.idling, max: 20 },
              { label: "Night driving hours", value: driver.rating.nightDriving, max: 20 },
            ].map((r) => (
              <div key={r.label}>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{r.label}</span>
                  <span className="tabular-nums">{r.value}</span>
                </div>
                <Progress value={(r.value / r.max) * 100} className="mt-1.5 h-1.5" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-0 lg:col-span-2">
          <CardHeader className="border-b border-border px-4 py-3">
            <CardTitle className="text-sm">Trip history</CardTitle>
          </CardHeader>
          {dTrips.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              No trips recorded for this driver.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b border-border">
                  {["Vehicle", "Route", "Start", "Distance", "Status"].map((h) => (
                    <th key={h} className="px-4 py-2 text-left font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {dTrips.map((t) => (
                  <tr key={t.id} className="hover:bg-accent/50">
                    <td className="px-4 py-2.5">
                      <Plate>{vehicleLabel(t.vehicleId)}</Plate>
                    </td>
                    <td className="max-w-64 truncate px-4 py-2.5">
                      {t.origin} → {t.destination}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">{t.start}</td>
                    <td className="px-4 py-2.5 tabular-nums">{t.distance} km</td>
                    <td className="px-4 py-2.5">{t.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Assigned vehicle</CardTitle>
            </CardHeader>
            <CardContent>
              {vehicle ? (
                <div className="space-y-2">
                  <Plate>{vehicle.registration}</Plate>
                  <p className="text-sm font-medium">{vehicle.name}</p>
                  <p className="text-xs text-muted-foreground">{vehicle.location}</p>
                  <Button variant="outline" className="w-full" asChild>
                    <Link to="/vehicles/$vehicleId" params={{ vehicleId: vehicle.id }}>
                      Open vehicle
                    </Link>
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No vehicle assigned.</p>
              )}
            </CardContent>
          </Card>

          <Card className="p-0">
            <CardHeader className="border-b border-border px-4 py-3">
              <CardTitle className="text-sm">Recent alerts</CardTitle>
            </CardHeader>
            {dAlerts.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                No alerts for this driver.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {dAlerts.map((a) => (
                  <li key={a.id} className="px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium">{a.type}</p>
                      <SeverityPill severity={a.severity} />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{a.detail}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Documents</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { name: "Driving licence", meta: `Expires ${driver.licenceExpiry}` },
                { name: "Certificate of good conduct", meta: "Valid" },
                { name: "Defensive driving certificate", meta: "Renewed 2026" },
              ].map((doc) => (
                <div
                  key={doc.name}
                  className="flex items-center gap-3 rounded-lg border border-border p-2.5"
                >
                  <FileText className="size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{doc.name}</p>
                    <p className="text-xs text-muted-foreground">{doc.meta}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
