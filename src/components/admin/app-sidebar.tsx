"use client";

import { BadgePercent, ExternalLink, FileHeart, LayoutDashboard, LayoutTemplate, LogOut, MessageCircle, ReceiptText, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { TemurayaMark } from "@/components/brand/temuraya-mark";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const MAIN_NAV = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/invitations", label: "Undangan", icon: FileHeart },
  { href: "/admin/orders", label: "Pesanan", icon: ReceiptText },
] as const;

const SITE_NAV = [
  { href: "/admin/site/catalog", label: "Katalog", icon: LayoutTemplate },
  { href: "/admin/site/packages", label: "Paket", icon: BadgePercent },
  { href: "/admin/site/contact", label: "Kontak", icon: MessageCircle },
] as const;

/** Room between items, so the active one never touches its neighbours. */
const itemClass = "h-11 gap-3 rounded-lg px-3 text-white/75 md:h-10 data-active:bg-white/12 data-active:font-semibold data-active:text-white";

function NavLink({ href, label, icon: Icon, onNavigate }: { href: string; label: string; icon: LucideIcon; onNavigate: () => void }) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        render={<Link href={href} onClick={onNavigate} aria-current={isActive ? "page" : undefined} />}
        isActive={isActive}
        className={itemClass}
      >
        <Icon aria-hidden="true" />
        <span>{label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

/** Main navigation. An open invitation's sections live in tabs above its content. */
export function AppSidebar({
  userEmail,
  logoutAction,
  showOrders = false,
  singleOffer = false,
}: {
  userEmail: string | null;
  logoutAction: () => Promise<void>;
  showOrders?: boolean;
  singleOffer?: boolean;
}) {
  const { isMobile, setOpenMobile } = useSidebar();
  const mainNav = MAIN_NAV.filter(({ href }) => showOrders || href !== "/admin/orders");
  const siteNav = SITE_NAV.filter(({ href }) => !singleOffer || href !== "/admin/site/packages");

  // The mobile sheet stays open across client navigations unless closed.
  const closeOnMobile = () => {
    if (isMobile) setOpenMobile(false);
  };

  return (
    <Sidebar collapsible="offcanvas">
      {/* Same height as PageHeader, so both bottom borders line up. */}
      <SidebarHeader className="h-14 justify-center border-b border-sidebar-border px-5 py-0">
        <Link href="/admin/dashboard" onClick={closeOnMobile} className="-mx-1.5 flex w-fit items-center gap-2.5 rounded-md px-1.5 py-1 text-base font-semibold tracking-[-0.02em] text-white outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring">
          <TemurayaMark tone="light" className="h-7" />
          Temuraya
        </Link>
      </SidebarHeader>

      <SidebarContent className="gap-4 px-2 py-4">
        <SidebarGroup className="py-0">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {mainNav.map((item) => <NavLink key={item.href} {...item} onNavigate={closeOnMobile} />)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="py-0">
          <SidebarGroupLabel className="px-3 text-xs text-white/60">Situs</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {siteNav.map((item) => <NavLink key={item.href} {...item} onNavigate={closeOnMobile} />)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="gap-1 border-t border-sidebar-border px-4 py-3">
        {userEmail ? (
          <p className="truncate px-3 pb-1 text-xs text-white/60" title={userEmail}>{userEmail}</p>
        ) : null}
        <SidebarMenuButton className={itemClass} render={<a href="/" target="_blank" rel="noreferrer" />}>
          <ExternalLink aria-hidden="true" />
          <span>Lihat situs<span className="sr-only"> (tab baru)</span></span>
        </SidebarMenuButton>
        <form action={logoutAction}>
          <SidebarMenuButton type="submit" className={itemClass}>
            <LogOut aria-hidden="true" />
            <span>Keluar</span>
          </SidebarMenuButton>
        </form>
      </SidebarFooter>
    </Sidebar>
  );
}
