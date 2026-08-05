import { cn } from "@/lib/utils";

export type StripKey = "all" | "moving" | "parked" | "offline" | "critical";

export function StatusStrip({
  counts,
  active,
  onSelect,
}: {
  counts: Record<StripKey, number>;
  active: StripKey;
  onSelect: (k: StripKey) => void;
}) {
  const segs: Array<{ key: StripKey; label: string; sub: string; color: string; grow: string }> = [
    {
      key: "all",
      label: "Total fleet",
      sub: "tracked units",
      color: "text-foreground",
      grow: "basis-[16%]",
    },
    {
      key: "moving",
      label: "Moving",
      sub: "on route now",
      color: "text-success",
      grow: "basis-[34%]",
    },
    { key: "parked", label: "Parked", sub: "stationary", color: "text-route", grow: "basis-[20%]" },
    {
      key: "offline",
      label: "Offline",
      sub: "no signal",
      color: "text-muted-foreground",
      grow: "basis-[16%]",
    },
    {
      key: "critical",
      label: "Critical",
      sub: "needs action",
      color: "text-critical",
      grow: "basis-[14%]",
    },
  ];

  return (
    <div className="panel flex flex-col divide-y divide-border overflow-hidden sm:flex-row sm:divide-x sm:divide-y-0">
      {segs.map((s) => {
        const on = active === s.key;
        const dominant = s.key === "moving";
        return (
          <button
            key={s.key}
            type="button"
            onClick={() => onSelect(on && s.key !== "all" ? "all" : s.key)}
            aria-pressed={on}
            className={cn(
              "group relative flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left transition-colors sm:flex-none",
              s.grow,
              on ? "bg-accent/70" : "hover:bg-accent/35",
              dominant && "bg-success-soft/45",
              dominant && on && "bg-success-soft/80",
            )}
          >
            <span
              className={cn(
                "absolute inset-x-0 top-0 h-0.5 transition-opacity",
                on ? "opacity-100" : "opacity-0",
                s.key === "moving"
                  ? "bg-success"
                  : s.key === "parked"
                    ? "bg-route"
                    : s.key === "critical"
                      ? "bg-critical"
                      : "bg-foreground/50",
              )}
            />
            <span
              className={cn(
                "figure-num shrink-0 font-semibold",
                dominant ? "text-[2.1rem] leading-none" : "text-2xl leading-none",
                s.color,
              )}
            >
              {counts[s.key]}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[12.5px] font-semibold text-foreground">
                {s.label}
              </span>
              <span className="block truncate text-[11px] text-muted-foreground">{s.sub}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
