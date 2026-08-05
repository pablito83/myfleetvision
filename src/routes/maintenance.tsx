import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Wrench, Plus, CalendarClock, CircleAlert, Clock } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useFleet } from "@/lib/fleet-store";
import type { MaintenanceRecord } from "@/lib/mock-data";
import { ScheduleServiceDialog } from "@/components/flows";
import { kes, maintenanceCostTrend, vehicleLabel } from "@/lib/mock-data";

export const Route = createFileRoute("/maintenance")({
  head: () => ({
    meta: [
      { title: "Maintenance — JapakGIS Fleet" },
      {
        name: "description",
        content:
          "Upcoming and overdue services, repair history, maintenance costs, providers and vehicle downtime.",
      },
      { property: "og:title", content: "Maintenance — JapakGIS Fleet" },
      {
        property: "og:description",
        content: "Keep every vehicle roadworthy and know what it costs.",
      },
    ],
  }),
  component: MaintenancePage,
});

const statusTone: Record<string, string> = {
  Overdue: "bg-critical-soft text-critical",
  Upcoming: "bg-warning-soft text-warning",
  "In progress": "bg-info-soft text-info",
  Completed: "bg-success-soft text-success",
};

function RecordTable({ rows }: { rows: MaintenanceRecord[] }) {
  if (rows.length === 0) {
    return (
      <div className="grid place-items-center gap-2 py-14 text-center">
        <Wrench className="size-7 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Nothing scheduled here right now.</p>
      </div>
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-secondary/60 text-xs text-muted-foreground">
          <tr>
            {[
              "Vehicle",
              "Service",
              "Provider",
              "Due",
              "Km position",
              "Cost",
              "Downtime",
              "Status",
            ].map((h) => (
              <th key={h} className="px-4 py-2.5 text-left font-medium whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((m) => (
            <tr key={m.id} className="hover:bg-accent/50">
              <td className="px-4 py-3">
                <Plate>{vehicleLabel(m.vehicleId)}</Plate>
              </td>
              <td className="px-4 py-3">
                <p>{m.type}</p>
                {m.notes ? <p className="text-xs text-muted-foreground">{m.notes}</p> : null}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{m.provider}</td>
              <td className="px-4 py-3 whitespace-nowrap">{m.dueDate}</td>
              <td
                className={cn(
                  "px-4 py-3 whitespace-nowrap tabular-nums",
                  m.dueKm < 0 && "text-critical",
                )}
              >
                {m.dueKm === 0
                  ? "—"
                  : m.dueKm < 0
                    ? `${Math.abs(m.dueKm)} km overdue`
                    : `${m.dueKm} km`}
              </td>
              <td className="px-4 py-3 whitespace-nowrap tabular-nums">{kes(m.costKes)}</td>
              <td className="px-4 py-3 tabular-nums">{m.downtimeDays} d</td>
              <td className="px-4 py-3">
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
                    statusTone[m.status],
                  )}
                >
                  {m.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MaintenancePage() {
  const { maintenance, vehicles } = useFleet();
  const overdue = maintenance.filter((m) => m.status === "Overdue");
  const upcoming = maintenance.filter((m) => m.status === "Upcoming");
  const history = maintenance.filter((m) => m.status === "Completed" || m.status === "In progress");
  const spend = maintenance.reduce((s, m) => s + m.costKes, 0);
  const downtime = maintenance.reduce((s, m) => s + m.downtimeDays, 0);

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title="Maintenance"
        description="Servicing, repairs, providers and downtime"
        actions={<ScheduleServiceDialog />}
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Overdue" value={overdue.length} icon={CircleAlert} tone="critical" />
        <StatCard label="Upcoming" value={upcoming.length} icon={CalendarClock} tone="warning" />
        <StatCard label="Spend (6 months)" value={kes(spend)} icon={Wrench} />
        <StatCard label="Downtime days" value={downtime} icon={Clock} tone="info" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Maintenance cost trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={maintenanceCostTrend} margin={{ left: 4, right: 8, top: 6 }}>
                <defs>
                  <linearGradient id="maintGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-chart-4)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--color-chart-4)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--color-border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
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
                  width={64}
                  tickFormatter={(v) => `${v / 1000}k`}
                />
                <RTooltip
                  formatter={(v: number) => kes(v)}
                  contentStyle={{
                    background: "var(--color-popover)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="costKes"
                  name="Cost"
                  stroke="var(--color-chart-4)"
                  strokeWidth={2}
                  fill="url(#maintGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Service providers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Array.from(new Set(maintenance.map((m) => m.provider)))
              .slice(0, 6)
              .map((p) => {
                const jobs = maintenance.filter((m) => m.provider === p);
                return (
                  <div
                    key={p}
                    className="flex items-center justify-between gap-3 border-b border-border pb-2 last:border-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm">{p}</p>
                      <p className="text-xs text-muted-foreground">{jobs.length} job(s)</p>
                    </div>
                    <span className="text-sm font-medium tabular-nums">
                      {kes(jobs.reduce((s, j) => s + j.costKes, 0))}
                    </span>
                  </div>
                );
              })}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="overdue">Overdue ({overdue.length})</TabsTrigger>
          <TabsTrigger value="history">Repair history ({history.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="upcoming" className="mt-4">
          <Card className="overflow-hidden p-0">
            <RecordTable rows={upcoming} />
          </Card>
        </TabsContent>
        <TabsContent value="overdue" className="mt-4">
          <Card className="overflow-hidden p-0">
            <RecordTable rows={overdue} />
          </Card>
        </TabsContent>
        <TabsContent value="history" className="mt-4">
          <Card className="overflow-hidden p-0">
            <RecordTable rows={history} />
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
