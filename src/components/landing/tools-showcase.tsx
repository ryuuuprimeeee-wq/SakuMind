import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { tools } from "@/lib/data/tools";

export function ToolsSection() {
  return (
    <section id="alat" className="border-b border-line bg-surface py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-accent">Alat AI</p>
          <h2 className="mt-3 text-[30px] font-semibold leading-[1.15] tracking-[-0.03em] text-ink sm:text-[38px]">
            Delapan alat untuk tugas yang berbeda.
          </h2>
          <p className="mt-4 text-base leading-7 text-muted">
            Pilih alat sesuai kebutuhan. Setiap alat sudah punya format dan contoh, jadi Anda tidak perlu mulai dari prompt kosong.
          </p>
        </div>

        <div className="mt-10 overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-surface-2 text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Alat</th>
                <th className="px-4 py-3 font-medium">Kegunaan</th>
                <th className="px-4 py-3 font-medium">Kategori</th>
                <th className="px-4 py-3 font-medium"><span className="sr-only">Aksi</span></th>
              </tr>
            </thead>
            <tbody>
              {tools.map((tool) => (
                <tr key={tool.slug} className="border-t border-line align-top">
                  <td className="px-4 py-4">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md border border-line bg-surface-2 text-muted">
                        <tool.icon className="size-4" strokeWidth={1.5} />
                      </span>
                      <div>
                        <p className="font-medium text-ink">{tool.name}</p>
                        <p className="mt-1 text-xs text-faint sm:hidden">{tool.tagline}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-muted">{tool.tagline}</td>
                  <td className="px-4 py-4 text-muted">{tool.category}</td>
                  <td className="px-4 py-4">
                    <Link
                      href={`/tools/${tool.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-ink"
                    >
                      Buka
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
