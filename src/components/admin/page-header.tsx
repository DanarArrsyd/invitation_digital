import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

/**
 * The bar on top of every admin page: menu button, title and page actions.
 * It spans the shell's padding, so render it as the page's first element.
 */
export function PageHeader({
  title,
  description,
  back,
  actions,
  className,
}: {
  title: ReactNode;
  /** A few words of context; hidden on phones. */
  description?: ReactNode;
  back?: { href: string; label: string };
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn(
      "sticky top-0 z-20 -mx-4 -mt-4 flex min-h-14 items-center gap-2 border-b border-border bg-card px-4 py-1.5 sm:-mx-6 sm:-mt-5 sm:px-6",
      className,
    )}>
      <SidebarTrigger aria-label="Buka atau tutup menu" className="-ml-2 size-11 shrink-0 md:size-9" />
      {back ? (
        <Link
          href={back.href}
          aria-label={back.label}
          className="flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring md:size-9"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
        </Link>
      ) : null}
      <div className="flex min-w-0 flex-1 items-baseline gap-2.5">
        <h1 className="truncate text-base font-semibold tracking-[-0.02em] text-foreground sm:text-lg">{title}</h1>
        {description ? <p className="hidden min-w-0 truncate text-sm text-muted-foreground md:block">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  );
}
