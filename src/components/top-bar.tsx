import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Search,
  Sun,
  UserRound,
  Building2,
  LifeBuoy,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SidebarNav } from "@/components/app-sidebar";
import { SeverityPill } from "@/components/status-pill";
import { useTheme } from "@/components/theme-provider";
import { alerts, organisations, vehicleLabel } from "@/lib/mock-data";
import { toast } from "sonner";

export function TopBar({
  onToggleSidebar,
}: {
  onToggleSidebar?: () => void;
}) {
  const [org, setOrg] = useState(organisations[0]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const unread = alerts.filter((a) => !a.acknowledged).length;

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-border bg-card/85 px-3 backdrop-blur md:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="hidden lg:inline-flex"
        aria-label="Toggle sidebar"
        title="Toggle sidebar"
        onClick={onToggleSidebar}
      >
        <Menu className="size-5" />
      </Button>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation">
            <Menu className="size-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 border-sidebar-border bg-sidebar p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarNav collapsed={false} onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="hidden max-w-56 gap-2 md:inline-flex">
            <Building2 className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate">{org.name}</span>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel>Organisations</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {organisations.map((o) => (
            <DropdownMenuItem
              key={o.id}
              onClick={() => {
                setOrg(o);
                toast.success(`Switched to ${o.name}`);
              }}
            >
              <div className="min-w-0">
                <p className="truncate text-sm">{o.name}</p>
                <p className="text-xs text-muted-foreground">
                  {o.plan} · {o.vehicles} vehicles
                </p>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <form
        className="relative min-w-0 flex-1"
        onSubmit={(e) => {
          e.preventDefault();
          if (query.trim()) {
            navigate({ to: "/vehicles", search: { q: query.trim() } });
          }
        }}
      >
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search registration, driver, geofence or trip…"
          aria-label="Search fleet"
          className="h-10 pl-9"
        />
        <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground xl:block">
          Ctrl K
        </kbd>
      </form>

      <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={toggle}>
        {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
      </Button>

      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            aria-label={`${unread} unread notifications`}
          >
            <Bell className="size-5" />
            {unread ? (
              <span className="absolute top-1.5 right-1.5 grid size-4 place-items-center rounded-full bg-critical text-[9px] font-semibold text-critical-foreground">
                {unread}
              </span>
            ) : null}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-90 p-0">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="text-sm font-semibold">Notifications</p>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={() => toast("All alerts marked as read")}
            >
              Mark all read
            </Button>
          </div>
          <div className="max-h-80 divide-y divide-border overflow-y-auto">
            {alerts.slice(0, 6).map((a) => (
              <div key={a.id} className="px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-medium">{a.type}</p>
                  <SeverityPill severity={a.severity} />
                </div>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {vehicleLabel(a.vehicleId)} · {a.detail}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {a.time} · {a.location}
                </p>
              </div>
            ))}
          </div>
          <div className="border-t border-border p-2">
            <Button
              variant="ghost"
              className="w-full text-sm"
              onClick={() => navigate({ to: "/alerts" })}
            >
              View all alerts
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="gap-2 px-1.5 sm:px-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              JO
            </span>
            <span className="hidden min-w-0 text-left sm:block">
              <span className="block truncate text-sm font-medium">Joseph Ombati</span>
              <span className="block truncate text-[11px] text-muted-foreground">
                Operations Manager
              </span>
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>My account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => navigate({ to: "/settings" })}>
            <UserRound className="size-4" /> Profile
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate({ to: "/settings" })}>
            <SlidersHorizontal className="size-4" /> Preferences
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => toast("Support request opened — our team will call you back.")}
          >
            <LifeBuoy className="size-4" /> Support
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => toast("Signed out of the demo workspace")}>
            <LogOut className="size-4" /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
