import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      <p
        className={cn(
          "mb-3 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[10.5px] font-medium tracking-[0.14em] text-muted uppercase",
        )}
      >
        <span className="size-1 rounded-full bg-violet-soft shadow-[0_0_8px_rgba(179,157,255,0.9)]" />
        {eyebrow}
      </p>
      <h2 className="text-balance text-[28px] leading-[1.12] font-semibold tracking-[-0.035em] text-ink sm:text-[38px]">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-pretty text-[14.5px] leading-relaxed text-muted sm:text-[15px]">
          {description}
        </p>
      ) : null}
    </div>
  );
}
