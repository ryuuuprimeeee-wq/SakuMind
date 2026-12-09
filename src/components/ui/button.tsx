import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.985]",
  {
    variants: {
      variant: {
        primary:
          "bg-linear-to-b from-violet-500 to-violet-700 text-white shadow-[0_1px_0_0_rgba(255,255,255,0.18)_inset,0_8px_24px_-10px_rgba(139,92,246,0.8)] hover:from-violet-400 hover:to-violet-600",
        secondary:
          "border border-white/10 bg-white/[0.055] text-ink shadow-[0_1px_0_0_rgba(255,255,255,0.06)_inset] hover:border-white/15 hover:bg-white/[0.09]",
        outline:
          "border border-white/12 bg-transparent text-ink hover:border-white/20 hover:bg-white/[0.05]",
        ghost: "text-muted hover:bg-white/[0.06] hover:text-ink",
        soft: "border border-violet/25 bg-violet/12 text-violet-soft hover:border-violet/35 hover:bg-violet/18",
        destructive:
          "border border-red-500/20 bg-red-500/10 text-red-300 hover:bg-red-500/15",
        link: "h-auto rounded-none p-0 text-violet-soft underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 px-3.5 text-[13px]",
        md: "h-10 px-4",
        lg: "h-12 rounded-[14px] px-6 text-[15px]",
        icon: "size-10",
        "icon-sm": "size-9 rounded-[10px]",
        "icon-lg": "size-12 rounded-[14px]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

type ButtonProps = React.ComponentProps<"button"> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
