import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { TemurayaMark } from "@/components/brand/temuraya-mark";
import { Card, CardContent } from "@/components/ui/card";
import { getCurrentAdmin } from "@/server/auth/current-admin";

import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Masuk",
};

export default async function AdminLoginPage() {
  if (await getCurrentAdmin()) {
    redirect("/admin/dashboard");
  }

  return (
    <main data-admin-theme="" className="min-h-svh bg-background text-foreground">
      <div className="mx-auto grid min-h-svh w-full max-w-[76rem] content-center px-4 py-8 sm:px-8 sm:py-12">
        <div className="grid overflow-hidden rounded-2xl border bg-card md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <section aria-label="Tentang ruang admin" className="relative hidden min-h-[32rem] flex-col justify-between overflow-hidden bg-tr-forest p-10 text-tr-paper md:flex lg:p-12">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -bottom-44 h-[32rem] w-[24rem] rounded-t-full border border-white/15 before:absolute before:inset-3 before:rounded-t-full before:border before:border-white/10 before:content-['']" />
            <div className="relative flex items-center gap-3">
              <TemurayaMark tone="light" className="h-9" />
              <span className="text-sm font-semibold">Temuraya</span>
            </div>
            <div className="relative">
              <p className="max-w-sm text-3xl leading-tight font-semibold tracking-[-0.03em] text-balance lg:text-4xl">
                Ruang kerja undangan
              </p>
              <p className="mt-4 max-w-xs text-sm leading-6 text-tr-paper/75">
                Siapkan desain, atur daftar tamu, dan pantau RSVP dari dashboard.
              </p>
            </div>
          </section>

          <section className="grid content-center px-5 py-8 sm:px-10 sm:py-12 lg:px-14">
            <div className="mb-6 flex items-center gap-3 md:hidden">
              <TemurayaMark className="h-9" />
              <span className="text-sm font-semibold">Temuraya</span>
            </div>
            <div className="max-w-md">
              <h1 className="text-2xl leading-tight font-semibold tracking-[-0.03em] text-balance sm:text-3xl">
                Masuk untuk mengelola undangan
              </h1>
              <Card className="mt-6 rounded-xl border bg-background py-4 shadow-none ring-0 sm:mt-7 sm:py-5">
                <CardContent className="px-4 sm:px-5">
                  <LoginForm />
                </CardContent>
              </Card>
              <p className="mt-4 text-sm leading-5 text-muted-foreground">Akses terbatas untuk pengelola.</p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
