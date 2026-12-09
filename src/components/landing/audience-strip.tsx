import { Briefcase, GraduationCap, School, Store, Users } from "lucide-react";

const audiences = [
  { name: "Pelajar", icon: School },
  { name: "Mahasiswa", icon: GraduationCap },
  { name: "Pekerja", icon: Briefcase },
  { name: "Pengusaha", icon: Store },
  { name: "Masyarakat umum", icon: Users },
];

export function AudienceStrip() {
  return (
    <section className="relative border-y border-white/[0.05] bg-white/[0.012] py-9">
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8">
        <p className="text-center text-[10px] font-medium tracking-[0.2em] text-faint/80 uppercase">
          Dibuat untuk kebutuhan nyata
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 sm:justify-between sm:gap-x-6">
          {audiences.map((audience) => (
            <div
              key={audience.name}
              className="flex items-center gap-2 text-muted/80 transition-colors hover:text-ink"
            >
              <audience.icon className="size-4 opacity-70" strokeWidth={1.6} />
              <span className="text-[12.5px] font-medium tracking-tight">{audience.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
