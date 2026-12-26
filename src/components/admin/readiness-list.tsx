import { CircleAlert, CircleCheck, CircleDashed } from "lucide-react";
import Link from "next/link";

import type { ReadinessItem } from "@/lib/invitations/readiness";
import { cn } from "@/lib/utils";

import { Box, boxLink } from "./box";

export function ReadinessList({ id, invitationId, items }: { id: string; invitationId: string; items: ReadinessItem[] }) {
  const done = items.filter((item) => item.done).length;
  return (
    <Box id={id} title="Kesiapan" action={<span className="text-xs text-muted-foreground tabular-nums">{done}/{items.length}</span>}>
      <ul className="divide-y divide-border">
        {items.map((item) => {
          const Icon = item.done ? CircleCheck : item.level === "required" ? CircleAlert : CircleDashed;
          return (
            <li key={item.key} className="flex min-h-10 items-center gap-2.5 px-4 py-1 text-sm">
              <Icon
                aria-hidden="true"
                className={cn("size-4 shrink-0", item.done ? "text-success" : item.level === "required" ? "text-destructive" : "text-muted-foreground")}
              />
              <span className="min-w-0 flex-1 truncate">
                {item.label}
                <span className="sr-only">{item.done ? ", lengkap" : item.level === "required" ? ", wajib diisi" : ", belum diisi"}</span>
              </span>
              {item.done ? null : (
                <Link href={`/admin/invitations/${invitationId}/${item.section}`} className={boxLink}>
                  Isi<span className="sr-only"> {item.label}</span>
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </Box>
  );
}
