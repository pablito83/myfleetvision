import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  Flag,
  Gauge,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  TriangleAlert,
  Timer,
  Route as RouteIcon,
} from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Plate } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { driverName, vehicleById, vehicleLabel } from "@/lib/mock-data";
import { fleetReadService } from "@/lib/services/fleet-service";

export const Route = createFileRoute("/trips/$tripId")({
  loader: ({ params }) => {
    const trip = fleetReadService.getTrip(params.tripId);
    if (!trip) throw notFound();
    return { trip };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Trip unavailable — JapakGIS Fleet" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { trip } = loaderData;
    const title = `${trip.origin} → ${trip.destination} — JapakGIS Fleet`;
    const description = `Route playback for ${vehicleLabel(trip.vehicleId)}: ${trip.distance} km in ${trip.duration}, ${trip.stops} stops.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: TripPlaybackPage,
});

/** Deterministic pseudo-route generated from the trip id. */
function buildPath(seed: string, points = 26) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 9973;
  const rnd = (i: number) => ((Math.sin((h + i * 37) * 0.735) + 1) / 2 - 0.5) * 16;
  return Array.from({ length: points }, (_, i) => {
    const t = i / (points - 1);
    return {
      x: 8 + t * 84 + rnd(i) * (t > 0.02 && t < 0.98 ? 1 : 0),
      y: 78 - t * 56 + rnd(i + 11) * (t > 0.02 && t < 0.98 ? 1 : 0),
    };
  });
}

function TripPlaybackPage() {
  const { trip } = Route.useLoaderData();
  const vehicle = vehicleById(trip.vehicleId);
  const path = useMemo(() => buildPath(trip.id), [trip.id]);

  const [progress, setProgress] = useState(0); // 0..100
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      setProgress((p) => {
        const next = p + (dt / 60) * rate * 0.35;
        if (next >= 100) {
          setPlaying(false);
          return 100;
        }
        return next;
      });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [playing, rate]);

  const clamped = Number.isFinite(progress) ? Math.min(100, Math.max(0, progress)) : 0;
  const idx = Math.min(
    path.length - 1,
    Math.max(0, Math.floor((clamped / 100) * (path.length - 1))),
  );
  const pos = path[idx] ?? path[0];
  const prev = path[Math.max(0, idx - 1)];
  const heading = (Math.atan2(pos.y - prev.y, pos.x - prev.x) * 180) / Math.PI + 90;

  const events = useMemo(
    () => [
      { at: 0, label: "Trip start", detail: trip.origin, tone: "success" as const, icon: Flag },
      {
        at: 26,
        label: "Stop · 8 min",
        detail: "Loading bay, Industrial Area",
        tone: "muted" as const,
        icon: Timer,
      },
      {
        at: 48,
        label: `Peak speed ${trip.maxSpeed} km/h`,
        detail: "Thika Superhighway northbound",
        tone: trip.maxSpeed > 100 ? ("critical" as const) : ("muted" as const),
        icon: Gauge,
      },
      {
        at: 71,
        label: "Harsh braking",
        detail: "Roundabout approach, traffic build-up",
        tone: "warning" as const,
        icon: TriangleAlert,
      },
      {
        at: 100,
        label: "Trip end",
        detail: trip.destination,
        tone: "critical" as const,
        icon: MapPin,
      },
    ],
    [trip],
  );

  const elapsedShare = progress / 100;
  const covered = (trip.distance * elapsedShare).toFixed(1);
  const liveSpeed = Math.round(
    trip.avgSpeed * (0.7 + 0.6 * Math.abs(Math.sin(idx * 1.7))) * (progress >= 100 ? 0 : 1),
  );

  const d = path.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const dTravelled = path
    .slice(0, idx + 1)
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`)
    .join(" ");

  return (
    <div className="space-y-5 p-4 md:p-6">
      <Link
        to="/trips"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> All trips
      </Link>

      <PageHeader
        title={`${trip.origin} → ${trip.destination}`}
        description={`${vehicleLabel(trip.vehicleId)} · ${driverName(trip.driverId)} · ${trip.start} – ${trip.end} EAT`}
        actions={
          <Link
            to="/vehicles/$vehicleId"
            params={{ vehicleId: trip.vehicleId }}
            className="inline-flex items-center gap-1.5 rounded-md border border-input px-3 py-2 text-sm font-medium hover:bg-accent"
          >
            Open vehicle
          </Link>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card className="overflow-hidden p-0">
          <div className="relative aspect-[16/10] w-full bg-secondary/50">
            <div className="contour absolute inset-0 opacity-70" />
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 size-full"
            >
              {[20, 40, 60, 80].map((g) => (
                <g key={g} stroke="var(--color-border)" strokeWidth="0.15">
                  <line x1={g} y1="0" x2={g} y2="100" />
                  <line x1="0" y1={g} x2="100" y2={g} />
                </g>
              ))}
              <path
                d={d}
                fill="none"
                stroke="var(--color-border)"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <path
                d={d}
                fill="none"
                stroke="var(--color-muted-foreground)"
                strokeWidth="0.5"
                strokeDasharray="1.5 2"
              />
              <path
                d={dTravelled}
                fill="none"
                stroke="var(--color-chart-2)"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              {events.map((e) => {
                const p =
                  path[Math.min(path.length - 1, Math.round((e.at / 100) * (path.length - 1)))];
                return (
                  <circle
                    key={e.label}
                    cx={p.x}
                    cy={p.y}
                    r="1.1"
                    className={cn(
                      e.tone === "critical"
                        ? "fill-critical"
                        : e.tone === "warning"
                          ? "fill-warning"
                          : e.tone === "success"
                            ? "fill-success"
                            : "fill-muted-foreground",
                    )}
                  />
                );
              })}
              <g transform={`translate(${pos.x} ${pos.y}) rotate(${heading})`}>
                <circle r="2.6" className="fill-success/25" />
                <path d="M0,-2 L1.6,2 L0,1.1 L-1.6,2 Z" className="fill-success" />
              </g>
            </svg>

            <div className="absolute top-3 left-3 rounded-md border border-border bg-card/90 px-2.5 py-1.5 backdrop-blur">
              <p className="text-[10px] tracking-wide text-muted-foreground uppercase">Playback</p>
              <p className="plate text-xs">{vehicleLabel(trip.vehicleId)}</p>
            </div>
            <div className="absolute right-3 bottom-3 rounded-md border border-border bg-card/90 px-2.5 py-1.5 text-right backdrop-blur">
              <p className="figure-num text-2xl leading-none font-semibold text-success">
                {liveSpeed}
              </p>
              <p className="text-[10px] text-muted-foreground">km/h</p>
            </div>
          </div>

          <div className="space-y-3 border-t border-border p-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                size="icon"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause" : "Play"}
              >
                {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
              </Button>
              <Button
                size="icon"
                variant="outline"
                aria-label="Restart playback"
                onClick={() => {
                  setProgress(0);
                  setPlaying(false);
                }}
              >
                <RotateCcw className="size-4" />
              </Button>
              <div className="min-w-40 flex-1">
                <Slider
                  value={[progress]}
                  max={100}
                  step={0.5}
                  onValueChange={([v]) => {
                    setPlaying(false);
                    setProgress(v);
                  }}
                  aria-label="Playback position"
                />
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 4, 8].map((r) => (
                  <Button
                    key={r}
                    size="sm"
                    variant={rate === r ? "default" : "outline"}
                    onClick={() => setRate(r)}
                  >
                    {r}×
                  </Button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Covered", `${covered} km`],
                ["Elapsed", `${Math.round(elapsedShare * 100)}% of ${trip.duration}`],
                ["Average", `${trip.avgSpeed} km/h`],
                ["Stops", String(trip.stops)],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg border border-border px-3 py-2">
                  <p className="text-[10px] tracking-wide text-muted-foreground uppercase">{k}</p>
                  <p className="tnum text-sm font-medium">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Trip summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Vehicle</span>
                <span className="flex items-center gap-2">
                  <Plate>{vehicleLabel(trip.vehicleId)}</Plate>
                  <span className="text-muted-foreground">{vehicle?.name}</span>
                </span>
              </div>
              {[
                ["Driver", driverName(trip.driverId)],
                ["Distance", `${trip.distance} km`],
                ["Duration", trip.duration],
                ["Max speed", `${trip.maxSpeed} km/h`],
                ["Status", trip.status],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between">
                  <span className="text-muted-foreground">{k}</span>
                  <span className="tnum font-medium">{v}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="p-0">
            <CardHeader className="border-b border-border px-4 py-3">
              <CardTitle className="text-sm">Route events</CardTitle>
            </CardHeader>
            <ul className="divide-y divide-border">
              {events.map((e) => {
                const active = progress >= e.at;
                return (
                  <li key={e.label}>
                    <button
                      type="button"
                      onClick={() => {
                        setPlaying(false);
                        setProgress(e.at);
                      }}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-accent/40"
                    >
                      <span
                        className={cn(
                          "mt-0.5 grid size-7 shrink-0 place-items-center rounded-md",
                          e.tone === "critical"
                            ? "bg-critical-soft text-critical"
                            : e.tone === "warning"
                              ? "bg-warning-soft text-warning"
                              : e.tone === "success"
                                ? "bg-success-soft text-success"
                                : "bg-secondary text-muted-foreground",
                        )}
                      >
                        <e.icon className="size-3.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">{e.label}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {e.detail}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "tnum text-[11px]",
                          active ? "text-success" : "text-muted-foreground",
                        )}
                      >
                        {e.at}%
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-3 pt-6 text-xs text-muted-foreground">
              <RouteIcon className="size-4 shrink-0 text-success" />
              Playback is reconstructed from stored GPS pings at 30-second intervals (Nairobi time,
              EAT).
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
