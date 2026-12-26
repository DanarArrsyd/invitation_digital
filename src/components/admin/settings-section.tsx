import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** One group of settings: a heading with a few words of help, then its panels. */
export function SettingsSection({
  id,
  title,
  description,
  children,
  className,
}: {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const headingId = id ? `${id}-heading` : undefined;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn(
        "flex scroll-mt-28 flex-col gap-3 [:is(section,form)+&]:mt-6",
        className,
      )}
    >
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <h2 id={headingId} className="text-sm font-semibold text-foreground">
          {title}
        </h2>
        {description ? (
          <div className="text-sm text-muted-foreground">{description}</div>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col gap-3">{children}</div>
    </section>
  );
}

/** The surface that holds a form's fields; field columns follow its own width. */
export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("@container rounded-xl border border-border bg-card", className)}>
      {children}
    </div>
  );
}

export function PanelBody({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex flex-col gap-4 p-4", className)}>{children}</div>;
}

/** Two, then three columns as the panel widens; `@lg:col-span-2` makes a field wider. */
export function FieldGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid gap-4 @lg:grid-cols-2 @4xl:grid-cols-3", className)}>{children}</div>;
}

/**
 * Save row at the bottom of a panel. On phones it sticks to the bottom of
 * the screen while its form is in view, so Save never needs a scroll.
 */
export function PanelFooter({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-2 rounded-b-xl border-t border-border bg-muted/50 px-4 py-2.5 sm:static",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Title row for a panel that holds one item of a list (an event, a person, a gift). */
export function PanelHeader({
  index,
  title,
  meta,
  actions,
  className,
}: {
  index?: number;
  title: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3 border-b border-border px-4 py-2", className)}>
      {index !== undefined ? (
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-secondary font-mono text-xs font-medium text-secondary-foreground">
          {index}
        </span>
      ) : null}
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-semibold text-foreground">{title}</h3>
        {meta ? <p className="truncate text-xs text-muted-foreground">{meta}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
    </div>
  );
}

/** Usage against a package limit, e.g. "2 / 3 acara". */
export function UsageMeter({ used, limit, unit }: { used: number; limit: number; unit: string }) {
  const percent = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  return (
    <div className="flex w-40 flex-col gap-1">
      <span className="text-xs text-muted-foreground">
        <span className="font-semibold text-foreground tabular-nums">{used}</span> / {limit} {unit} terpakai
      </span>
      <span className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <span
          className={cn("block h-full rounded-full", used >= limit ? "bg-[var(--tr-brass)]" : "bg-[var(--tr-sage)]")}
          style={{ width: `${percent}%` }}
        />
      </span>
    </div>
  );
}
