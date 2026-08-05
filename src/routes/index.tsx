import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  TriangleAlert,
  WifiOff,
  Wrench,
  FileWarning,
  Fuel,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  Check,
  Gauge,
  Radar,
  Plus,
  Activity,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { FleetMap } from "@/components/fleet-map";
import { FleetFeedRow } from "@/components/fleet-feed";
import { StatusStrip, type StripKey } from "@/components/status-strip";
import { VehicleOverlayCard } from "@/components/vehicle-overlay-card";
import { SeverityPill } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { fetchLiveVehicles } from "@/lib/fleet-live-api";
import {
  alerts,
  distanceTrend,
  driverName,
  fleetSummary,
  fuelEntries,
  fuelTrend,
  kes,
  maintenance,
  utilisationTrend,
  vehicleById,
  vehicleLabel,
  vehicles,
} from "@/lib/mock-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fleet Command — JapakGIS Fleet" },
      {
        name: "description",
        content:
          "Live Nairobi fleet command centre: vehicle movement, route trails, utilisation, fuel anomalies, maintenance and critical alerts.",
      },
      { property: "og:title", content: "Fleet Command — JapakGIS Fleet" },
      {
        property: "og:description",
        content: "Know where every vehicle is, what it is doing and what it is costing.",
      },
    ],
  }),
  component: Overview,
});

// Formatted manually so server and client render identical text (no ICU locale drift).
const today = new Date(2026, 6, 30);
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dateLabel = `${WEEKDAYS[today.getDay()]}, ${String(today.getDate()).padStart(2, "0")} ${MONTHS[today.getMonth()]} ${today.getFullYear()}`;

function SectionTitle({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
      <div className="min-w-0">
        <h2 className="truncate text-[13px] font-semibold tracking-[0.03em] text-foreground">
          {title}
        </h2>
        {hint ? <p className="truncate text-[11px] text-muted-foreground">{hint}</p> : null}
      </div>
      {action}
    </div>
  );
}

function Delta({ value, invert = false }: { value: number; invert?: boolean }) {
  const good = invert ? value < 0 : value > 0;
  const Icon = value >= 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn(
        "tnum inline-flex items-center gap-0.5 text-[11.5px] font-medium",
        good ? "text-success" : "text-route",
      )}
    >
      <Icon className="size-3.5" />
      {Math.abs(value)}%
    </span>
  );
}

