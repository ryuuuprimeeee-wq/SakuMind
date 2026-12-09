import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "w-full resize-none rounded-xl border border-white/10 bg-white/[0.035] px-3.5 py-3 text-sm leading-relaxed text-ink shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset] transition-colors placeholder:text-faint hover:border-white/15 focus:border-violet/50 focus:bg-white/[0.05] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
