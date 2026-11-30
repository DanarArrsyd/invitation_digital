import { ChevronRight, CircleCheck, Clock3, PencilLine, UserPlus } from "lucide-react";
import Link from "next/link";

import { daysUntil, formatDay } from "@/components/admin/format";
import type { AttentionItem } from "@/server/invitations/dashboard";

const REASONS = {
  expiring: { icon: Clock3, action: "Atur masa aktif", section: "publish", tone: "bg-[#f7e3dd] text-[#8a3324]" },
  draft: { icon: PencilLine, action: "Cek kesiapan", section: "publish", tone: "bg-[#f6efdc] text-[#6a5220]" },
  no_guests: { icon: UserPlus, action: "Tambah tamu", section: "guests", tone: "bg-[#e3ede0] text-[#24452b]" },
};

function describe({ reason, invitation }: AttentionItem): string {
  if (reason === "expiring" && invitation.expiresAt) {
    return `Berakhir ${formatDay(invitation.expiresAt)} · ${daysUntil(invitation.expiresAt)} hari lagi`;
  }
  if (reason === "draft") return "Draf belum diterbitkan";
  return "Belum ada link personal untuk tamu";
}

export function AttentionList({ items }: { items: AttentionItem[] }) {
  return (
    <section aria-labelledby="attention-heading" className="min-w-0 rounded-xl border bg-card">
      <h2 id="attention-heading" className="border-b px-4 py-4 text-base font-semibold">
        Perlu ditindaklanjuti
      </h2>

      {items.length === 0 ? (
        <p className="flex items-center gap-2.5 px-4 py-4 text-sm text-muted-foreground">
          <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-[#3f6b47]" />
          Belum ada undangan yang perlu ditindaklanjuti.
        </p>
      ) : (
        <ul className="divide-y px-2 py-1">
          {items.map((item) => {
            const { icon: Icon, action, section, tone } = REASONS[item.reason];
            return (
              <li key={item.invitation.id}>
                <Link
                  href={`/admin/invitations/${item.invitation.id}/${section}`}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2.5 rounded-md px-2 py-3 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-[-2px]"
                >
                  <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${tone}`}>
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <div className="min-w-0 text-sm">
                    <p className="truncate font-medium" title={item.invitation.title}>{item.invitation.title}</p>
                    <p className="text-muted-foreground">{describe(item)}</p>
                    <p className="mt-1 text-xs font-semibold text-primary">{action}</p>
                  </div>
                  <ChevronRight aria-hidden="true" className="mt-2 size-4 text-muted-foreground" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
