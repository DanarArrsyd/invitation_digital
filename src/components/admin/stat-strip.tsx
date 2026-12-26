import { cn } from "@/lib/utils";

const number = new Intl.NumberFormat("id-ID");

/** Figures in one row, one label each. */
export function StatStrip({
  label,
  stats,
}: {
  label: string;
  stats: { label: string; value: number; note?: string }[];
}) {
  return (
    <dl aria-label={label} className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:flex">
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          className={cn("min-w-0 flex-1 bg-card px-4 py-3", index === stats.length - 1 && stats.length % 2 === 1 && "col-span-2")}
        >
          <dt className="truncate text-xs text-muted-foreground">{stat.label}</dt>
          <dd className="mt-0.5 flex items-baseline gap-1.5 text-xl font-semibold tracking-[-0.02em] tabular-nums">
            {number.format(stat.value)}
            {stat.note ? <span className="truncate text-xs font-medium tracking-normal text-muted-foreground">{stat.note}</span> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}
