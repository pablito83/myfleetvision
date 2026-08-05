import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BellRing, Check, Search, ShieldAlert, TriangleAlert, Info } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Plate, SeverityPill } from "@/components/status-pill";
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
import { driverName, vehicleLabel } from "@/lib/mock-data";

export const Route = createFileRoute("/alerts/")({
  head: () => ({
    meta: [
      { title: "Alerts — JapakGIS Fleet" },
      {
        name: "description",
        content:
          "Speeding, geofence, route deviation, idling, GPS offline, maintenance and unauthorized movement alerts.",
      },
      { property: "og:title", content: "Alerts — JapakGIS Fleet" },
      {
        property: "og:description",
        content: "Every exception in your fleet, ranked by how much it matters.",
      },
    ],
  }),
  component: AlertsPage,
});

const types = [
  "Speeding",
  "Geofence entry",
  "Geofence exit",
  "Route deviation",
  "Prolonged idling",
  "GPS offline",
  "Maintenance overdue",
  "Unauthorized movement",
];

function AlertsPage() {
  const { alerts: items, setAlertStatus } = useFleet();
  const [query, setQuery] = useState("");
  const [severity, setSeverity] = useState("all");
  const [type, setType] = useState("all");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (a) =>
        (!q ||
          vehicleLabel(a.vehicleId).toLowerCase().includes(q) ||
          a.detail.toLowerCase().includes(q)) &&
        (severity === "all" || a.severity === severity) &&
        (type === "all" || a.type === type),
    );
  }, [items, query, severity, type]);

  const acknowledge = (id: string) => {
    setAlertStatus(id, "Acknowledged");
    toast.success("Alert acknowledged");
  };

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title="Alerts"
        description="Exceptions detected across vehicles, drivers and zones"
        actions={
          <Button
            variant="outline"
            onClick={() => {
              items.forEach((a) => setAlertStatus(a.id, "Acknowledged"));
              toast.success("All alerts acknowledged");
            }}
          >
            <Check className="size-4" /> Acknowledge all
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          label="Open alerts"
          value={items.filter((a) => !a.acknowledged).length}
          icon={BellRing}
          tone="warning"
        />
        <StatCard
          label="Critical"
          value={items.filter((a) => a.severity === "critical").length}
          icon={ShieldAlert}
          tone="critical"
        />
        <StatCard
          label="Warnings"
          value={items.filter((a) => a.severity === "warning").length}
          icon={TriangleAlert}
          tone="warning"
        />
        <StatCard
          label="Informational"
          value={items.filter((a) => a.severity === "info").length}
          icon={Info}
          tone="info"
        />
      </div>

      <Card className="p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search alerts by vehicle or detail"
              aria-label="Search alerts"
              className="pl-9"
            />
          </div>
          <Select value={severity} onValueChange={setSeverity}>
            <SelectTrigger className="w-40" aria-label="Filter severity">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All severities</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="warning">Warning</SelectItem>
              <SelectItem value="info">Info</SelectItem>
            </SelectContent>
          </Select>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="w-52" aria-label="Filter alert type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All alert types</SelectItem>
              {types.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      {rows.length === 0 ? (
        <Card className="grid place-items-center gap-3 py-16 text-center">
          <BellRing className="size-8 text-muted-foreground" />
          <div>
            <p className="font-medium">No alerts to show</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Your fleet is running clean for the current filters.
            </p>
          </div>
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <ul className="divide-y divide-border">
            {rows.map((a) => (
              <li
                key={a.id}
                className={cn(
                  "flex flex-wrap items-center gap-3 px-4 py-3.5 transition-colors hover:bg-accent/40",
                  a.acknowledged && "opacity-65",
                )}
              >
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-lg",
                    a.severity === "critical"
                      ? "bg-critical-soft text-critical"
                      : a.severity === "warning"
                        ? "bg-warning-soft text-warning"
                        : "bg-info-soft text-info",
                  )}
                >
                  {a.severity === "critical" ? (
                    <ShieldAlert className="size-4" />
                  ) : a.severity === "warning" ? (
                    <TriangleAlert className="size-4" />
                  ) : (
                    <Info className="size-4" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to="/alerts/$alertId"
                      params={{ alertId: a.id }}
                      className="text-sm font-medium hover:underline"
                    >
                      {a.type}
                    </Link>
                    <SeverityPill severity={a.severity} />
                    <Plate>{vehicleLabel(a.vehicleId)}</Plate>
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium tracking-wide uppercase">
                      {a.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{a.detail}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {a.location} · {a.time} EAT · {driverName(a.driverId)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {a.status === "Open" ? (
                    <Button variant="outline" size="sm" onClick={() => acknowledge(a.id)}>
                      Acknowledge
                    </Button>
                  ) : (
                    <span className="flex items-center gap-1.5 text-xs text-success">
                      <Check className="size-3.5" /> {a.status}
                    </span>
                  )}
                  <Link
                    to="/alerts/$alertId"
                    params={{ alertId: a.id }}
                    className="rounded-md border border-input px-2.5 py-1.5 text-xs font-medium hover:bg-accent"
                  >
                    Investigate
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
