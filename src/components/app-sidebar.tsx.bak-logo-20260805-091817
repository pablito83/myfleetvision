import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Radar,
  Truck,
  Users,
  Route as RouteIcon,
  Hexagon,
  BellRing,
  Fuel,
  Wrench,
  BarChart3,
  CreditCard,
  Settings,
  ChevronLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { JapakMark } from "@/components/japak-mark";
import { fleetSummary } from "@/lib/mock-data";

export const navItems = [
  { title: "Overview", url: "/", icon: LayoutDashboard },
  { title: "Live Tracking", url: "/live-tracking", icon: Radar },
  { title: "Vehicles", url: "/vehicles", icon: Truck },
  { title: "Drivers", url: "/drivers", icon: Users },
  { title: "Trips", url: "/trips", icon: RouteIcon },
  { title: "Geofences", url: "/geofences", icon: Hexagon },
  { title: "Alerts", url: "/alerts", icon: BellRing, badge: fleetSummary.criticalAlerts },
  { title: "Fuel", url: "/fuel", icon: Fuel },
  { title: "Maintenance", url: "/maintenance", icon: Wrench, badge: fleetSummary.maintenanceDue },
  { title: "Reports", url: "/reports", icon: BarChart3 },
  { title: "Billing", url: "/billing", icon: CreditCard },
  { title: "Settings", url: "/settings", icon: Settings },
] as const;

const groups = [
  { label: "Operations", items: ["Overview", "Live Tracking", "Trips", "Geofences"] },
  { label: "Fleet", items: ["Vehicles", "Drivers", "Fuel", "Maintenance"] },
  { label: "Business", items: ["Alerts", "Reports", "Billing", "Settings"] },
] as const;

export function SidebarNav({
  collapsed,
  onToggle,
  onNavigate,
}: {
  collapsed: boolean;
  onToggle?: () => void;
  onNavigate?: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const renderItem = (title: string) => {
    const item = navItems.find((i) => i.title === title)!;
    const active = item.url === "/" ? pathname === "/" : pathname.startsWith(item.url);
    const badge = "badge" in item ? item.badge : undefined;

    const link = (
      <Link
        to={item.url}
        onClick={onNavigate}
        className={cn(
          "group relative flex items-center gap-3 rounded-md py-2 pr-2.5 pl-3.5 text-[13px] font-medium transition-colors outline-none",
          "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
          "focus-visible:ring-2 focus-visible:ring-sidebar-ring",
          active
            ? "route-active bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-sidebar-foreground/75",
          collapsed && "justify-center px-0 pr-0 pl-0",
        )}
      >
        <span className="relative flex items-center">
          <item.icon
            className={cn("size-4.5 shrink-0", active ? "text-sidebar-primary" : "opacity-80")}
            strokeWidth={active ? 2.2 : 1.9}
          />
          {collapsed && badge ? (
            <span className="absolute -top-1 -right-1.5 size-1.5 rounded-full bg-route" />
          ) : null}
        </span>
        {!collapsed && <span className="min-w-0 flex-1 truncate">{item.title}</span>}
        {!collapsed && badge ? (
          <span
            className={cn(
              "plate rounded-sm px-1.5 py-px text-[10px] leading-4",
              item.title === "Alerts" ? "bg-critical/18 text-critical" : "bg-route/18 text-route",
            )}
          >
            {badge}
          </span>
        ) : null}
      </Link>
    );

    if (!collapsed) return <div key={title}>{link}</div>;
    return (
      <Tooltip key={title}>
        <TooltipTrigger asChild>{link}</TooltipTrigger>
        <TooltipContent side="right">{item.title}</TooltipContent>
      </Tooltip>
    );
  };

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div
        className={cn(
          "flex items-center gap-3 border-b border-sidebar-border px-4 py-4",
          collapsed && "justify-center px-2",
        )}
      >
        <JapakMark className="size-8 shrink-0 text-sidebar-primary" />
        {!collapsed && (
          <div className="min-w-0 leading-none">
            <p className="font-display truncate text-[15px] font-bold tracking-[0.14em] text-sidebar-accent-foreground">
              JAPAKGIS{" "}
              <span className="font-semibold tracking-[0.18em] text-sidebar-primary">FLEET</span>
            </p>
            <p className="mt-1.5 truncate text-[10.5px] tracking-wide text-sidebar-foreground/50">
              Fleet Management by JapakGIS
            </p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4" aria-label="Main navigation">
        {groups.map((g) => (
          <div key={g.label} className="space-y-0.5">
            {!collapsed ? (
              <p className="px-3.5 pb-1.5 text-[10px] font-semibold tracking-[0.16em] text-sidebar-foreground/35 uppercase">
                {g.label}
              </p>
            ) : (
              <div className="mx-auto mb-2 h-px w-6 bg-sidebar-border" />
            )}
            {g.items.map(renderItem)}
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-2.5">
        {!collapsed ? (
          <div className="mb-2 rounded-md border border-sidebar-border/70 bg-sidebar-accent/45 px-3 py-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold tracking-[0.14em] text-sidebar-foreground/45 uppercase">
                Tracked units
              </p>
              <span className="plate text-[11px] text-sidebar-primary">{fleetSummary.total}</span>
            </div>
            <div className="mt-2 flex h-1 overflow-hidden rounded-full bg-sidebar-border">
              <span
                className="bg-sidebar-primary"
                style={{ width: `${(fleetSummary.moving / fleetSummary.total) * 100}%` }}
              />
              <span
                className="bg-route"
                style={{ width: `${(fleetSummary.parked / fleetSummary.total) * 100}%` }}
              />
              <span
                className="bg-sidebar-foreground/25"
                style={{ width: `${(fleetSummary.offline / fleetSummary.total) * 100}%` }}
              />
            </div>
            <p className="tnum mt-2 text-[11px] text-sidebar-foreground/55">
              {fleetSummary.moving} moving · {fleetSummary.parked} parked · {fleetSummary.offline}{" "}
              offline
            </p>
          </div>
        ) : null}
        {onToggle ? (
          <Button
            variant="ghost"
            onClick={onToggle}
            className="w-full justify-center gap-2 text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <ChevronLeft className={cn("size-4 transition-transform", collapsed && "rotate-180")} />
            {!collapsed && <span className="text-xs">Collapse</span>}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
