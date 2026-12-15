import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Tool, ToolAccent } from "@/lib/data/tools";
import { cn } from "@/lib/utils";

export const toolAccentStyles: Record<ToolAccent, { tile: string; glow: string; hover: string; arrow: string }> = {
  violet: { tile: "bg-surface-2 text-accent border-line", glow: "", hover: "hover:border-line-strong", arrow: "group-hover:text-accent" },
  blue: { tile: "bg-surface-2 text-accent border-line", glow: "", hover: "hover:border-line-strong", arrow: "group-hover:text-accent" },
  cyan: { tile: "bg-surface-2 text-accent border-line", glow: "", hover: "hover:border-line-strong", arrow: "group-hover:text-accent" },
  emerald: { tile: "bg-surface-2 text-accent border-line", glow: "", hover: "hover:border-line-strong", arrow: "group-hover:text-accent" },
  amber: { tile: "bg-surface-2 text-accent border-line", glow: "", hover: "hover:border-line-strong", arrow: "group-hover:text-accent" },
  rose: { tile: "bg-surface-2 text-accent border-line", glow: "", hover: "hover:border-line-strong", arrow: "group-hover:text-accent" },
  indigo: { tile: "bg-surface-2 text-accent border-line", glow: "", hover: "hover:border-line-strong", arrow: "group-hover:text-accent" },
};

type ToolCardProps = {
  tool: Tool;
  compact?: boolean;
  onOpen?: (tool: Tool) => void;
  className?: string;
};

export function ToolCard({ tool, compact = false, onOpen, className }: ToolCardProps) {
  const content = (
    <>
      <div className="flex items-start justify-between">
        <span className="flex size-10 items-center justify-center rounded-lg border border-line bg-surface-2 text-muted">
          <tool.icon className="size-[18px]" strokeWidth={1.5} />
        </span>
        <span className="flex items-center gap-2">
          {tool.badge ? (
            <span className="rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[10px] font-medium text-muted">
              {tool.badge}
            </span>
          ) : null}
          <ArrowUpRight className="size-4 text-faint transition-colors group-hover:text-accent" />
        </span>
      </div>

      <div className="mt-4">
        <h3 className="text-sm font-semibold tracking-tight text-ink">{tool.name}</h3>
        <p className="mt-1 text-sm leading-6 text-muted">{tool.tagline}</p>
        {!compact ? <p className="mt-3 line-clamp-2 text-sm leading-6 text-faint">{tool.description}</p> : null}
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-line pt-3">
        <span className="text-[11px] font-medium tracking-wide text-faint uppercase">{tool.category}</span>
        <span className="ml-auto text-sm font-medium text-muted transition-colors group-hover:text-ink">Buka</span>
      </div>
    </>
  );

  const classes = cn(
    "group flex flex-col rounded-lg border border-line bg-surface p-4 transition-colors hover:border-line-strong hover:bg-canvas",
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
    <Link href={`/tools/${tool.slug}`} className={classes}>
      {content}
    </Link>
  );
}
