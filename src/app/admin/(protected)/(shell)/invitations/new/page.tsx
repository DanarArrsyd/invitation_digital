import { PageHeader } from "@/components/admin/page-header";
import { isSingleOfferEnabled } from "@/lib/marketing/single-offer";
import { listActiveThemes } from "@/server/invitations/queries";

import { NewInvitationForm } from "./NewInvitationForm";

export default async function NewInvitationPage() {
  const themes = await listActiveThemes();

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <PageHeader
        title="Undangan baru"
        description="Sisanya bisa diisi nanti."
        back={{ href: "/admin/invitations", label: "Kembali ke daftar undangan" }}
      />
      <NewInvitationForm themes={themes} showPackageSelection={!isSingleOfferEnabled()} />
    </div>
  );
}
