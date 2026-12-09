import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  href?: string;
  showWordmark?: boolean;
};

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[11px] bg-linear-to-br from-violet-400 via-violet-600 to-blue-600 shadow-[0_2px_10px_-2px_rgba(139,92,246,0.7),inset_0_1px_0_rgba(255,255,255,0.35)] ring-1 ring-white/20",
        className,
      )}
      aria-hidden="true"
    >
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_15%,rgba(255,255,255,0.35),transparent_55%)]" />
      <svg viewBox="0 0 24 24" fill="none" className="relative size-5">
        <path
          d="M17 7.6h-6.4a2.6 2.6 0 0 0 0 5.2h3a2.6 2.6 0 0 1 0 5.2H7"
          stroke="white"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx="17.9" cy="5.4" r="1.25" fill="white" fillOpacity="0.95" />
      </svg>
    </span>
  );
}

export function Logo({ className, href = "/", showWordmark = true }: LogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-lg outline-offset-4",
        className,
      )}
      aria-label="SakuMind AI — beranda"
    >
      <LogoMark className="transition-transform duration-300 group-hover:scale-[1.04]" />
      {showWordmark ? (
        <span className="text-[16.5px] font-semibold tracking-[-0.035em] text-ink">
          SakuMind<span className="text-gradient-violet"> AI</span>
        </span>
      ) : null}
    </Link>
  );
}
