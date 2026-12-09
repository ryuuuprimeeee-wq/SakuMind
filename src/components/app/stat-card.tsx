import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type StatCardProps = {
  label: string;
  value: string;
  hint: string;
  trend?: { value: string; direction: "up" | "down" };
  icon: LucideIcon;
  iconClassName?: string;
};

export function StatCard({
  label,
  value,
  hint,
  trend,
  icon: Icon,
  iconClassName,
}: StatCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-surface/70 p-4 transition-colors hover:border-white/[0.13] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11.5px] font-medium text-muted">{label}</p>
        <span
          className={cn(
            "flex size-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-muted transition-colors group-hover:text-ink",
            iconClassName,
          )}
        >
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-[26px] leading-none font-semibold tracking-[-0.04em] text-ink tabular-nums">
        {value}
      </p>
      <div className="mt-2.5 flex items-center gap-1.5">
        {trend ? (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-medium",
              trend.direction === "up"
                ? "bg-emerald-400/10 text-emerald-300"
                : "bg-red-400/10 text-red-300",
            )}
          >
            {trend.direction === "up" ? (
              <ArrowUpRight className="size-2.5" />
            ) : (
              <ArrowDownRight className="size-2.5" />
            )}
            {trend.value}
          </span>
        ) : null}
        <span className="text-[10.5px] text-faint">{hint}</span>
      </div>
    </div>
  );
}
