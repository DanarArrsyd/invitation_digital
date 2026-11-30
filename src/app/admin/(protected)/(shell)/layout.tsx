import { ExternalLink } from "lucide-react";
import Link from "next/link";

import { TemurayaMark } from "@/components/brand/temuraya-mark";
import { AppSidebar } from "@/components/admin/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { isCheckoutEnabled, isSingleOfferEnabled } from "@/lib/marketing/single-offer";
import { getCurrentAdmin } from "@/server/auth/current-admin";

import { logout } from "../actions";

export default async function AdminShellLayout({ children }: { children: React.ReactNode }) {
  // The parent layout already redirected signed-out visitors; this shares
  // its cached check and is only for showing who is signed in.
  const admin = await getCurrentAdmin();

  return (
    <SidebarProvider data-admin-theme="">
      <AppSidebar userEmail={admin?.email ?? null} logoutAction={logout} showOrders={isCheckoutEnabled()} singleOffer={isSingleOfferEnabled()} />
      <SidebarInset>
        <header className="sticky top-0 z-20 border-b border-border bg-card">
          <div className="mx-auto flex min-h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <SidebarTrigger aria-label="Buka/tutup navigasi" className="size-11 shrink-0" />
              <Link href="/admin/dashboard" className="inline-flex min-h-11 min-w-0 items-center gap-2 text-sm font-semibold text-foreground">
                <TemurayaMark className="h-6 md:hidden" />
                <span className="truncate"><span className="md:hidden">Temuraya</span><span className="hidden md:inline">Ruang kerja</span></span>
              </Link>
            </div>
            <Link href="/" target="_blank" rel="noreferrer" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
              Lihat situs <ExternalLink aria-hidden="true" className="size-3.5" />
              <span className="sr-only">(tab baru)</span>
            </Link>
          </div>
        </header>
        <div className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
