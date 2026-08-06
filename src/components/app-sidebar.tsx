import { Link, useRouterState } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useFleet } from "@/lib/fleet-store";

type BadgeSource = "alerts" | "maintenance";

type NavItem = {
  title: string;
  url: string;
  activePaths: readonly string[];
  icon: string;
  color: string;
  badge?: BadgeSource;
};

export const navItems = [
  {
    title: "Overview",
    url: "/",
    activePaths: ["/", "/command"],
    icon: "overview",
    color: "#3aa8ff",
  },
  {
    title: "Live Tracking",
    url: "/live-tracking",
    activePaths: ["/live-tracking", "/tracking"],
    icon: "live-tracking",
    color: "#f5f8fc",
  },
  {
    title: "Vehicles",
    url: "/vehicles",
    activePaths: ["/vehicles"],
    icon: "vehicles",
    color: "#1fd790",
  },
  {
    title: "Drivers",
    url: "/drivers",
    activePaths: ["/drivers"],
    icon: "drivers",
    color: "#22d394",
  },
  {
    title: "Trips",
    url: "/trips",
    activePaths: ["/trips"],
    icon: "trips",
    color: "#2684ff",
  },
  {
    title: "Geofences",
    url: "/geofences",
    activePaths: ["/geofences"],
    icon: "geofences",
    color: "#a568ef",
  },
  {
    title: "Alerts",
    url: "/alerts",
    activePaths: ["/alerts"],
    icon: "alerts",
    color: "#ff3d48",
    badge: "alerts",
  },
  {
    title: "Fuel",
    url: "/fuel",
    activePaths: ["/fuel"],
    icon: "fuel",
    color: "#ffc21c",
  },
  {
    title: "Maintenance",
    url: "/maintenance",
    activePaths: ["/maintenance"],
    icon: "maintenance",
    color: "#298bff",
    badge: "maintenance",
  },
  {
    title: "Reports",
    url: "/reports",
    activePaths: ["/reports"],
    icon: "reports",
    color: "#2788ff",
  },
  {
    title: "Billing",
    url: "/billing",
    activePaths: ["/billing"],
    icon: "billing",
    color: "#18d58f",
  },
  {
    title: "Settings",
    url: "/settings",
    activePaths: ["/settings"],
    icon: "settings",
    color: "#f3f7fb",
  },
] as const satisfies readonly NavItem[];

const groups = [
  { label: "Operations", items: ["Overview", "Live Tracking", "Trips", "Geofences"] },
  { label: "Fleet", items: ["Vehicles", "Drivers", "Fuel", "Maintenance"] },
  { label: "Business", items: ["Alerts", "Reports", "Billing", "Settings"] },
] as const;

const normalizePath = (pathname: string) => {
  const withoutQuery = pathname.split(/[?#]/, 1)[0] || "/";
  return withoutQuery.length > 1 ? withoutQuery.replace(/\/+$/, "") : withoutQuery;
};

export function isNavItemActive(pathname: string, item: Pick<NavItem, "activePaths">) {
  const currentPath = normalizePath(pathname);

  return item.activePaths.some((activePath) =>
    activePath === "/"
      ? currentPath === "/"
      : currentPath === activePath || currentPath.startsWith(`${activePath}/`),
  );
}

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
  const { vehicles, alerts, maintenance } = useFleet();

  const fleetStatus = {
    total: vehicles.length,
    moving: vehicles.filter((vehicle) => vehicle.status === "moving").length,
    parked: vehicles.filter((vehicle) => vehicle.status === "parked").length,
    offline: vehicles.filter((vehicle) => vehicle.status === "offline").length,
    alerts: alerts.filter((alert) => alert.severity === "critical" && !alert.acknowledged)
      .length,
    maintenance: maintenance.filter(
      (record) => record.status === "Upcoming" || record.status === "Overdue",
    ).length,
  };

  const renderItem = (title: string) => {
    const item = navItems.find((candidate) => candidate.title === title)!;
    const active = isNavItemActive(pathname, item);
    const badgeValue = item.badge ? fleetStatus[item.badge] : undefined;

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
        {badgeValue ? (
          <strong
            className={cn(
              "fleet-nav-badge",
              item.title === "Alerts" ? "is-critical" : "is-warning",
            )}
          >
            {badgeValue}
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

  const movingPercent = fleetStatus.total
    ? (fleetStatus.moving / fleetStatus.total) * 100
    : 0;
  const parkedPercent = fleetStatus.total
    ? (fleetStatus.parked / fleetStatus.total) * 100
    : 0;
  const offlinePercent = fleetStatus.total
    ? (fleetStatus.offline / fleetStatus.total) * 100
    : 0;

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
          <strong>{fleetStatus.total}</strong>
        </div>
        <div
          className="fleet-status-bar"
          aria-label={`${fleetStatus.moving} moving, ${fleetStatus.parked} parked, ${fleetStatus.offline} offline`}
        >
          <i className="is-moving" style={{ width: `${movingPercent}%` }} />
          <i className="is-parked" style={{ width: `${parkedPercent}%` }} />
          <i className="is-offline" style={{ width: `${offlinePercent}%` }} />
          <i className="is-unknown" />
        </div>
        <div className="fleet-status-legend">
          <span>
            <i className="fleet-dot is-moving" />
            {fleetStatus.moving} moving
          </span>
          <span>
            <i className="fleet-dot is-parked" />
            {fleetStatus.parked} parked
          </span>
          <span>
            <i className="fleet-dot is-offline" />
            {fleetStatus.offline} offline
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
