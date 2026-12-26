"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";

import { FORM_SECTIONS } from "./editor-sections";

/** Puts `aside` next to form sections on wide screens; other sections use the full width. */
export function EditorFrame({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  const segment = useSelectedLayoutSegment();
  if (!segment || !FORM_SECTIONS.has(segment)) return <>{children}</>;
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="min-w-0">{children}</div>
      <div className="sticky top-[7.75rem] hidden xl:block">{aside}</div>
    </div>
  );
}
