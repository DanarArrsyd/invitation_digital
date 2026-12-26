import type { AttendanceSummary } from "@/lib/invitations/monitoring";

const number = new Intl.NumberFormat("id-ID");

/** Colours checked for colour-blind separation; every part also has a written label. */
const PARTS = [
  { key: "attending", label: "Hadir", color: "#2a7a4b" },
  { key: "notAttending", label: "Tidak hadir", color: "#c2851f" },
  { key: "pending", label: "Belum jawab", color: "#d3d6ca" },
] as const;

export function AttendanceBar({ summary }: { summary: AttendanceSummary }) {
  const total = summary.attending + summary.notAttending + summary.pending;
  const percent = (value: number) => (total > 0 ? Math.round((value / total) * 100) : 0);
  return (
    <div className="grid gap-3.5 p-4">
      <div aria-hidden="true" className="flex h-3 gap-0.5 overflow-hidden rounded-[4px] bg-card">
        {total === 0 ? <span className="flex-1 bg-muted" /> : PARTS.map(({ key, label, color }) => summary[key] > 0 ? (
          <span key={key} title={`${label}: ${summary[key]} (${percent(summary[key])}%)`} style={{ flexGrow: summary[key], backgroundColor: color }} className="min-w-1" />
        ) : null)}
      </div>
      <dl className="grid grid-cols-3 gap-3">
        {PARTS.map(({ key, label, color }) => (
          <div key={key} className="min-w-0">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-[2px]" style={{ backgroundColor: color }} />
              {label}
            </dt>
            <dd className="mt-0.5 text-lg font-semibold tracking-[-0.02em] tabular-nums">
              {number.format(summary[key])}
              <span className="ml-1.5 text-xs font-medium tracking-normal text-muted-foreground">{percent(summary[key])}%</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
