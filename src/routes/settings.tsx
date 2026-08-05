import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { useFleet } from "@/lib/fleet-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTheme } from "@/components/theme-provider";
import { organisations } from "@/lib/mock-data";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — JapakGIS Fleet" },
      {
        name: "description",
        content:
          "Organisation profile, alert rules, user access and appearance settings for JapakGIS Fleet.",
      },
      { property: "og:title", content: "Settings — JapakGIS Fleet" },
      { property: "og:description", content: "Configure how your fleet console behaves." },
    ],
  }),
  component: SettingsPage,
});

const team = [
  { name: "Joseph Ombati", role: "Operations Manager", email: "joseph@sanaalogistics.co.ke" },
  { name: "Lilian Mutiso", role: "Fleet Controller", email: "lilian@sanaalogistics.co.ke" },
  { name: "Eric Kamau", role: "Workshop Supervisor", email: "eric@sanaalogistics.co.ke" },
  { name: "Naomi Chebet", role: "Finance", email: "naomi@sanaalogistics.co.ke" },
];

function SettingsPage() {
  const { reset } = useFleet();
  const { theme, toggle } = useTheme();

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader title="Settings" description="Organisation, alerts, access and appearance" />

      <Tabs defaultValue="organisation">
        <TabsList className="flex-wrap">
          <TabsTrigger value="organisation">Organisation</TabsTrigger>
          <TabsTrigger value="alerts">Alert rules</TabsTrigger>
          <TabsTrigger value="users">Users & access</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
        </TabsList>

        <TabsContent value="organisation" className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Organisation profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="orgname">Organisation name</Label>
                <Input id="orgname" defaultValue={organisations[0].name} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="contact">Primary contact</Label>
                <Input id="contact" defaultValue="Joseph Ombati" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" defaultValue="+254 711 000 145" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tz">Time zone</Label>
                <Select defaultValue="eat">
                  <SelectTrigger id="tz">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="eat">East Africa Time (UTC+3)</SelectItem>
                    <SelectItem value="cat">Central Africa Time (UTC+2)</SelectItem>
                    <SelectItem value="wat">West Africa Time (UTC+1)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={() => toast.success("Organisation profile saved")}>
                Save changes
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Operational defaults</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="currency">Currency</Label>
                <Select defaultValue="kes">
                  <SelectTrigger id="currency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kes">Kenyan Shilling (KES)</SelectItem>
                    <SelectItem value="ugx">Ugandan Shilling (UGX)</SelectItem>
                    <SelectItem value="tzs">Tanzanian Shilling (TZS)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="speed">Fleet speed limit (km/h)</Label>
                <Input id="speed" type="number" defaultValue={80} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="idle">Idle threshold (minutes)</Label>
                <Input id="idle" type="number" defaultValue={15} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="hours">Working hours</Label>
                <Input id="hours" defaultValue="05:00 – 20:00" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Notification rules</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              {[
                {
                  label: "Speeding above fleet limit",
                  desc: "Notify controllers immediately",
                  on: true,
                },
                { label: "Geofence entry and exit", desc: "Depots and customer sites", on: true },
                {
                  label: "Route deviation",
                  desc: "More than 5 km off the planned route",
                  on: true,
                },
                { label: "Prolonged idling", desc: "Engine idling beyond the threshold", on: true },
                { label: "GPS offline", desc: "No signal for 30 minutes", on: true },
                { label: "Maintenance due", desc: "500 km or 7 days before service", on: true },
                {
                  label: "Unauthorized movement",
                  desc: "Movement outside working hours",
                  on: true,
                },
                { label: "Daily summary email", desc: "Sent at 18:30 EAT", on: false },
              ].map((r, i) => (
                <div key={r.label}>
                  {i > 0 ? <Separator /> : null}
                  <div className="flex items-center justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{r.label}</p>
                      <p className="truncate text-xs text-muted-foreground">{r.desc}</p>
                    </div>
                    <Switch
                      defaultChecked={r.on}
                      aria-label={r.label}
                      onCheckedChange={() => toast(`${r.label} updated`)}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="mt-4">
          <Card className="p-0">
            <CardHeader className="flex-row items-center justify-between border-b border-border px-4 py-3">
              <CardTitle className="text-sm">Team access</CardTitle>
              <Button size="sm" onClick={() => toast.success("Invitation sent")}>
                Invite user
              </Button>
            </CardHeader>
            <ul className="divide-y divide-border">
              {team.map((t) => (
                <li key={t.email} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold">
                    {t.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{t.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{t.email}</p>
                  </div>
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs">{t.role}</span>
                </li>
              ))}
            </ul>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Appearance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">Dark mode</p>
                  <p className="text-xs text-muted-foreground">
                    Better for control rooms and night shifts
                  </p>
                </div>
                <Switch
                  checked={theme === "dark"}
                  onCheckedChange={toggle}
                  aria-label="Toggle dark mode"
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">Compact tables</p>
                  <p className="text-xs text-muted-foreground">Fit more rows on screen</p>
                </div>
                <Switch
                  aria-label="Compact tables"
                  onCheckedChange={() => toast("Table density updated")}
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">Show vehicle labels on map</p>
                  <p className="text-xs text-muted-foreground">
                    Always display registrations next to markers
                  </p>
                </div>
                <Switch
                  defaultChecked
                  aria-label="Map labels"
                  onCheckedChange={() => toast("Map preference updated")}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="mt-4 border-critical/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Demonstration data</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center justify-between gap-4">
              <p className="max-w-md text-xs text-muted-foreground">
                This prototype keeps every vehicle, alert, fuel entry and geofence you add in memory
                for the session. Reset to return to the original Sanaa Logistics dataset.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  reset();
                  toast.success("Prototype data reset");
                }}
              >
                Reset prototype data
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
