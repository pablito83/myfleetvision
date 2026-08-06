import { createFileRoute } from "@tanstack/react-router";
import { Download, FileBarChart, FileSpreadsheet } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useFleet } from "@/lib/fleet-store";
import {
  activityByHour,
  distanceTrend,
  fuelTrend,
  kes,
  maintenanceCostTrend,
  speedingByDriver,
  utilisationTrend,
} from "@/lib/mock-data";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Reports — JapakGIS Fleet" },
      {
        name: "description",
        content:
          "Fleet utilisation, distance, activity, driver performance, fuel efficiency, speeding, idle time and maintenance cost reports.",
      },
      { property: "og:title", content: "Reports — JapakGIS Fleet" },
      {
        property: "og:description",
        content: "Operational reporting your management team will actually read.",
      },
    ],
  }),
  component: ReportsPage,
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

const idleData = [
  { name: "Productive", value: 68, fill: "var(--color-chart-1)" },
  { name: "Idle", value: 19, fill: "var(--color-chart-3)" },
  { name: "Offline", value: 13, fill: "var(--color-chart-4)" },
];

function Panel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">{title}</CardTitle>
        {subtitle ? <p className="text-xs text-muted-foreground">{subtitle}</p> : null}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function ReportsPage() {
  const { vehicles, drivers } = useFleet();

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title="Reports"
        description="Operational performance across the last 7 to 30 days"
        actions={
          <>
            <Button variant="outline" onClick={() => toast.success("PDF report generated")}>
              <FileBarChart className="size-4" /> PDF
            </Button>
            <Button variant="outline" onClick={() => toast.success("CSV export ready")}>
              <FileSpreadsheet className="size-4" /> CSV
            </Button>
            <Button onClick={() => toast.success("Scheduled weekly report to your email")}>
              <Download className="size-4" /> Schedule
            </Button>
          </>
        }
      />

      <Card className="p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Select defaultValue="7d">
            <SelectTrigger className="w-44" aria-label="Date range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="quarter">This quarter</SelectItem>
            </SelectContent>
          </Select>
          <Select defaultValue="all">
            <SelectTrigger className="w-48" aria-label="Vehicle filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All vehicles</SelectItem>
              {vehicles.map((v) => (
                <SelectItem key={v.id} value={v.id}>
                  {v.registration}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select defaultValue="all">
            <SelectTrigger className="w-48" aria-label="Driver filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All drivers</SelectItem>
              {drivers.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Fleet utilisation" subtitle="Percentage of fleet in productive use per week">
          <ResponsiveContainer width="100%" height={230}>
            <AreaChart data={utilisationTrend} margin={{ left: -18, right: 8, top: 6 }}>
              <defs>
                <linearGradient id="utilGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="week" {...axis} />
              <YAxis {...axis} width={44} />
              <RTooltip contentStyle={tipStyle} />
              <Area
                type="monotone"
                dataKey="utilisation"
                name="Utilisation %"
                stroke="var(--color-chart-1)"
                strokeWidth={2}
                fill="url(#utilGrad)"
              />
              <Line
                type="monotone"
                dataKey="idle"
                name="Idle %"
                stroke="var(--color-chart-3)"
                strokeWidth={2}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Distance travelled" subtitle="Daily kilometres against target">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={distanceTrend} margin={{ left: -18, right: 8, top: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="day" {...axis} />
              <YAxis {...axis} width={44} />
              <RTooltip contentStyle={tipStyle} />
              <Bar
                dataKey="km"
                name="Distance"
                fill="var(--color-chart-2)"
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              />
              <Line
                type="monotone"
                dataKey="target"
                name="Target"
                stroke="var(--color-chart-3)"
                strokeWidth={2}
                dot={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Vehicle activity by hour" subtitle="Moving versus idling units">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={activityByHour} margin={{ left: -18, right: 8, top: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="hour" {...axis} />
              <YAxis {...axis} width={44} />
              <RTooltip contentStyle={tipStyle} />
              <Bar
                dataKey="moving"
                name="Moving"
                stackId="a"
                fill="var(--color-chart-1)"
                maxBarSize={26}
              />
              <Bar
                dataKey="idle"
                name="Idling"
                stackId="a"
                fill="var(--color-chart-3)"
                radius={[4, 4, 0, 0]}
                maxBarSize={26}
              />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Driver performance" subtitle="Safety score by driver">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart
              data={[...drivers]
                .sort((a, b) => b.safetyScore - a.safetyScore)
                .map((d) => ({ name: d.name.split(" ")[0], score: d.safetyScore }))}
              margin={{ left: -18, right: 8, top: 6 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis
                dataKey="name"
                {...axis}
                interval={0}
                angle={-25}
                textAnchor="end"
                height={54}
              />
              <YAxis {...axis} width={44} domain={[50, 100]} />
              <RTooltip contentStyle={tipStyle} />
              <Bar dataKey="score" name="Safety score" radius={[4, 4, 0, 0]} maxBarSize={26}>
                {drivers.map((d) => (
                  <Cell
                    key={d.id}
                    fill={
                      d.safetyScore >= 90
                        ? "var(--color-chart-1)"
                        : d.safetyScore >= 80
                          ? "var(--color-chart-3)"
                          : "var(--color-chart-5)"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Fuel efficiency" subtitle="Litres consumed and cost per day">
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={fuelTrend} margin={{ left: -18, right: 8, top: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="day" {...axis} />
              <YAxis {...axis} width={44} />
              <RTooltip contentStyle={tipStyle} />
              <Line
                type="monotone"
                dataKey="litres"
                name="Litres"
                stroke="var(--color-chart-1)"
                strokeWidth={2.5}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Speeding incidents" subtitle="Events per driver in the last 30 days">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={speedingByDriver} margin={{ left: -18, right: 8, top: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis
                dataKey="name"
                {...axis}
                interval={0}
                angle={-25}
                textAnchor="end"
                height={54}
              />
              <YAxis {...axis} width={44} />
              <RTooltip contentStyle={tipStyle} />
              <Bar
                dataKey="incidents"
                name="Speeding events"
                fill="var(--color-chart-5)"
                radius={[4, 4, 0, 0]}
                maxBarSize={26}
              />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Idle time share" subtitle="How engine hours were spent">
          <ResponsiveContainer width="100%" height={230}>
            <PieChart>
              <Pie
                data={idleData}
                dataKey="value"
                nameKey="name"
                innerRadius={58}
                outerRadius={90}
                paddingAngle={3}
              >
                {idleData.map((d) => (
                  <Cell key={d.name} fill={d.fill} />
                ))}
              </Pie>
              <RTooltip contentStyle={tipStyle} formatter={(v: number) => `${v}%`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs">
            {idleData.map((d) => (
              <span key={d.name} className="flex items-center gap-1.5">
                <span className="size-2 rounded-full" style={{ background: d.fill }} /> {d.name}{" "}
                {d.value}%
              </span>
            ))}
          </div>
        </Panel>

        <Panel title="Maintenance costs" subtitle="Monthly workshop spend in KES">
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={maintenanceCostTrend} margin={{ left: 4, right: 8, top: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="month" {...axis} />
              <YAxis {...axis} width={60} tickFormatter={(v) => `${v / 1000}k`} />
              <RTooltip contentStyle={tipStyle} formatter={(v: number) => kes(v)} />
              <Bar
                dataKey="costKes"
                name="Cost"
                fill="var(--color-chart-4)"
                radius={[4, 4, 0, 0]}
                maxBarSize={34}
              />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>
    </div>
  );
}
