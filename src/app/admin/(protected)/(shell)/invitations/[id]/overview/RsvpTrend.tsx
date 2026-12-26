const dayLabel = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("id-ID", { day: "numeric", month: "short", timeZone: "UTC" });

/** RSVPs per day: columns to scan, a table for screen readers. */
export function RsvpTrend({ days }: { days: { date: string; count: number }[] }) {
  const max = Math.max(...days.map(({ count }) => count));
  if (max === 0) {
    return <p className="px-4 py-8 text-center text-sm text-muted-foreground">Belum ada RSVP {days.length} hari ini.</p>;
  }
  const peak = days.findIndex(({ count }) => count === max);
  return (
    <div className="p-4">
      <div aria-hidden="true" className="flex h-28 items-end gap-1 border-b border-border pt-5">
        {days.map(({ date, count }, index) => (
          <div key={date} className="group relative flex h-full flex-1 items-end justify-center">
            <span
              className="w-full max-w-6 rounded-t-[4px] bg-[#2a7a4b] group-hover:bg-[#1f5c38]"
              style={{ height: `${(count / max) * 100}%` }}
            />
            {index === peak ? <span className="absolute -top-5 text-xs font-semibold tabular-nums group-hover:invisible">{count}</span> : null}
            <span className="pointer-events-none absolute -top-6 z-10 hidden rounded-md bg-primary px-2 py-0.5 text-xs whitespace-nowrap text-primary-foreground group-hover:block group-first:left-0 group-last:right-0">
              {dayLabel(date)}: {count}
            </span>
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="mt-1.5 flex justify-between text-xs text-muted-foreground">
        <span>{dayLabel(days[0].date)}</span>
        <span>Hari ini</span>
      </div>
      <table className="sr-only">
        <caption>RSVP per hari</caption>
        <thead><tr><th scope="col">Tanggal</th><th scope="col">RSVP</th></tr></thead>
        <tbody>{days.map(({ date, count }) => <tr key={date}><th scope="row">{dayLabel(date)}</th><td>{count}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
