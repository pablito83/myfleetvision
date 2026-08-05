import { createFileRoute } from "@tanstack/react-router";
import { Hexagon, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { FleetMap } from "@/components/fleet-map";
import { StatCard } from "@/components/stat-card";
import { CreateGeofenceDialog } from "@/components/flows";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useFleet } from "@/lib/fleet-store";

export const Route = createFileRoute("/geofences")({
  head: () => ({
    meta: [
      { title: "Geofences — JapakGIS Fleet" },
      {
        name: "description",
        content:
          "Depots, customer sites, restricted zones and corridors with entry and exit activity.",
      },
      { property: "og:title", content: "Geofences — JapakGIS Fleet" },
      {
        property: "og:description",
        content: "Define the places that matter and get told when vehicles reach them.",
      },
    ],
  }),
  component: GeofencesPage,
});

function GeofencesPage() {
  const { geofences: fences, vehicles, toggleGeofence, deleteGeofence } = useFleet();

  const toggle = (id: string) => {
    const g = fences.find((f) => f.id === id);
    toggleGeofence(id);
    if (g) toast(`${g.name} ${g.active ? "deactivated" : "activated"}`);
  };

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title="Geofences"
        description="Zones that trigger entry, exit and dwell notifications"
        actions={<CreateGeofenceDialog />}
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Total zones" value={fences.length} icon={Hexagon} />
        <StatCard label="Active" value={fences.filter((f) => f.active).length} tone="success" />
        <StatCard
          label="Vehicles inside"
          value={fences.reduce((s, f) => s + f.vehiclesInside, 0)}
        />
        <StatCard
          label="Events (24h)"
          value={fences.reduce((s, f) => s + f.events24h, 0)}
          tone="info"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card className="overflow-hidden p-0">
          <FleetMap vehicles={vehicles} className="h-[460px] rounded-none border-0" />
        </Card>

        <Card className="p-0">
          <CardHeader className="border-b border-border px-4 py-3">
            <CardTitle className="text-sm">Zones</CardTitle>
          </CardHeader>
          <ul className="divide-y divide-border">
            {fences.map((g) => (
              <li key={g.id} className="flex items-center gap-3 px-4 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary">
                  <Hexagon className="size-4 text-muted-foreground" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{g.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {g.type} · {g.area} · {g.radiusKm} km radius
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {g.vehiclesInside} inside · {g.events24h} events in 24h
                  </p>
                </div>
                <Switch
                  checked={g.active}
                  onCheckedChange={() => toggle(g.id)}
                  aria-label={`Toggle ${g.name}`}
                />
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label={`Delete ${g.name}`}>
                      <Trash2 className="size-4 text-muted-foreground" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete {g.name}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Vehicles will no longer raise entry or exit alerts for this zone. This
                        cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => {
                          deleteGeofence(g.id);
                          toast.success(`${g.name} deleted`);
                        }}
                      >
                        Delete zone
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </li>
            ))}
          </ul>
          {fences.length === 0 ? (
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              No geofences yet. Create one to start receiving zone alerts.
            </CardContent>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
