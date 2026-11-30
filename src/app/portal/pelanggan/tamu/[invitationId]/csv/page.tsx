import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";

import { FormField } from "@/components/admin/form-field";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { isCheckoutPortalEnabled } from "@/lib/marketing/single-offer";
import { CHECKOUT_PORTAL_PATH } from "@/lib/portal/paths";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { hasAdminRole } from "@/server/auth/current-admin";

import { CsvImportForm } from "./import-form";

const attendance = { all: "Semua", attending: "Hadir", not_attending: "Tidak hadir" };
const source = { all: "Semua", personal: "Tautan personal", general: "Tanpa tautan personal" };

function ExportFilter({ field, label, items }: { field: string; label: string; items: Record<string, string> }) {
  const id = `csv-${field}`;
  return (
    <FormField id={id} label={label}>
      <Select name={field} defaultValue="all" items={items}>
        <SelectTrigger id={id} className="min-h-11 w-full text-base sm:text-sm"><SelectValue /></SelectTrigger>
        <SelectContent align="start">
          {Object.entries(items).map(([value, text]) => <SelectItem key={value} value={value}>{text}</SelectItem>)}
        </SelectContent>
      </Select>
    </FormField>
  );
}

export default async function GuestCsvPage({ params }: { params: Promise<{ invitationId: string }> }) {
  if (!isCheckoutPortalEnabled()) notFound();
  const id = z.uuid().safeParse((await params).invitationId);
  if (!id.success) notFound();

  const client = await createSupabaseServerClient();
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) redirect(CHECKOUT_PORTAL_PATH);
  const scope = await client.rpc("get_checkout_csv_context", { p_invitation_id: id.data }).maybeSingle();
  if (scope.error || !scope.data) notFound();

  const guestsPath = `${CHECKOUT_PORTAL_PATH}/tamu/${id.data}`;
  const download = `${guestsPath}/csv/unduh`;
  const back = hasAdminRole(user) ? `/admin/invitations/${id.data}/guests` : guestsPath;

  return (
    <main className="mx-auto grid w-full max-w-3xl gap-5 px-4 py-8 sm:px-6 sm:py-12">
      <Link href={back} className="inline-flex min-h-11 w-fit items-center text-sm underline underline-offset-4">Kembali ke daftar tamu</Link>
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Impor dan ekspor CSV</h1>
        <p className="mt-1 text-sm text-muted-foreground [overflow-wrap:anywhere]">{scope.data.title}</p>
      </header>
      <a href={`${download}?kind=template`} download className={cn(buttonVariants({ variant: "outline" }), "min-h-11 w-fit")}>
        Unduh template tamu
      </a>
      <CsvImportForm invitationId={id.data} />
      <section aria-labelledby="csv-export" className="grid gap-4 rounded-xl border bg-card p-4 sm:p-5">
        <h2 id="csv-export" className="font-semibold">Ekspor CSV</h2>
        <a href={`${download}?kind=guests`} download className={cn(buttonVariants({ variant: "outline" }), "min-h-11 w-fit")}>Unduh semua tamu</a>
        {scope.data.can_export_rsvp ? (
          <form action={download} className="grid gap-3 border-t pt-4">
            <input type="hidden" name="kind" value="rsvp" />
            <div className="grid gap-3 sm:grid-cols-3">
              <FormField id="rsvp-search" label="Nama di RSVP">
                <Input id="rsvp-search" name="q" type="search" maxLength={100} className="min-h-11 text-base" />
              </FormField>
              <ExportFilter field="attendance" label="Kehadiran" items={attendance} />
              <ExportFilter field="source" label="Sumber" items={source} />
            </div>
            <Button type="submit" variant="outline" className="min-h-11 w-fit">Unduh RSVP</Button>
          </form>
        ) : null}
      </section>
    </main>
  );
}
