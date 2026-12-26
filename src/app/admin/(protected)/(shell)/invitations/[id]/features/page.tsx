import Link from "next/link";
import { notFound } from "next/navigation";

import { FormMessage } from "@/components/admin/form-message";
import { Panel, PanelFooter, SettingsSection } from "@/components/admin/settings-section";
import { SubmitButton } from "@/components/admin/submit-button";
import { UnsavedHint } from "@/components/admin/unsaved-hint";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  getRequiredPackageForFeature,
  PACKAGE_DEFINITIONS,
  type PackageKey,
} from "@/lib/packages/entitlements";
import { getInvitationDetail } from "@/server/invitations/queries";
import type { InvitationFeatures } from "@/types/invitation";

import { updateFeaturesAction } from "./actions";

type FeatureCopy = { label: string; description: string; contentSection?: string };

/** What each toggle shows guests, and where its content is filled in. */
const FEATURE_COPY: Record<keyof InvitationFeatures, FeatureCopy> = {
  countdown: { label: "Hitung mundur", description: "Hari, jam, menit menuju acara pertama, plus tombol simpan ke kalender." },
  maps: { label: "Tombol lokasi", description: "Butuh link Maps.", contentSection: "events" },
  story: { label: "Love story", description: "Cerita pasangan.", contentSection: "content" },
  gallery: { label: "Galeri", description: "Foto pasangan.", contentSection: "gallery" },
  dressCode: { label: "Dress code", description: "Warna busana tamu.", contentSection: "content" },
  livestream: { label: "Live streaming", description: "Butuh link siaran.", contentSection: "events" },
  rsvp: { label: "RSVP", description: "Hadir atau tidak hadir." },
  wishes: { label: "Ucapan & doa", description: "Langsung tampil." },
  gift: { label: "Wedding gift", description: "Rekening dan tombol salin.", contentSection: "gifts" },
  guestPersonalization: { label: "Nama tamu di cover", description: "Dari link tiap tamu.", contentSection: "guests" },
  music: { label: "Musik latar", description: "Ada tombol jeda.", contentSection: "general" },
};

const FEATURE_GROUPS: { label: string; description: string; keys: (keyof InvitationFeatures)[] }[] = [
  {
    label: "Isi undangan",
    description: "Bagian kosong tetap tersembunyi.",
    keys: ["countdown", "maps", "story", "gallery", "dressCode", "livestream"],
  },
  {
    label: "Interaksi tamu",
    description: "Yang bisa dilakukan tamu.",
    keys: ["rsvp", "wishes", "gift", "guestPersonalization"],
  },
  { label: "Suasana", description: "Diputar setelah dibuka.", keys: ["music"] },
];

export default async function FeaturesPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const { id } = await params;
  const { error, saved } = await searchParams;

  const detail = await getInvitationDetail(id);
  if (!detail) notFound();

  const { invitation } = detail;
  const settings = (invitation.settings ?? {}) as { features?: Partial<InvitationFeatures> };
  const features = settings.features ?? {};
  const allowed = PACKAGE_DEFINITIONS[invitation.package_key as PackageKey].invitationFeatures;

  return (
    <form action={updateFeaturesAction} className="flex flex-col">
      <input type="hidden" name="invitationId" value={invitation.id} />
      {error || saved ? (
        <div className="mb-2 flex flex-col gap-2">
          <FormMessage tone="error">{error}</FormMessage>
          <FormMessage tone="success">{!error && saved ? "Tersimpan." : null}</FormMessage>
        </div>
      ) : null}

      {FEATURE_GROUPS.map((group, groupIndex) => (
        <SettingsSection key={group.label} title={group.label} description={group.description}>
          <Panel>
            <fieldset className="divide-y divide-border">
              <legend className="sr-only">{group.label}</legend>
              {group.keys.map((key) => {
                const copy = FEATURE_COPY[key];
                const requiredPackage = getRequiredPackageForFeature(key);
                const granted = allowed[key];
                return (
                  <div key={key} className="flex items-start justify-between gap-5 px-4 py-2.5">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Label htmlFor={key}>{copy.label}</Label>
                        {!granted && requiredPackage ? (
                          <span id={`${key}-package`} className="rounded-md bg-[#f6ecd9] px-1.5 py-0.5 text-[11px] font-medium text-[#8a5a12]">
                            Tersedia di {PACKAGE_DEFINITIONS[requiredPackage].label}
                          </span>
                        ) : null}
                      </div>
                      <p id={`${key}-description`} className="text-sm text-muted-foreground">
                        {copy.description}
                        {copy.contentSection ? (
                          <>
                            {" "}
                            <Link
                              href={`/admin/invitations/${invitation.id}/${copy.contentSection}`}
                              className="font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
                            >
                              Isi
                            </Link>
                          </>
                        ) : null}
                      </p>
                    </div>
                    <Switch
                      id={key}
                      name={key}
                      disabled={!granted}
                      defaultChecked={granted && Boolean(features[key])}
                      className="mt-0.5"
                      aria-describedby={
                        !granted && requiredPackage ? `${key}-description ${key}-package` : `${key}-description`
                      }
                    />
                  </div>
                );
              })}
            </fieldset>
            {groupIndex === FEATURE_GROUPS.length - 1 ? (
              <PanelFooter>
                <UnsavedHint />
                <SubmitButton>Simpan</SubmitButton>
              </PanelFooter>
            ) : null}
          </Panel>
        </SettingsSection>
      ))}
    </form>
  );
}
