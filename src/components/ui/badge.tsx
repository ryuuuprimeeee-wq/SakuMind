import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
  {
    variants: {
      variant: {
        default: "border-violet/25 bg-violet/12 text-violet-soft",
        blue: "border-blue/25 bg-blue/12 text-blue-soft",
        neutral: "border-white/10 bg-white/[0.05] text-muted",
        outline: "border-white/12 bg-transparent text-muted",
        success: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { dot?: boolean };

export function Badge({ className, variant, dot = false, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot ? (
        <span className="size-1.5 rounded-full bg-current shadow-[0_0_8px_currentColor]" />
      ) : null}
      {children}
    </span>
  );
}
