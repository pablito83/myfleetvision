import { createFileRoute } from "@tanstack/react-router";
import { Fuel, TriangleAlert, Download } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Plate } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useFleet } from "@/lib/fleet-store";
import { AddFuelEntryDialog } from "@/components/flows";
import { driverName, fuelTrend, kes, vehicleLabel } from "@/lib/mock-data";

export const Route = createFileRoute("/fuel")({
  head: () => ({
    meta: [
      { title: "Fuel — JapakGIS Fleet" },
      {
        name: "description",
        content:
          "Fuel entries, consumption trends, cost per kilometre, anomalies and vehicle comparisons in KES.",
      },
      { property: "og:title", content: "Fuel — JapakGIS Fleet" },
      {
        property: "og:description",
        content: "Understand exactly what every litre is doing for your business.",
      },
    ],
  }),
  component: FuelPage,
});

const axis = {
  stroke: "var(--color-muted-foreground)",
  fontSize: 11,
  tickLine: false,
  axisLine: false,
};
const tipStyle = {
  background: "var(--color-popover)",
  border: "1px solid var(--color-border)",
  borderRadius: 8,
  fontSize: 12,
};

function FuelPage() {
  const { fuel: fuelEntries, vehicles } = useFleet();
  const totalLitres = fuelEntries.reduce((s, f) => s + f.litres, 0);
  const totalCost = fuelEntries.reduce((s, f) => s + f.costKes, 0);
  const anomalies = fuelEntries.filter((f) => f.anomaly);
  const costPerKm = 38.4;

  const comparison = vehicles
    .filter((v) => fuelEntries.some((f) => f.vehicleId === v.id))
    .map((v) => {
      const entries = fuelEntries.filter((f) => f.vehicleId === v.id);
      return {
        reg: v.registration,
        efficiency: +(entries.reduce((s, e) => s + e.efficiency, 0) / entries.length).toFixed(1),
      };
    })
    .sort((a, b) => b.efficiency - a.efficiency);

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title="Fuel"
        description="Consumption, cost and efficiency across the fleet"
        actions={
          <>
            <Button variant="outline" onClick={() => toast.success("Fuel report exported")}>
              <Download className="size-4" /> Export
            </Button>
            <AddFuelEntryDialog />
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          label="Litres (7 days)"
          value={totalLitres.toLocaleString()}
          unit="L"
          icon={Fuel}
          tone="info"
        />
        <StatCard label="Fuel spend" value={kes(totalCost)} />
        <StatCard
          label="Cost per km"
          value={`KES ${costPerKm}`}
          hint="Fleet-wide average across all categories"
        />
        <StatCard
          label="Suspected anomalies"
          value={anomalies.length}
          icon={TriangleAlert}
          tone="critical"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Consumption trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={fuelTrend} margin={{ left: -18, right: 8, top: 6 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-border)"
                  vertical={false}
                />
                <XAxis dataKey="day" {...axis} />
                <YAxis {...axis} width={44} />
                <RTooltip contentStyle={tipStyle} />
                <Line
                  type="monotone"
                  dataKey="litres"
                  name="Litres"
                  stroke="var(--color-chart-3)"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Efficiency by vehicle (km/l)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={comparison} margin={{ left: -18, right: 8, top: 6 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="reg"
                  {...axis}
                  interval={0}
                  angle={-25}
                  textAnchor="end"
                  height={54}
                />
                <YAxis {...axis} width={44} />
                <RTooltip contentStyle={tipStyle} />
                <Bar
                  dataKey="efficiency"
                  name="km/l"
                  fill="var(--color-chart-1)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={30}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {anomalies.length ? (
        <Card className="border-critical/30 bg-critical-soft/40">
          <CardContent className="flex flex-wrap items-center gap-3 pt-6">
            <TriangleAlert className="size-5 shrink-0 text-critical" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">
                {anomalies.length} fuel entries flagged for review
              </p>
              <p className="text-sm text-muted-foreground">
                Refuel volume does not match distance covered for{" "}
                {anomalies.map((a) => vehicleLabel(a.vehicleId)).join(", ")}.
              </p>
            </div>
            <Button variant="outline" onClick={() => toast("Investigation task created")}>
              Investigate
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Card className="overflow-hidden p-0">
        <CardHeader className="border-b border-border px-4 py-3">
          <CardTitle className="text-sm">Fuel entries</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/60 text-xs text-muted-foreground">
              <tr>
                {[
                  "Date",
                  "Vehicle",
                  "Driver",
                  "Station",
                  "Litres",
                  "Cost",
                  "Odometer",
                  "Efficiency",
                  "",
                ].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-left font-medium whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {fuelEntries.map((f) => (
                <tr key={f.id} className="hover:bg-accent/50">
                  <td className="px-4 py-3 whitespace-nowrap">{f.date}</td>
                  <td className="px-4 py-3">
                    <Plate>{vehicleLabel(f.vehicleId)}</Plate>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                    {driverName(f.driverId)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">{f.station}</td>
                  <td className="px-4 py-3 tabular-nums">{f.litres} L</td>
                  <td className="px-4 py-3 whitespace-nowrap tabular-nums">{kes(f.costKes)}</td>
                  <td className="px-4 py-3 tabular-nums">{f.odometer.toLocaleString()}</td>
                  <td className={cn("px-4 py-3 tabular-nums", f.anomaly && "text-critical")}>
                    {f.efficiency} km/l
                  </td>
                  <td className="px-4 py-3">
                    {f.anomaly ? (
                      <span className="rounded-full bg-critical-soft px-2 py-0.5 text-xs font-medium text-critical">
                        Anomaly
                      </span>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
