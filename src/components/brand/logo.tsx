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
        "flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-white",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-5">
        <path
          d="M7.5 8.25c0-1.1.9-2 2-2h5.75M16.5 15.75c0 1.1-.9 2-2 2H8.75M8 12h8"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M7.5 8.25c0 2.07 1.68 3.75 3.75 3.75M16.5 15.75c0-2.07-1.68-3.75-3.75-3.75"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function Logo({ className, href = "/", showWordmark = true }: LogoProps) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5 rounded-md outline-offset-4", className)}
      aria-label="SakuMind AI beranda"
    >
      <LogoMark className="transition-opacity duration-150 group-hover:opacity-90" />
      {showWordmark ? (
        <span className="text-[17px] font-semibold tracking-[-0.02em] text-ink">
          SakuMind <span className="text-muted">AI</span>
        </span>
      ) : null}
    </Link>
  );
}
