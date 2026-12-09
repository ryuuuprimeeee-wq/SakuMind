import { cn } from "@/lib/utils";

export function Input({ className, type = "text", ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "h-11 w-full rounded-xl border border-white/10 bg-white/[0.035] px-3.5 text-sm text-ink shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset] transition-colors placeholder:text-faint hover:border-white/15 focus:border-violet/50 focus:bg-white/[0.05] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
