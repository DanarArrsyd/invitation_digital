import Link from "next/link";

import { FormField } from "@/components/admin/form-field";
import { PageHeader } from "@/components/admin/page-header";
import { SubmitButton } from "@/components/admin/submit-button";
import { Input } from "@/components/ui/input";
import { getCheckoutAccount } from "@/server/checkout/orders";

import { saveCheckoutAccount } from "../actions";

export default async function CheckoutAccountPage() {
  const account = await getCheckoutAccount();

  return (
    <div className="flex flex-col gap-5">
      <Link href="/admin/orders" className="w-fit text-sm underline underline-offset-4">Kembali ke pesanan</Link>
      <PageHeader title="Rekening pembayaran" description="Pesanan baru akan memakai rekening aktif. Instruksi pada pesanan lama mengikuti rekening yang dicatat saat pemesanan." />
      <form action={saveCheckoutAccount} className="grid max-w-xl gap-5 rounded-xl border bg-card p-5">
        <FormField id="bank" label="Nama bank">
          <Input id="bank" name="bank" minLength={2} maxLength={80} required defaultValue={account?.bank} />
        </FormField>
        <FormField id="accountNumber" label="Nomor rekening">
          <Input id="accountNumber" name="accountNumber" inputMode="numeric" maxLength={48} required defaultValue={account?.account_number} />
        </FormField>
        <FormField id="accountHolder" label="Atas nama">
          <Input id="accountHolder" name="accountHolder" minLength={2} maxLength={120} required defaultValue={account?.account_holder} />
        </FormField>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isActive" defaultChecked={account?.is_active} />
          Terima pesanan baru lewat transfer
        </label>
        <SubmitButton className="w-fit">Simpan rekening</SubmitButton>
      </form>
    </div>
  );
}
