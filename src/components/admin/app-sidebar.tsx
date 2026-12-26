"use client";

import { BadgePercent, ExternalLink, FileHeart, LayoutDashboard, LayoutTemplate, LogOut, MessageCircle, ReceiptText } from "lucide-react";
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
] as const;

const SITE_NAV = [
  { href: "/admin/site/catalog", label: "Katalog", icon: LayoutTemplate },
  { href: "/admin/site/packages", label: "Paket", icon: BadgePercent },
  { href: "/admin/site/contact", label: "Kontak", icon: MessageCircle },
] as const;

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
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const siteNav = SITE_NAV.filter(({ href }) => !singleOffer || href !== "/admin/site/packages");
  const isOrdersActive = pathname === "/admin/orders" || pathname.startsWith("/admin/orders/");

  // The mobile sheet stays open across client navigations unless closed.
  const closeOnMobile = () => {
    if (isMobile) setOpenMobile(false);
  };

  return (
    <Sidebar collapsible="offcanvas">
      <SidebarHeader className="border-b border-sidebar-border px-3 py-3">
        <Link href="/admin/dashboard" onClick={closeOnMobile} className="flex items-center gap-2">
          <TemurayaMark tone="light" className="h-8 text-white" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium text-white">Temuraya</span>
            <span className="block truncate text-xs text-white/55">Ruang kerja</span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="py-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {MAIN_NAV.map(({ href, label, icon: Icon }) => {
                const isActive = pathname.startsWith(href);
                return (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton
                      render={<Link href={href} onClick={closeOnMobile} aria-current={isActive ? "page" : undefined} />}
                      isActive={isActive}
                    >
                      <Icon aria-hidden="true" />
                      <span>{label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
              {showOrders ? (
                <SidebarMenuItem>
                  <SidebarMenuButton render={<Link href="/admin/orders" onClick={closeOnMobile} aria-current={isOrdersActive ? "page" : undefined} />} isActive={isOrdersActive}>
                    <ReceiptText aria-hidden="true" />
                    <span>Pesanan</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ) : null}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-white/45">Situs</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {siteNav.map(({ href, label, icon: Icon }) => (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton
                    render={<Link href={href} onClick={closeOnMobile} aria-current={pathname.startsWith(href) ? "page" : undefined} />}
                    isActive={pathname.startsWith(href)}
                  >
                    <Icon aria-hidden="true" />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-2">
        {userEmail ? (
          <div className="flex items-center gap-3 px-1 py-1">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-semibold uppercase text-white"
            >
              {userEmail.charAt(0)}
            </span>
            <p className="min-w-0 truncate text-xs text-white/70" title={userEmail}>
              {userEmail}
            </p>
          </div>
        ) : null}
        <SidebarMenuButton render={<a href="/" target="_blank" rel="noreferrer" />}>
          <ExternalLink aria-hidden="true" />
          <span>Lihat situs<span className="sr-only"> (tab baru)</span></span>
        </SidebarMenuButton>
        <form action={logoutAction}>
          <SidebarMenuButton type="submit">
            <LogOut aria-hidden="true" />
            <span>Keluar</span>
          </SidebarMenuButton>
        </form>
      </SidebarFooter>
    </Sidebar>
  );
}
