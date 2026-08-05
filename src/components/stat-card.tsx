import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type Tone = "neutral" | "success" | "warning" | "critical" | "info";

const toneRing: Record<Tone, string> = {
  neutral: "bg-secondary text-secondary-foreground",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  critical: "bg-critical-soft text-critical",
  info: "bg-info-soft text-info",
};

export function StatCard({
  label,
  value,
  unit,
  icon: Icon,
  tone = "neutral",
  hint,
  delta,
  className,
}: {
  label: string;
  value: string | number;
  unit?: string;
  icon?: LucideIcon;
  tone?: Tone;
  hint?: string;
  delta?: string;
  className?: string;
}) {
  const body = (
    <div className={cn("stat-tile flex items-start gap-3 p-4", className)}>
      {Icon ? (
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", toneRing[tone])}>
          <Icon className="size-4.5" strokeWidth={2} />
        </span>
      ) : null}
      <div className="min-w-0">
        <p className="truncate text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        <p className="mt-1 flex items-baseline gap-1 text-2xl font-semibold text-foreground">
          {value}
          {unit ? <span className="text-sm font-medium text-muted-foreground">{unit}</span> : null}
        </p>
        {delta ? <p className="mt-0.5 text-xs text-muted-foreground">{delta}</p> : null}
      </div>
    </div>
  );

  if (!hint) return body;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          tabIndex={0}
          className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {body}
        </div>
      </TooltipTrigger>
      <TooltipContent>{hint}</TooltipContent>
    </Tooltip>
  );
}
