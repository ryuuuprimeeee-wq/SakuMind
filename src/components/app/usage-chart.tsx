import { MoreHorizontal, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";

const points = [
  { label: "Sen", x: 16, y: 132 },
  { label: "Sel", x: 116, y: 150 },
  { label: "Rab", x: 216, y: 108 },
  { label: "Kam", x: 316, y: 124 },
  { label: "Jum", x: 416, y: 78 },
  { label: "Sab", x: 516, y: 96 },
  { label: "Min", x: 616, y: 44 },
];

const linePath =
  "M16 132 C56 132 76 150 116 150 C156 150 176 108 216 108 C256 108 276 124 316 124 C356 124 376 78 416 78 C456 78 476 96 516 96 C556 96 576 44 616 44";
const areaPath = `${linePath} L616 190 L16 190 Z`;

export function UsageChart() {
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-white/[0.06] p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-[11.5px] font-medium text-muted">Penggunaan minggu ini</p>
            <span className="rounded border border-white/[0.08] px-1.5 py-0.5 text-[8.5px] text-faint">
              Data contoh
            </span>
          </div>
          <div className="mt-2 flex items-end gap-2">
            <span className="text-[28px] leading-none font-semibold tracking-[-0.04em] text-ink tabular-nums">
              312
            </span>
            <span className="mb-0.5 text-[11px] text-faint">kredit</span>
            <span className="mb-0.5 inline-flex items-center gap-0.5 rounded-md bg-emerald-400/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300">
              <TrendingUp className="size-2.5" />
              8,2%
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-white/[0.08] bg-white/[0.025] p-0.5">
            {["7h", "30h", "90h"].map((range, index) => (
              <span
                key={range}
                className={
                  index === 0
                    ? "rounded-md bg-white/[0.07] px-2.5 py-1 text-[10.5px] font-medium text-ink"
                    : "px-2.5 py-1 text-[10.5px] text-faint"
                }
              >
                {range}
              </span>
            ))}
          </div>
          <button
            type="button"
            className="flex size-8 items-center justify-center rounded-lg text-faint transition-colors hover:bg-white/[0.05] hover:text-ink"
            aria-label="Opsi grafik"
          >
            <MoreHorizontal className="size-4" />
          </button>
        </div>
      </div>

      <div className="p-4 pb-3 sm:p-5">
        <div className="relative">
          <svg
            viewBox="0 0 640 200"
            className="h-[168px] w-full sm:h-[188px]"
            role="img"
            aria-label="Grafik penggunaan tujuh hari terakhir"
          >
            <defs>
              <linearGradient id="usageFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.32" />
                <stop offset="55%" stopColor="#8b5cf6" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="usageLine" x1="0" y1="0" x2="640" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="60%" stopColor="#7c8cf8" />
                <stop offset="100%" stopColor="#60a5fa" />
              </linearGradient>
            </defs>

            {[40, 90, 140, 190].map((y) => (
              <line
                key={y}
                x1="16"
                y1={y}
                x2="624"
                y2={y}
                stroke="rgba(255,255,255,0.055)"
                strokeDasharray="3 5"
              />
            ))}

            <path d={areaPath} fill="url(#usageFill)" />
            <path
              d={linePath}
              fill="none"
              stroke="url(#usageLine)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {points.map((point, index) => (
              <g key={point.label}>
                {index === points.length - 1 ? (
                  <>
                    <circle cx={point.x} cy={point.y} r="9" fill="#60a5fa" fillOpacity="0.12" />
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="4"
                      fill="#0b0b11"
                      stroke="#7cb3ff"
                      strokeWidth="2.5"
                    />
                  </>
                ) : (
                  <circle cx={point.x} cy={point.y} r="2.5" fill="#8b5cf6" fillOpacity="0.7" />
                )}
              </g>
            ))}
          </svg>
          <div className="mt-1 flex justify-between px-1 text-[9.5px] text-faint">
            {points.map((point) => (
              <span key={point.label}>{point.label}</span>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/[0.06] pt-4">
          {[
            { label: "Chat", value: "62%", bar: "w-[62%]", color: "from-violet to-violet-soft" },
            { label: "Alat", value: "28%", bar: "w-[28%]", color: "from-blue to-blue-soft" },
            { label: "Lainnya", value: "10%", bar: "w-[10%]", color: "from-white/40 to-white/20" },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-faint">{item.label}</span>
                <span className="font-medium text-muted tabular-nums">{item.value}</span>
              </div>
              <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <div className={`h-full rounded-full bg-linear-to-r ${item.color} ${item.bar}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
