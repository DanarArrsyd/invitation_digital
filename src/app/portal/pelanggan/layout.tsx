import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portal pelanggan | Temuraya",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return <div data-admin-theme="" className="min-h-dvh">{children}</div>;
}
