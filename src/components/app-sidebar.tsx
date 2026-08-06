import { Link, useRouterState } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { fleetSummary } from "@/lib/mock-data";

type NavItem = {
  title: string;
  url: string;
  icon: string;
  color: string;
  badge?: number;
};

export const navItems = [
  { title: "Overview", url: "/", icon: "overview", color: "#3aa8ff" },
  { title: "Live Tracking", url: "/live-tracking", icon: "live-tracking", color: "#f5f8fc" },
  { title: "Vehicles", url: "/vehicles", icon: "vehicles", color: "#1fd790" },
  { title: "Drivers", url: "/drivers", icon: "drivers", color: "#22d394" },
  { title: "Trips", url: "/trips", icon: "trips", color: "#2684ff" },
  { title: "Geofences", url: "/geofences", icon: "geofences", color: "#a568ef" },
  {
    title: "Alerts",
    url: "/alerts",
    icon: "alerts",
    color: "#ff3d48",
    badge: fleetSummary.criticalAlerts,
  },
  { title: "Fuel", url: "/fuel", icon: "fuel", color: "#ffc21c" },
  {
    title: "Maintenance",
    url: "/maintenance",
    icon: "maintenance",
    color: "#298bff",
    badge: fleetSummary.maintenanceDue,
  },
  { title: "Reports", url: "/reports", icon: "reports", color: "#2788ff" },
  { title: "Billing", url: "/billing", icon: "billing", color: "#18d58f" },
  { title: "Settings", url: "/settings", icon: "settings", color: "#f3f7fb" },
] as const satisfies readonly NavItem[];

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
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  const renderItem = (title: string) => {
    const item = navItems.find((candidate) => candidate.title === title)!;
    const active = item.url === "/" ? pathname === "/" : pathname.startsWith(item.url);

    const link = (
      <Link
        to={item.url}
        onClick={onNavigate}
        className={cn("fleet-nav-item", active && "is-active")}
        aria-current={active ? "page" : undefined}
      >
        <span
          className="fleet-nav-icon"
          aria-hidden="true"
          style={{
            color: item.color,
            backgroundColor: item.color,
            WebkitMaskImage: `url(/icons/${item.icon}.svg)`,
            maskImage: `url(/icons/${item.icon}.svg)`,
          }}
        />
        <span className="fleet-nav-label">{item.title}</span>
        {item.badge ? (
          <strong
            className={cn(
              "fleet-nav-badge",
              item.title === "Alerts" ? "is-critical" : "is-warning",
            )}
          >
            {item.badge}
          </strong>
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

  const movingPercent = (fleetSummary.moving / fleetSummary.total) * 100;
  const parkedPercent = (fleetSummary.parked / fleetSummary.total) * 100;
  const offlinePercent = (fleetSummary.offline / fleetSummary.total) * 100;

  return (
    <div className={cn("fleet-sidebar", collapsed && "is-collapsed")}>
      <div className="fleet-sidebar-brand" aria-label="JapakGIS Fleet Management">
        <div className="fleet-brand-crop" aria-hidden="true">
          <img src="/assets/brand/japakgis-logo.png" alt="" />
        </div>
        <p>Fleet Management</p>
        <span>by JapakGIS</span>
      </div>

      <nav className="fleet-navigation" aria-label="Main navigation">
        {groups.map((group) => (
          <section
            className={cn("fleet-nav-section", `fleet-nav-${group.label.toLowerCase()}`)}
            key={group.label}
          >
            <div className="fleet-section-heading">
              <h2>{group.label}</h2>
              <span />
            </div>
            <div className="fleet-nav-list">{group.items.map(renderItem)}</div>
          </section>
        ))}
      </nav>

      <div className="fleet-unit-card">
        <div className="fleet-unit-title">
          <span>Tracked Units</span>
          <strong>{fleetSummary.total}</strong>
        </div>
        <div
          className="fleet-status-bar"
          aria-label={`${fleetSummary.moving} moving, ${fleetSummary.parked} parked, ${fleetSummary.offline} offline`}
        >
          <i className="is-moving" style={{ width: `${movingPercent}%` }} />
          <i className="is-parked" style={{ width: `${parkedPercent}%` }} />
          <i className="is-offline" style={{ width: `${offlinePercent}%` }} />
          <i className="is-unknown" />
        </div>
        <div className="fleet-status-legend">
          <span>
            <i className="fleet-dot is-moving" />
            {fleetSummary.moving} moving
          </span>
          <span>
            <i className="fleet-dot is-parked" />
            {fleetSummary.parked} parked
          </span>
          <span>
            <i className="fleet-dot is-offline" />
            {fleetSummary.offline} offline
          </span>
        </div>
      </div>

      {onToggle ? (
        <button
          type="button"
          className="fleet-collapse-button"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <span className="fleet-chevrons" aria-hidden="true">
            {collapsed ? "»" : "«"}
          </span>
          <span className="fleet-collapse-label">Collapse</span>
        </button>
      ) : null}
    </div>
  );
}
