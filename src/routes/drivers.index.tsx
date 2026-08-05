import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { LayoutGrid, List, Search, UserPlus, Phone, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { AddDriverDialog } from "@/components/flows";
import { Plate } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { drivers, vehicleById } from "@/lib/mock-data";

export const Route = createFileRoute("/drivers/")({
  head: () => ({
    meta: [
      { title: "Drivers — JapakGIS Fleet" },
      {
        name: "description",
        content:
          "Driver roster with duty status, safety score, distance driven, incidents and licence expiry.",
      },
      { property: "og:title", content: "Drivers — JapakGIS Fleet" },
      {
        property: "og:description",
        content: "Know who is driving each vehicle and how well they drive.",
      },
    ],
  }),
  component: DriversPage,
});

const dutyTone: Record<string, string> = {
  "On duty": "bg-success-soft text-success",
  "Off duty": "bg-neutral-state-soft text-muted-foreground",
  Resting: "bg-info-soft text-info",
  "On leave": "bg-warning-soft text-warning",
};

function scoreTone(score: number) {
  if (score >= 90) return "text-success";
  if (score >= 80) return "text-warning";
  return "text-critical";
}

function DriversPage() {
  const [query, setQuery] = useState("");
  const [duty, setDuty] = useState("all");
  const [view, setView] = useState<"cards" | "table">("cards");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return drivers.filter(
      (d) =>
        (!q || d.name.toLowerCase().includes(q) || d.phone.includes(q)) &&
        (duty === "all" || d.duty === duty),
    );
  }, [query, duty]);

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title="Drivers"
        description={`${drivers.length} drivers · ${drivers.filter((d) => d.duty === "On duty").length} currently on duty`}
        actions={<AddDriverDialog />}
      />

      <Card className="p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search driver name or phone"
              aria-label="Search drivers"
              className="pl-9"
            />
          </div>
          <Select value={duty} onValueChange={setDuty}>
            <SelectTrigger className="w-40" aria-label="Filter by duty">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All duty states</SelectItem>
              {["On duty", "Off duty", "Resting", "On leave"].map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex overflow-hidden rounded-md border border-border">
            <Button
              variant={view === "cards" ? "secondary" : "ghost"}
              size="icon"
              className="rounded-none"
              aria-label="Card view"
              onClick={() => setView("cards")}
            >
              <LayoutGrid className="size-4" />
            </Button>
            <Button
              variant={view === "table" ? "secondary" : "ghost"}
              size="icon"
              className="rounded-none border-l border-border"
              aria-label="Table view"
              onClick={() => setView("table")}
            >
              <List className="size-4" />
            </Button>
          </div>
        </div>
      </Card>

      {rows.length === 0 ? (
        <Card className="grid place-items-center gap-3 py-16 text-center">
          <ShieldCheck className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No drivers match your search.</p>
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setDuty("all");
            }}
          >
            Clear filters
          </Button>
        </Card>
      ) : view === "cards" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((d) => {
            const v = vehicleById(d.vehicleId);
            return (
              <Card key={d.id} className="gap-4 p-4 transition-shadow hover:shadow-md">
                <div className="flex items-start gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold">
                    {d.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{d.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{d.phone}</p>
                    <span
                      className={cn(
                        "mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium",
                        dutyTone[d.duty],
                      )}
                    >
                      {d.duty}
                    </span>
                  </div>
                  <div className="text-right">
                    <p
                      className={cn("text-lg font-semibold tabular-nums", scoreTone(d.safetyScore))}
                    >
                      {d.safetyScore}
                    </p>
                    <p className="text-[10px] text-muted-foreground uppercase">Safety</p>
                  </div>
                </div>
                <Progress value={d.safetyScore} className="h-1.5" />
                <dl className="grid grid-cols-2 gap-y-2 text-xs">
                  <div>
                    <dt className="text-muted-foreground">Vehicle</dt>
                    <dd>{v ? <Plate>{v.registration}</Plate> : "Unassigned"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Distance (month)</dt>
                    <dd className="tabular-nums">{d.distanceMonth.toLocaleString()} km</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Incidents</dt>
                    <dd className={cn(d.incidents > 2 && "text-critical")}>{d.incidents}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Licence expiry</dt>
                    <dd>{d.licenceExpiry}</dd>
                  </div>
                </dl>
                <p className="truncate text-xs text-muted-foreground">Last trip: {d.lastTrip}</p>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" asChild>
                    <Link to="/drivers/$driverId" params={{ driverId: d.id }}>
                      Profile
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={`Call ${d.name}`}
                    onClick={() => toast(`Calling ${d.phone}`)}
                  >
                    <Phone className="size-4" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60 text-xs text-muted-foreground">
                <tr>
                  {[
                    "Driver",
                    "Vehicle",
                    "Phone",
                    "Duty",
                    "Safety",
                    "Distance",
                    "Incidents",
                    "Licence expiry",
                    "Last trip",
                  ].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left font-medium whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((d) => {
                  const v = vehicleById(d.vehicleId);
                  return (
                    <tr key={d.id} className="hover:bg-accent/50">
                      <td className="px-4 py-3">
                        <Link
                          to="/drivers/$driverId"
                          params={{ driverId: d.id }}
                          className="flex items-center gap-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span className="grid size-8 place-items-center rounded-full bg-secondary text-xs font-semibold">
                            {d.initials}
                          </span>
                          {d.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3">{v ? <Plate>{v.registration}</Plate> : "—"}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                        {d.phone}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">{d.duty}</td>
                      <td
                        className={cn(
                          "px-4 py-3 font-medium tabular-nums",
                          scoreTone(d.safetyScore),
                        )}
                      >
                        {d.safetyScore}
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {d.distanceMonth.toLocaleString()} km
                      </td>
                      <td className="px-4 py-3 tabular-nums">{d.incidents}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{d.licenceExpiry}</td>
                      <td className="max-w-56 truncate px-4 py-3 text-muted-foreground">
                        {d.lastTrip}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
