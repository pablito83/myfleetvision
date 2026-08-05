import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  Info,
  MapPin,
  MessageSquarePlus,
  ShieldAlert,
  TriangleAlert,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Plate, SeverityPill } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useFleet, nairobiTime, type AlertStatus } from "@/lib/fleet-store";
import { driverName, vehicleById, vehicleLabel } from "@/lib/mock-data";

export const Route = createFileRoute("/alerts/$alertId")({
  head: () => ({
    meta: [
      { title: "Alert detail — JapakGIS Fleet" },
      {
        name: "description",
        content:
          "Investigate a fleet exception: context, vehicle telemetry, response actions and the investigation log.",
      },
      { property: "og:title", content: "Alert detail — JapakGIS Fleet" },
      {
        property: "og:description",
        content: "Acknowledge, assign and resolve fleet exceptions with full context.",
      },
    ],
  }),
  component: AlertDetailPage,
});

const statuses: AlertStatus[] = ["Open", "Acknowledged", "Assigned", "Resolved"];
const responders = ["Grace Wanjiru (Control)", "Peter Kimani (Ops)", "Faith Njeri (Safety)"];

function AlertDetailPage() {
  const { alertId } = Route.useParams();
  const { alerts, setAlertStatus, addAlertNote } = useFleet();
  const alert = alerts.find((a) => a.id === alertId);
  const [note, setNote] = useState("");

  if (!alert) {
    return (
      <div className="grid min-h-[60vh] place-items-center p-6 text-center">
        <div>
          <p className="text-lg font-semibold">Alert not found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            It may have been resolved and cleared from the demo dataset.
          </p>
          <Link
            to="/alerts"
            className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Back to alerts
          </Link>
        </div>
      </div>
    );
  }

  const vehicle = vehicleById(alert.vehicleId);
  const Icon =
    alert.severity === "critical"
      ? ShieldAlert
      : alert.severity === "warning"
        ? TriangleAlert
        : Info;

  return (
    <div className="space-y-5 p-4 md:p-6">
      <Link
        to="/alerts"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> Alert centre
      </Link>

      <PageHeader
        title={alert.type}
        description={`${alert.location} · ${alert.time} EAT · ${driverName(alert.driverId)}`}
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setAlertStatus(alert.id, "Acknowledged");
                toast.success("Alert acknowledged");
              }}
              disabled={alert.status !== "Open"}
            >
              <Check className="size-4" /> Acknowledge
            </Button>
            <Button
              onClick={() => {
                setAlertStatus(alert.id, "Resolved");
                toast.success("Alert resolved and closed");
              }}
              disabled={alert.status === "Resolved"}
            >
              Resolve
            </Button>
          </>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card>
            <CardContent className="flex flex-wrap items-start gap-4 pt-6">
              <span
                className={cn(
                  "grid size-11 shrink-0 place-items-center rounded-lg",
                  alert.severity === "critical"
                    ? "bg-critical-soft text-critical"
                    : alert.severity === "warning"
                      ? "bg-warning-soft text-warning"
                      : "bg-info-soft text-info",
                )}
              >
                <Icon className="size-5" />
              </span>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <SeverityPill severity={alert.severity} />
                  <Plate>{vehicleLabel(alert.vehicleId)}</Plate>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium">
                    {alert.status}
                  </span>
                </div>
                <p className="text-sm">{alert.detail}</p>
                <p className="grid-ref text-[11px] text-muted-foreground">
                  {vehicle ? `${vehicle.lat.toFixed(4)}, ${vehicle.lng.toFixed(4)}` : "—"} ·{" "}
                  {alert.location}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Vehicle context at detection</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Speed", vehicle ? `${vehicle.speed} km/h` : "—"],
                ["Ignition", vehicle?.ignition ? "On" : "Off"],
                ["Fuel", vehicle ? `${vehicle.fuelLevel}%` : "—"],
                ["Odometer", vehicle ? `${vehicle.odometer.toLocaleString()} km` : "—"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg border border-border px-3 py-2">
                  <p className="text-[10px] tracking-wide text-muted-foreground uppercase">{k}</p>
                  <p className="tnum text-sm font-medium">{v}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Investigation log</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <ol className="space-y-3 border-l border-border pl-4">
                <li className="relative text-sm">
                  <span className="absolute top-1.5 -left-[21px] size-2 rounded-full bg-critical" />
                  Alert raised automatically at {alert.time} EAT
                </li>
                {alert.status !== "Open" ? (
                  <li className="relative text-sm">
                    <span className="absolute top-1.5 -left-[21px] size-2 rounded-full bg-warning" />
                    Status set to {alert.status}
                    {alert.assignee ? ` · ${alert.assignee}` : ""}
                  </li>
                ) : null}
                {alert.notes.map((n, i) => (
                  <li key={i} className="relative text-sm">
                    <span className="absolute top-1.5 -left-[21px] size-2 rounded-full bg-success" />
                    {n}
                  </li>
                ))}
              </ol>
              <Textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add an investigation note…"
                aria-label="Investigation note"
              />
              <Button
                variant="outline"
                size="sm"
                disabled={note.trim().length < 3}
                onClick={() => {
                  addAlertNote(alert.id, `${nairobiTime()} EAT — ${note.trim()}`);
                  setNote("");
                  toast.success("Note added to the investigation log");
                }}
              >
                <MessageSquarePlus className="size-4" /> Add note
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Response</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <p className="text-[11px] tracking-wide text-muted-foreground uppercase">Status</p>
                <Select
                  value={alert.status}
                  onValueChange={(v) => {
                    setAlertStatus(alert.id, v as AlertStatus);
                    toast(`Status updated to ${v}`);
                  }}
                >
                  <SelectTrigger aria-label="Alert status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
                  Assigned to
                </p>
                <Select
                  value={alert.assignee ?? "unassigned"}
                  onValueChange={(v) => {
                    setAlertStatus(alert.id, "Assigned", v === "unassigned" ? null : v);
                    toast.success(v === "unassigned" ? "Assignment cleared" : `Assigned to ${v}`);
                  }}
                >
                  <SelectTrigger aria-label="Assign responder">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                    {responders.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => toast.success(`Driver ${driverName(alert.driverId)} contacted`)}
              >
                <UserCheck className="size-4" /> Contact driver
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Related</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <Link
                to="/vehicles/$vehicleId"
                params={{ vehicleId: alert.vehicleId }}
                className="flex items-center justify-between rounded-md border border-border px-3 py-2 hover:bg-accent/40"
              >
                <span>Vehicle profile</span>
                <Plate>{vehicleLabel(alert.vehicleId)}</Plate>
              </Link>
              <Link
                to="/live-tracking"
                className="flex items-center justify-between rounded-md border border-border px-3 py-2 hover:bg-accent/40"
              >
                <span>Follow on live map</span>
                <MapPin className="size-4 text-muted-foreground" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
