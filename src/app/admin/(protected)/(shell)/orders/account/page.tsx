import { FormField } from "@/components/admin/form-field";
import { PageHeader } from "@/components/admin/page-header";
import { SubmitButton } from "@/components/admin/submit-button";
import { Input } from "@/components/ui/input";
import { getCheckoutAccount } from "@/server/checkout/orders";

import { saveCheckoutAccount } from "../actions";

export default async function CheckoutAccountPage() {
  const account = await getCheckoutAccount();

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <PageHeader title="Rekening" description="Dipakai untuk pesanan baru" back={{ href: "/admin/orders", label: "Kembali ke pesanan" }} />
      <form action={saveCheckoutAccount} className="grid gap-4 rounded-xl border bg-card p-4 md:grid-cols-3">
        <FormField id="bank" label="Nama bank">
          <Input id="bank" name="bank" minLength={2} maxLength={80} required defaultValue={account?.bank} />
        </FormField>
        <FormField id="accountNumber" label="Nomor rekening">
          <Input id="accountNumber" name="accountNumber" inputMode="numeric" maxLength={48} required defaultValue={account?.account_number} />
        </FormField>
        <FormField id="accountHolder" label="Atas nama">
          <Input id="accountHolder" name="accountHolder" minLength={2} maxLength={120} required defaultValue={account?.account_holder} />
        </FormField>
        <label className="flex min-h-11 items-center gap-2 text-sm md:col-span-3">
          <input type="checkbox" name="isActive" defaultChecked={account?.is_active} />
          Terima pesanan baru
        </label>
        <SubmitButton className="w-fit">Simpan</SubmitButton>
      </form>
    </div>
  );
}
