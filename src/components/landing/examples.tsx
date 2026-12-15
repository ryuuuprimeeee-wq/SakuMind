const examples = [
  {
    audience: "Mahasiswa",
    prompt: "Jelaskan metode penelitian kualitatif dengan bahasa sederhana, lalu beri contoh judul skripsi.",
    result:
      "Metode kualitatif adalah cara penelitian untuk memahami pengalaman, pandangan, atau proses secara mendalam. Data biasanya dikumpulkan lewat wawancara, observasi, atau dokumen.\n\nContoh judul: “Pengalaman Mahasiswa Tingkat Akhir dalam Mengelola Stres Saat Menyusun Skripsi”.",
  },
  {
    audience: "Pekerja",
    prompt: "Tulis balasan email yang sopan untuk menunda rapat besok karena ada jadwal mendadak.",
    result:
      "Selamat siang, Bu Rina.\n\nMohon maaf, saya perlu mengusulkan penjadwalan ulang rapat besok karena ada agenda mendadak yang tidak bisa saya geser. Apakah Bu Rina berkenan jika rapat dipindahkan ke Kamis pukul 10.00?\n\nTerima kasih atas pengertiannya.",
  },
  {
    audience: "Pelajar",
    prompt: "Buat 5 soal latihan tentang persamaan linear satu variabel beserta kunci jawabannya.",
    result:
      "1) 2x + 4 = 10 → x = 3\n2) 5x - 5 = 20 → x = 5\n3) 3x + 9 = 0 → x = -3\n4) x/2 + 3 = 7 → x = 8\n5) 7x = 35 → x = 5",
  },
];

export function ExamplesSection() {
  return (
    <section className="border-b border-line bg-surface py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-accent">Contoh penggunaan</p>
          <h2 className="mt-3 text-[30px] font-semibold leading-[1.15] tracking-[-0.03em] text-ink sm:text-[38px]">
            Contoh prompt dan hasil yang bisa Anda harapkan.
          </h2>
          <p className="mt-4 text-base leading-7 text-muted">
            Contoh di bawah menunjukkan jenis tugas yang bisa dibantu SakuMind AI. Hasil akhir tetap bisa Anda edit sesuai kebutuhan.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {examples.map((item) => (
            <article key={item.audience} className="rounded-lg border border-line bg-canvas p-5">
              <p className="text-xs font-medium tracking-wide text-accent uppercase">{item.audience}</p>
              <div className="mt-4">
                <p className="text-xs font-medium text-faint">Prompt</p>
                <p className="mt-2 text-sm leading-6 text-ink">{item.prompt}</p>
              </div>
              <div className="mt-4 border-t border-line pt-4">
                <p className="text-xs font-medium text-faint">Hasil</p>
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted">{item.result}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
