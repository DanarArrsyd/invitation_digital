import { AppSidebar } from "@/components/admin/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { isCheckoutEnabled, isSingleOfferEnabled } from "@/lib/marketing/single-offer";
import { getCurrentAdmin } from "@/server/auth/current-admin";

import { logout } from "../actions";

export default async function AdminShellLayout({ children }: { children: React.ReactNode }) {
  // The parent layout already redirected signed-out visitors; this shares
  // its cached check and is only for showing who is signed in.
  const admin = await getCurrentAdmin();

  return (
    <SidebarProvider data-admin-theme="" style={{ "--sidebar-width": "14rem" } as React.CSSProperties}>
      <AppSidebar userEmail={admin?.email ?? null} logoutAction={logout} showOrders={isCheckoutEnabled()} singleOffer={isSingleOfferEnabled()} />
      {/* Pages use the full width; PageHeader spans this padding. */}
      <SidebarInset className="min-w-0 px-4 pt-4 pb-8 sm:px-6 sm:pt-5">{children}</SidebarInset>
    </SidebarProvider>
  );
}
