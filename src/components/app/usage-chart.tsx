import { TrendingDown, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type DayPoint = { label: string; credits: number };

type UsageChartProps = {
  days: DayPoint[];
  total: number;
  changePercent: number | null;
  distribution: { chatPct: number; toolsPct: number; otherPct: number };
};

function buildPath(points: Array<{ x: number; y: number }>) {
  if (points.length === 0) return "";
  return points
    .map((p, i) => {
      if (i === 0) return `M${p.x} ${p.y}`;
      const prev = points[i - 1];
      const cx = (prev.x + p.x) / 2;
      return `C${cx} ${prev.y} ${cx} ${p.y} ${p.x} ${p.y}`;
    })
    .join(" ");
}

export function UsageChart({ days, total, changePercent, distribution }: UsageChartProps) {
  const width = 640;
  const height = 200;
  const padX = 24;
  const padTop = 28;
  const padBottom = 28;
  const max = Math.max(1, ...days.map((d) => d.credits));
  const points = days.map((d, i) => {
    const x = padX + (i * (width - padX * 2)) / Math.max(1, days.length - 1);
    const y = padTop + (1 - d.credits / max) * (height - padTop - padBottom);
    return { x, y, label: d.label, credits: d.credits };
  });

  const linePath = buildPath(points);
  const areaPath = linePath ? `${linePath} L${points[points.length - 1].x} ${height - 10} L${points[0].x} ${height - 10} Z` : "";

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-white/[0.06] p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-[11.5px] font-medium text-muted">Penggunaan 7 hari terakhir</p>
          </div>
          <div className="mt-2 flex items-end gap-2">
            <span className="text-[28px] leading-none font-semibold tracking-[-0.04em] text-ink tabular-nums">
              {new Intl.NumberFormat("id-ID").format(total)}
            </span>
            <span className="mb-0.5 text-[11px] text-faint">kredit</span>
            {changePercent === null ? (
              <span className="mb-0.5 rounded-md bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-medium text-faint">—</span>
            ) : (
              <span className={cn("mb-0.5 inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-medium", changePercent >= 0 ? "bg-emerald-400/10 text-emerald-300" : "bg-red-400/10 text-red-300")}>
                {changePercent >= 0 ? <TrendingUp className="size-2.5" /> : <TrendingDown className="size-2.5" />}
                {Math.abs(changePercent)}%
              </span>
            )}
          </div>
          <p className="mt-1 text-[10px] text-faint">
            {changePercent === null ? "Perbandingan minggu lalu belum tersedia." : "Dibanding 7 hari sebelumnya."}
          </p>
        </div>
      </div>

      <div className="p-4 pb-3 sm:p-5">
        <div className="relative">
          <svg viewBox={`0 0 ${width} ${height}`} className="h-[168px] w-full sm:h-[188px]" role="img" aria-label="Grafik penggunaan tujuh hari terakhir">
            <defs>
              <linearGradient id="usageFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-violet)" stopOpacity="0.32" />
                <stop offset="55%" stopColor="var(--color-violet)" stopOpacity="0.08" />
                <stop offset="100%" stopColor="var(--color-violet)" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="usageLine" x1="0" y1="0" x2={width} y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="60%" stopColor="var(--color-violet-soft)" />
                <stop offset="100%" stopColor="var(--color-blue-soft)" />
              </linearGradient>
            </defs>

            {[40, 90, 140, 190].map((y) => (
              <line key={y} x1="16" y1={y} x2={width - 16} y2={y} stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 5" />
            ))}

            {areaPath ? <path d={areaPath} fill="url(#usageFill)" /> : null}
            {linePath ? <path d={linePath} fill="none" stroke="url(#usageLine)" strokeWidth="2.5" strokeLinecap="round" /> : null}
            {points.map((point, index) => (
              <g key={`${point.label}-${index}`}>
                {index === points.length - 1 ? (
                  <>
                    <circle cx={point.x} cy={point.y} r="9" fill="var(--color-blue-soft)" fillOpacity="0.12" />
                    <circle cx={point.x} cy={point.y} r="4" fill="var(--color-surface)" stroke="var(--color-blue-soft)" strokeWidth="2.5" />
                  </>
                ) : (
                  <circle cx={point.x} cy={point.y} r="2.5" fill="var(--color-violet)" fillOpacity="0.7" />
                )}
              </g>
            ))}
          </svg>
          <div className="mt-1 flex justify-between px-1 text-[9.5px] text-faint">
            {points.map((point, i) => (
              <span key={`${point.label}-${i}`}>{point.label}</span>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/[0.06] pt-4">
          {[
            { label: "Chat", value: `${distribution.chatPct}%`, pct: distribution.chatPct, color: "from-violet to-violet-soft" },
            { label: "Alat", value: `${distribution.toolsPct}%`, pct: distribution.toolsPct, color: "from-blue to-blue-soft" },
            { label: "Lainnya", value: `${distribution.otherPct}%`, pct: distribution.otherPct, color: "from-white/40 to-white/20" },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-faint">{item.label}</span>
                <span className="font-medium text-muted tabular-nums">{item.value}</span>
              </div>
              <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <div className={`h-full rounded-full bg-linear-to-r ${item.color}`} style={{ width: `${item.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
