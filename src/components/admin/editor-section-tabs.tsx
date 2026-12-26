"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

import { EDITOR_SECTIONS } from "./editor-sections";

/** Every section of one invitation, pinned under the page header at all sizes. */
export function EditorSectionTabs({ invitationId, missing }: { invitationId: string; missing: string[] }) {
  const pathname = usePathname();
  const activeRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [pathname]);

  return (
    <nav
      aria-label="Bagian undangan"
      className="sticky top-14 z-10 -mx-4 -mt-4 overflow-x-auto border-b border-border bg-card px-2 [scrollbar-width:none] sm:-mx-6 sm:-mt-5 sm:px-4"
    >
      <ul className="flex w-max">
        {EDITOR_SECTIONS.map(({ slug, label }) => {
          const href = `/admin/invitations/${invitationId}/${slug}`;
          const isActive = pathname === href;
          return (
            <li key={slug}>
              <Link
                ref={isActive ? activeRef : undefined}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex h-11 items-center gap-1.5 border-b-2 border-transparent px-2.5 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                  isActive && "border-primary font-semibold text-foreground",
                )}
              >
                {label}
                {missing.includes(slug) ? (
                  <>
                    <span aria-hidden="true" title="Belum lengkap" className="size-1.5 rounded-full bg-[var(--tr-brass)]" />
                    <span className="sr-only">, belum lengkap</span>
                  </>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
