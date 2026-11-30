const STEPS = [
  {
    title: "Buat undangan",
    body: "Pilih jenis acara, tema, dan paket.",
  },
  {
    title: "Lengkapi isi undangan",
    body: "Isi data acara dan unggah foto. Cek hasilnya di pratinjau.",
  },
  {
    title: "Terbitkan dan bagikan",
    body: "Periksa kesiapan undangan, lalu kirim link personal ke setiap tamu.",
  },
] as const;

export function GettingStarted() {
  return (
    <section aria-labelledby="start-heading" className="min-w-0 rounded-2xl border bg-card">
      <h2 id="start-heading" className="border-b px-4 py-4 text-base font-semibold sm:px-5">
        Mulai dari undangan pertama
      </h2>
      <ol className="grid divide-y px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-0">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex items-start gap-3 py-4 sm:px-4 lg:px-5">
            <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-md bg-secondary text-sm font-semibold text-secondary-foreground">
              {index + 1}
            </span>
            <div>
              <p className="text-sm font-semibold">{step.title}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
