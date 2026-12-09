import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Tool, ToolAccent } from "@/lib/data/tools";
import { cn } from "@/lib/utils";

export const toolAccentStyles: Record<
  ToolAccent,
  { tile: string; glow: string; hover: string; arrow: string }
> = {
  violet: {
    tile: "border-violet/25 bg-violet/12 text-violet-soft",
    glow: "from-violet/[0.14]",
    hover: "hover:border-violet/30",
    arrow: "group-hover:text-violet-soft",
  },
  blue: {
    tile: "border-blue/25 bg-blue/12 text-blue-soft",
    glow: "from-blue/[0.14]",
    hover: "hover:border-blue/30",
    arrow: "group-hover:text-blue-soft",
  },
  cyan: {
    tile: "border-cyan-400/25 bg-cyan-400/10 text-cyan-300",
    glow: "from-cyan-400/[0.12]",
    hover: "hover:border-cyan-400/30",
    arrow: "group-hover:text-cyan-300",
  },
  emerald: {
    tile: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
    glow: "from-emerald-400/[0.12]",
    hover: "hover:border-emerald-400/30",
    arrow: "group-hover:text-emerald-300",
  },
  amber: {
    tile: "border-amber-400/25 bg-amber-400/10 text-amber-300",
    glow: "from-amber-400/[0.12]",
    hover: "hover:border-amber-400/30",
    arrow: "group-hover:text-amber-300",
  },
  rose: {
    tile: "border-rose-400/25 bg-rose-400/10 text-rose-300",
    glow: "from-rose-400/[0.12]",
    hover: "hover:border-rose-400/30",
    arrow: "group-hover:text-rose-300",
  },
  indigo: {
    tile: "border-indigo-400/25 bg-indigo-400/10 text-indigo-300",
    glow: "from-indigo-400/[0.12]",
    hover: "hover:border-indigo-400/30",
    arrow: "group-hover:text-indigo-300",
  },
};

type ToolCardProps = {
  tool: Tool;
  compact?: boolean;
  onOpen?: (tool: Tool) => void;
  className?: string;
};

export function ToolCard({ tool, compact = false, onOpen, className }: ToolCardProps) {
  const styles = toolAccentStyles[tool.accent];

  const content = (
    <>
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100",
          styles.glow,
        )}
      />
      <div className="relative flex items-start justify-between">
        <span
          className={cn(
            "flex size-10 items-center justify-center rounded-xl border shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
            styles.tile,
          )}
        >
          <tool.icon className="size-[18px]" />
        </span>
        <span className="flex items-center gap-2">
          {tool.badge ? (
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[9.5px] font-medium tracking-wide text-muted">
              {tool.badge}
            </span>
          ) : null}
          <ArrowUpRight
            className={cn(
              "size-4 text-faint/60 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
              styles.arrow,
            )}
          />
        </span>
      </div>

      <div className="relative mt-4">
        <h3 className="text-[14.5px] font-semibold tracking-tight text-ink">{tool.name}</h3>
        <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{tool.tagline}</p>
        {!compact ? (
          <p className="mt-3 line-clamp-2 text-[12px] leading-relaxed text-faint">
            {tool.description}
          </p>
        ) : null}
      </div>

      <div className="relative mt-4 flex items-center gap-2 border-t border-white/[0.06] pt-3">
        <span className="text-[10px] font-medium tracking-[0.1em] text-faint uppercase">
          {tool.category}
        </span>
        <span className="ml-auto text-[11px] font-medium text-faint transition-colors group-hover:text-ink">
          Buka
        </span>
      </div>
    </>
  );

  const classes = cn(
    "group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-surface/80 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:bg-surface-2/90 hover:shadow-[0_20px_50px_-24px_rgba(0,0,0,0.9)]",
    styles.hover,
    className,
  );

  if (onOpen) {
    return (
      <button type="button" onClick={() => onOpen(tool)} className={cn(classes, "text-left")}>
        {content}
      </button>
    );
  }

  return (
    <Link href="/tools" className={classes}>
      {content}
    </Link>
  );
}
