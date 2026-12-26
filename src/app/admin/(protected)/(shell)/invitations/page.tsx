import { ArrowDownWideNarrow, Plus, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/admin/empty-state";
import { PageHeader } from "@/components/admin/page-header";
import { SubmitButton } from "@/components/admin/submit-button";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { listPendingInvitationDeletions } from "@/server/invitations/deletion";
import {
  countInvitationsByStatus,
  listInvitations,
  type InvitationSort,
  type InvitationStatusCounts,
} from "@/server/invitations/queries";

import { INVITATION_LIST_COLUMNS, InvitationListRow } from "./InvitationListRow";
import { retryInvitationMediaCleanupAction } from "./actions";

export const metadata: Metadata = {
  title: "Undangan",
};

const STATUS_FILTERS = [
  { value: "all", label: "Semua" },
  { value: "draft", label: "Draf" },
  { value: "published", label: "Terbit" },
  { value: "expired", label: "Kedaluwarsa" },
  { value: "demo", label: "Demo" },
] as const satisfies readonly { value: keyof InvitationStatusCounts; label: string }[];

const SORTS = [
  { value: "recent", label: "Terbaru" },
  { value: "event", label: "Terdekat" },
] as const satisfies readonly { value: InvitationSort; label: string }[];

function listHref(status: string, search: string, sort: InvitationSort): string {
  const params = new URLSearchParams();
  if (status !== "all") params.set("status", status);
  if (search) params.set("q", search);
  if (sort !== "recent") params.set("sort", sort);
  const query = params.toString();
  return query ? `/admin/invitations?${query}` : "/admin/invitations";
}

export default async function InvitationsListPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; sort?: string; deleted?: string; cleanup?: string }>;
}) {
  const { status = "all", q = "", sort: sortParam, deleted, cleanup } = await searchParams;
  const search = q.trim();
  const sort: InvitationSort = sortParam === "event" ? "event" : "recent";
  const [invitations, counts, pendingDeletions] = await Promise.all([
    listInvitations(status, search, sort),
    countInvitationsByStatus(),
    listPendingInvitationDeletions(),
  ]);
  const isFiltered = status !== "all" || search !== "";

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <PageHeader
        title="Undangan"
        description={`${counts.published} terbit, ${counts.draft} draf`}
        actions={
          <Link href="/admin/invitations/new" className={cn(buttonVariants(), "h-11 md:h-9")}>
            <Plus aria-hidden="true" />
            Undangan baru
          </Link>
        }
      />

      {deleted === "1" || cleanup === "done" ? (
        <p role="status" className="rounded-xl border border-border bg-card px-4 py-3 text-sm">
          {deleted === "1" ? "Undangan dihapus." : "File sudah bersih."}
        </p>
      ) : null}

      {pendingDeletions.length > 0 ? (
        <section aria-labelledby="pending-media-cleanup" className="rounded-xl border border-destructive/40 bg-card p-4">
          <h2 id="pending-media-cleanup" className="text-sm font-semibold">File belum terhapus</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Ulangi sampai daftar ini kosong.
          </p>
          <ul className="mt-3 space-y-2">
            {pendingDeletions.map((job) => (
              <li key={job.invitation_id} className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <span className="break-all font-mono">{job.slug}</span>
                <form action={retryInvitationMediaCleanupAction}>
                  <input type="hidden" name="invitationId" value={job.invitation_id} />
                  <SubmitButton variant="outline" size="sm" pendingText="Membersihkan...">
                    Coba lagi
                  </SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        </section>
      ) : cleanup === "pending" ? (
        <p role="status" className="rounded-xl border border-border bg-card px-4 py-3 text-sm">
          Tidak ada file tertunda.
        </p>
      ) : null}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <nav aria-label="Filter status" className="-mx-1 flex gap-0.5 overflow-x-auto rounded-xl bg-muted p-1 lg:mx-0">
          {STATUS_FILTERS.map((filter) => {
            const isActive = status === filter.value;
            return (
              <Link
                key={filter.value}
                href={listHref(filter.value, search, sort)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex h-11 shrink-0 md:h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-muted-foreground transition hover:text-foreground",
                  isActive && "bg-card text-foreground shadow-[0_1px_2px_rgba(23,32,27,0.08)]",
                )}
              >
                {filter.label}
                <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{counts[filter.value]}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center lg:justify-end">
          <form action="/admin/invitations" role="search" className="relative sm:flex-1 lg:max-w-72">
            {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
            {sort !== "recent" ? <input type="hidden" name="sort" value={sort} /> : null}
            <label htmlFor="invitation-search" className="sr-only">
              Cari undangan
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id="invitation-search"
              type="search"
              name="q"
              defaultValue={search}
              placeholder="Cari undangan"
              className="h-10 w-full rounded-[10px] border border-input bg-card pr-3 pl-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25"
            />
          </form>

          <nav aria-label="Urutkan" className="flex items-center gap-1 text-sm">
            <ArrowDownWideNarrow aria-hidden="true" className="mr-1 size-4 text-muted-foreground" />
            {SORTS.map((option) => {
              const isActive = sort === option.value;
              return (
                <Link
                  key={option.value}
                  href={listHref(status, search, option.value)}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "flex h-11 items-center rounded-lg md:h-8 px-2.5 font-medium text-muted-foreground transition hover:text-foreground",
                    isActive && "bg-card text-foreground ring-1 ring-border",
                  )}
                >
                  {option.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {invitations.length === 0 ? (
        isFiltered ? (
          <EmptyState
            title="Tidak ditemukan"
            description="Coba kata lain atau ganti filter."
            action={
              <Link href="/admin/invitations" className={buttonVariants({ variant: "outline", size: "sm" })}>
                Hapus filter
              </Link>
            }
          />
        ) : (
          <EmptyState
            title="Belum ada undangan"
            description="Mulai dari undangan pertama."
            action={
              <Link href="/admin/invitations/new" className={buttonVariants({ size: "sm" })}>
                Buat undangan
              </Link>
            }
          />
        )
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div
            aria-hidden="true"
            className={cn(
              "hidden gap-x-4 border-b border-border bg-muted/55 px-4 py-2 text-xs font-medium text-muted-foreground lg:grid",
              INVITATION_LIST_COLUMNS,
            )}
          >
            <span>Undangan</span>
            <span>Acara</span>
            <span>Status</span>
            <span>RSVP</span>
            <span>Ucapan</span>
            <span />
          </div>
          <ul>
            {invitations.map((invitation) => (
              <InvitationListRow key={invitation.id} invitation={invitation} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
