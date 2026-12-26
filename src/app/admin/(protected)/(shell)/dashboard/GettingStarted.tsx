import { Box } from "@/components/admin/box";

const STEPS = [
  { title: "Buat undangan", body: "Pilih acara dan tema." },
  { title: "Lengkapi isi", body: "Isi data, foto, dan tamu." },
  { title: "Terbitkan", body: "Cek, lalu kirim link." },
] as const;

export function GettingStarted() {
  return (
    <Box id="start-heading" title="Mulai di sini">
      <ol className="grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex items-start gap-3 px-4 py-4 text-sm">
            <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-md bg-secondary text-xs font-semibold text-secondary-foreground">
              {index + 1}
            </span>
            <div>
              <p className="font-semibold">{step.title}</p>
              <p className="text-muted-foreground">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Box>
  );
}
