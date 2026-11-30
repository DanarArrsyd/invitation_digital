import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Title row for top-level admin pages: heading, one-line context, page actions. */
export function PageHeader({
  title,
  description,
  actions,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4 sm:pb-5", className)}>
      <div className="min-w-0">
        <h1 className="text-2xl leading-tight font-semibold tracking-[-0.035em] sm:text-3xl text-balance text-foreground">{title}</h1>
        {description ? <p className="mt-1.5 max-w-[65ch] text-sm leading-6 text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