function Overview() {
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<StripKey>("all");
  const [query, setQuery] = useState("");
  const [ack, setAck] = useState<string[]>([]);
  const [liveVehicles, setLiveVehicles] = useState<Vehicle[]>([]);
  const [liveLoading, setLiveLoading] = useState(true);
  const [liveError, setLiveError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadLiveVehicles = async () => {
      try {
        const nextVehicles = await fetchLiveVehicles();

        if (!active) {
          return;
        }

        setLiveVehicles(nextVehicles);
        setLiveError(null);

        setSelected((current) => {
          if (
            current &&
            nextVehicles.some((vehicle) => vehicle.id === current)
          ) {
            return current;
          }

          return nextVehicles[0]?.id ?? null;
        });
      } catch (error) {
        console.error(
          "Overview live fleet load failed:",
          error,
        );

        if (active) {
          setLiveError(
            error instanceof Error
              ? error.message
              : "Live fleet data could not be loaded.",
          );
        }
      } finally {
        if (active) {
          setLiveLoading(false);
        }
      }
    };

    void loadLiveVehicles();

    const intervalId = window.setInterval(
      () => {
        void loadLiveVehicles();
      },
      5000,
    );

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  /*
   * Live alert integration is not enabled yet.
   * Keep critical vehicle IDs empty so mock alert IDs
   * are not incorrectly applied to live Traccar units.
   */
  const criticalIds = useMemo<string[]>(
    () => [],
    [],
  );

  const counts: Record<StripKey, number> = {
    all: liveVehicles.length,

    moving: liveVehicles.filter(
      (vehicle) => vehicle.status === "moving",
    ).length,

    parked: liveVehicles.filter(
      (vehicle) =>
        vehicle.status === "parked" ||
        vehicle.status === "idling",
    ).length,

    offline: liveVehicles.filter(
      (vehicle) => vehicle.status === "offline",
    ).length,

    critical: 0,
  };

  const filtered = useMemo(() => {
    let list = liveVehicles;

    if (filter === "moving") {
      list = list.filter(
        (vehicle) => vehicle.status === "moving",
      );
    }

    if (filter === "parked") {
      list = list.filter(
        (vehicle) =>
          vehicle.status === "parked" ||
          vehicle.status === "idling",
      );
    }

    if (filter === "offline") {
      list = list.filter(
        (vehicle) => vehicle.status === "offline",
      );
    }

    if (filter === "critical") {
      list = [];
    }

    if (query.trim()) {
      const search = query.trim().toLowerCase();

      list = list.filter((vehicle) => {
        const liveDriver =
          vehicle.driverName ||
          driverName(vehicle.driverId);

        return (
          vehicle.registration
            .toLowerCase()
            .includes(search) ||
          vehicle.name
            .toLowerCase()
            .includes(search) ||
          liveDriver
            .toLowerCase()
            .includes(search) ||
          vehicle.location
            .toLowerCase()
            .includes(search) ||
          vehicle.area
            .toLowerCase()
            .includes(search)
        );
      });
    }

    return list;
  }, [
    liveVehicles,
    filter,
    query,
  ]);

  const selectedVehicle =
    liveVehicles.find(
      (vehicle) => vehicle.id === selected,
    ) ?? null;

  // -- operational insight figures -----------------------------------------
  const utilToday = 84;
  const utilYesterday = 76;
  const distanceToday = fleetSummary.distanceToday;
  const distanceYesterday = distanceTrend[distanceTrend.length - 2].km;
  const anomalies = fuelEntries.filter((f) => f.anomaly);
  const avgEff = (fuelEntries.reduce((s, f) => s + f.efficiency, 0) / fuelEntries.length).toFixed(
    1,
  );
  const overdue = maintenance.filter((m) => m.status === "Overdue");
  const upcoming = maintenance.filter((m) => m.status === "Upcoming");

  const attention = useMemo(() => {
    const items: Array<{
      id: string;
      severity: "critical" | "warning" | "info";
      kind: string;
      icon: typeof TriangleAlert;
      vehicle: string;
      detail: string;
      time: string;
      action: string;
    }> = [];

    alerts
      .filter((a) => a.severity === "critical" && !a.acknowledged)
      .forEach((a) =>
        items.push({
          id: a.id,
          severity: "critical",
          kind: a.type,
          icon: a.type === "GPS offline" ? WifiOff : TriangleAlert,
          vehicle: vehicleLabel(a.vehicleId),
          detail: a.detail,
          time: a.time,
          action:
            a.type === "GPS offline"
              ? "Dispatch tracker technician"
              : "Call driver and log incident",
        }),
      );

    overdue.forEach((m) =>
      items.push({
        id: m.id,
        severity: "warning",
        kind: "Maintenance overdue",
        icon: Wrench,
        vehicle: vehicleLabel(m.vehicleId),
        detail: `${m.type} · ${Math.abs(m.dueKm)} km past due · ${m.provider}`,
        time: m.dueDate.slice(5),
        action: "Book workshop slot",
      }),
    );

    vehicles
      .filter((v) => v.insuranceExpiry <= "2026-08-31")
      .slice(0, 2)
      .forEach((v) =>
        items.push({
          id: `doc-${v.id}`,
          severity: "warning",
          kind: "Insurance expiry",
          icon: FileWarning,
          vehicle: v.registration,
          detail: `Cover lapses on ${v.insuranceExpiry}`,
          time: v.insuranceExpiry.slice(5),
          action: "Renew with broker",
        }),
      );

    anomalies.slice(0, 2).forEach((f) =>
      items.push({
        id: f.id,
        severity: "warning",
        kind: "Fuel anomaly",
        icon: Fuel,
        vehicle: vehicleLabel(f.vehicleId),
        detail: `${f.litres} L at ${f.station} · ${f.efficiency} km/l against fleet ${avgEff} km/l`,
        time: f.date.slice(5),
        action: "Verify receipt with driver",
      }),
    );

    return items;
  }, [overdue, anomalies, avgEff]);

  const open = attention.filter((a) => !ack.includes(a.id));

  return (
    <div className="space-y-4 p-4 md:p-6">
      {/* header */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="plate rounded-sm bg-success-soft px-1.5 py-0.5 text-[10px] text-success">
              LIVE
            </span>
            <p className="plate truncate text-[11px] text-muted-foreground">
              NAIROBI METRO · {dateLabel} · EAT
            </p>
          </div>
          <h1 className="mt-1 truncate text-[26px] leading-tight font-semibold text-foreground">
            Fleet command
          </h1>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to="/live-tracking">
              <Radar className="size-4" /> Live tracking
            </Link>
          </Button>
          <Button size="sm" onClick={() => toast.success("Vehicle onboarding started")}>
            <Plus className="size-4" /> Add vehicle
          </Button>
        </div>
      </div>

      {liveError ? (
        <div className="rounded-md border border-critical/30 bg-critical/5 px-3 py-2 text-sm text-critical">
          Live tracking data could not be refreshed. Existing information may be out of date.
        </div>
      ) : null}

      {/* 1. operational strip */}
      <StatusStrip
        counts={counts}
        active={filter}
        onSelect={setFilter}
      />

      {/* 2 + 3. live operations */}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="panel flex flex-col overflow-hidden">
          <SectionTitle
            title="Live fleet movement"
            hint="Nairobi CBD · Westlands · Ruiru · Thika · Kiambu · Industrial Area · Athi River"
            action={
              <span className="plate hidden shrink-0 text-[10px] text-muted-foreground sm:inline">
                {filtered.length}/{liveVehicles.length} UNITS
              </span>
            }
          />
          <div className="flex min-h-[26rem] flex-1 p-3">
            <FleetMap
              vehicles={filtered}
              selectedId={selected}
              onSelect={setSelected}
              alertIds={criticalIds}
              className="h-full min-h-[26rem] w-full"
              overlay={
                selectedVehicle && filtered.some((v) => v.id === selectedVehicle.id) ? (
                  <VehicleOverlayCard v={selectedVehicle} onClose={() => setSelected(null)} />
                ) : null
              }
            />
          </div>
        </div>

        <div className="panel flex min-h-[24rem] flex-col overflow-hidden">
          <SectionTitle
            title="Live fleet queue"
            hint={filter === "all" ? "All tracked units" : `Filtered · ${filter}`}
            action={
              filter !== "all" ? (
                <button
                  onClick={() => setFilter("all")}
                  className="text-[11px] font-medium text-primary hover:underline"
                >
                  Clear
                </button>
              ) : null
            }
          />
          <div className="border-b border-border p-2.5">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by plate, driver or area…"
              aria-label="Filter fleet queue"
              className="h-8 text-[12.5px]"
            />
          </div>
          <ScrollArea className="h-[28rem] flex-1">
            <div className="divide-y divide-border">
              {filtered.map((v) => (
                <FleetFeedRow
                  key={v.id}
                  v={v}
                  selected={selected === v.id}
                  onSelect={() => setSelected(v.id)}
                />
              ))}
              {filtered.length === 0 ? (
                <p className="px-4 py-8 text-center text-[12.5px] text-muted-foreground">
                  {liveLoading
                    ? "Loading live vehicles…"
                    : "No vehicles match this filter."}
                </p>
              ) : null}
            </div>
          </ScrollArea>
        </div>
      </div>

      {/* 4. operational insight row */}
      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-4">
        {/* utilisation */}
        <div className="panel overflow-hidden">
          <SectionTitle title="Fleet utilisation" hint="Share of fleet actively working" />
          <div className="space-y-3 p-4">
            <div className="flex items-end justify-between gap-2">
              <p className="figure-num text-4xl leading-none font-semibold text-foreground">
                {utilToday}
                <span className="ml-0.5 text-lg text-muted-foreground">%</span>
              </p>
              <Delta value={utilToday - utilYesterday} />
            </div>
            <div className="flex h-2 overflow-hidden rounded-full bg-secondary">
              <span className="bg-success" style={{ width: `${utilToday}%` }} />
              <span className="bg-route/60" style={{ width: `${100 - utilToday - 5}%` }} />
            </div>
            <p className="text-[12px] leading-relaxed text-muted-foreground">
              {counts.moving} of {counts.all} units are working right now, up from{" "}
              {utilYesterday}% at the same hour yesterday. Idle time is concentrated at the
              Industrial Area depot between 12:00 and 14:00.
            </p>
            <div className="h-16">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={utilisationTrend}
                  margin={{ top: 4, bottom: 0, left: 0, right: 0 }}
                >
                  <YAxis hide domain={[40, 100]} />
                  <XAxis
                    dataKey="week"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="utilisation"
                    stroke="var(--color-chart-1)"
                    fill="var(--color-chart-1)"
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                  <RTooltip
                    contentStyle={{
                      background: "var(--color-popover)",
                      border: "1px solid var(--color-border)",
                      borderRadius: 6,
                      fontSize: 12,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* distance */}
        <div className="panel overflow-hidden">
          <SectionTitle title="Distance & movement" hint="Last 7 operating days" />
          <div className="space-y-3 p-4">
            <div className="flex items-end justify-between gap-2">
              <p className="figure-num text-4xl leading-none font-semibold text-foreground">
                {distanceToday.toLocaleString()}
                <span className="ml-1 text-lg text-muted-foreground">km</span>
              </p>
              <Delta
                value={Math.round(((distanceToday - distanceYesterday) / distanceYesterday) * 100)}
              />
            </div>
            <div className="h-24">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distanceTrend} barCategoryGap="30%">
                  <XAxis
                    dataKey="day"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }}
                  />
                  <RTooltip
                    cursor={{ fill: "var(--color-accent)" }}
                    contentStyle={{
                      background: "var(--color-popover)",
                      border: "1px solid var(--color-border)",
                      borderRadius: 6,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="km" radius={[2, 2, 0, 0]}>
                    {distanceTrend.map((d, i) => (
                      <Cell
                        key={i}
                        fill={d.km >= d.target ? "var(--color-chart-1)" : "var(--color-chart-2)"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[12px] leading-relaxed text-muted-foreground">
              Thika Superhighway runs carried the bulk of today's distance. Four of the last seven
              days beat the 1,200 km daily target; weekend movement stays intentionally low.
            </p>
          </div>
        </div>

        {/* fuel */}
        <div className="panel overflow-hidden">
          <SectionTitle title="Fuel efficiency" hint="Consumption and suspected anomalies" />
          <div className="space-y-3 p-4">
            <div className="flex items-end justify-between gap-2">
              <p className="figure-num text-4xl leading-none font-semibold text-foreground">
                {avgEff}
                <span className="ml-1 text-lg text-muted-foreground">km/l</span>
              </p>
              <span className="plate rounded-sm bg-critical-soft px-1.5 py-0.5 text-[11px] text-critical">
                {anomalies.length} FLAGGED
              </span>
            </div>
            <div className="h-16">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={fuelTrend}>
                  <Area
                    type="monotone"
                    dataKey="litres"
                    stroke="var(--color-chart-2)"
                    fill="var(--color-chart-2)"
                    fillOpacity={0.15}
                    strokeWidth={2}
                  />
                  <RTooltip
                    contentStyle={{
                      background: "var(--color-popover)",
                      border: "1px solid var(--color-border)",
                      borderRadius: 6,
                      fontSize: 12,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <ul className="space-y-1.5">
              {anomalies.slice(0, 2).map((f) => (
                <li key={f.id} className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="plate shrink-0 text-[11px] text-foreground">
                      {vehicleLabel(f.vehicleId)}
                    </span>
                    <span className="truncate text-muted-foreground">{f.station}</span>
                  </span>
                  <span className="tnum shrink-0 text-route">{f.efficiency} km/l</span>
                </li>
              ))}
            </ul>
            <p className="text-[12px] leading-relaxed text-muted-foreground">
              Yesterday's fill cost {kes(fuelTrend[fuelTrend.length - 1].costKes)} across{" "}
              {fuelTrend[fuelTrend.length - 1].litres} L. Two fills are well below their vehicle's
              baseline and merit a receipt check.
            </p>
          </div>
        </div>

        {/* maintenance */}
        <div className="panel overflow-hidden">
          <SectionTitle title="Maintenance & compliance" hint="Next 30 days" />
          <div className="space-y-3 p-4">
            <div className="flex items-end justify-between gap-2">
              <p className="figure-num text-4xl leading-none font-semibold text-foreground">
                {overdue.length + upcoming.length}
                <span className="ml-1 text-lg text-muted-foreground">jobs</span>
              </p>
              <span className="plate rounded-sm bg-route-soft px-1.5 py-0.5 text-[11px] text-route">
                {overdue.length} OVERDUE
              </span>
            </div>
            <ol className="relative space-y-2.5 border-l border-border pl-4">
              {[...overdue, ...upcoming].slice(0, 4).map((m) => (
                <li key={m.id} className="relative">
                  <span
                    className={cn(
                      "absolute top-1.5 -left-[1.32rem] size-2 rounded-full ring-2 ring-card",
                      m.status === "Overdue" ? "bg-critical" : "bg-route",
                    )}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="plate text-[11.5px] text-foreground">
                      {vehicleLabel(m.vehicleId)}
                    </span>
                    <span className="tnum text-[11px] text-muted-foreground">{m.dueDate}</span>
                  </div>
                  <p className="truncate text-[11.5px] text-muted-foreground">
                    {m.type} · {m.provider}
                  </p>
                </li>
              ))}
            </ol>
            <p className="text-[12px] leading-relaxed text-muted-foreground">
              Grounded units are costing roughly {kes(214000)} in workshop spend this month.
              Clearing the two overdue services returns capacity before the Thika contract peak.
            </p>
          </div>
        </div>
      </div>

      {/* 5. attention queue */}
      <div className="panel overflow-hidden">
        <SectionTitle
          title="Needs your attention"
          hint={`${open.length} open items · ranked by operational risk`}
          action={
            <Button variant="ghost" size="sm" asChild className="h-7 text-[11.5px]">
              <Link to="/alerts">
                All alerts <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          }
        />
        <div className="divide-y divide-border">
          {open.map((a) => (
            <div
              key={a.id}
              className={cn(
                "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 px-4 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center",
                a.severity === "critical" && "bg-critical-soft/30",
              )}
            >
              <span
                className={cn(
                  "hidden size-8 shrink-0 place-items-center rounded-sm sm:grid",
                  a.severity === "critical"
                    ? "bg-critical/12 text-critical"
                    : "bg-route/12 text-route",
                )}
              >
                <a.icon className="size-4" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <SeverityPill severity={a.severity} />
                  <span className="text-[12.5px] font-semibold text-foreground">{a.kind}</span>
                  <span className="plate text-[11px] text-muted-foreground">{a.vehicle}</span>
                  <span className="tnum text-[11px] text-muted-foreground">{a.time}</span>
                </div>
                <p className="mt-1 truncate text-[12px] text-muted-foreground">{a.detail}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[11.5px] text-primary">
                  <Activity className="size-3.5" /> {a.action}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="h-7 shrink-0 text-[11.5px]"
                onClick={() => {
                  setAck((s) => [...s, a.id]);
                  toast.success(`Acknowledged · ${a.vehicle}`);
                }}
              >
                <Check className="size-3.5" /> Acknowledge
              </Button>
            </div>
          ))}
          {open.length === 0 ? (
            <div className="flex items-center gap-2 px-4 py-8 text-[12.5px] text-muted-foreground">
              <Gauge className="size-4 text-success" /> Queue clear — every unit is within operating
              tolerance.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
