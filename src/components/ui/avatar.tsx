import { cn } from "@/lib/utils";

type AvatarProps = {
  name: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  status?: "online" | "away" | "offline";
};

const sizes = {
  sm: "size-8 text-[11px]",
  md: "size-9 text-xs",
  lg: "size-11 text-sm",
};

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "SA";
}

export function Avatar({ name, className, size = "md", status }: AvatarProps) {
  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-full border border-white/15 bg-linear-to-br from-violet/80 to-blue/60 font-semibold text-white shadow-[0_2px_8px_rgba(0,0,0,0.4)]",
          sizes[size],
        )}
      >
        {initials(name)}
      </span>
      {status ? (
        <span
          className={cn(
            "absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-surface",
            status === "online" && "bg-emerald-400",
            status === "away" && "bg-amber-400",
            status === "offline" && "bg-zinc-500",
          )}
        />
      ) : null}
    </span>
  );
}
