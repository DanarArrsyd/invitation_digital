import { PageHeader } from "@/components/admin/page-header";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Placeholder shown while an admin page streams in. The sidebar and header
 * stay put, so navigation responds the moment a link is clicked.
 */
export function AdminPageSkeleton({ withHeader = true }: { withHeader?: boolean }) {
  return (
    <div className="flex flex-col gap-4 sm:gap-5" aria-busy="true" aria-label="Memuat halaman">
      {withHeader ? (
        <PageHeader title={<Skeleton className="h-5 w-40" />} />
      ) : null}
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
      </div>
      <Skeleton className="h-64" />
    </div>
  );
}
