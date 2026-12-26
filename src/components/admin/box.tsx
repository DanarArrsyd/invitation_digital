import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** A titled surface for lists, tables and summaries. */
export function Box({
  id,
  title,
  action,
  children,
  className,
}: {
  id: string;
  title: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section aria-labelledby={id} className={cn("min-w-0 overflow-hidden rounded-xl border border-border bg-card", className)}>
      <div className="flex min-h-11 items-center justify-between gap-3 border-b border-border px-4 py-1.5">
        <h2 id={id} className="truncate text-sm font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export const boxLink = "inline-flex min-h-8 shrink-0 items-center rounded-sm text-sm font-medium underline decoration-border underline-offset-4 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-ring";
