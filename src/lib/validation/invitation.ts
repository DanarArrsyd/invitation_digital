import { z } from "zod";

import { INVITATION_TIME_ZONE_KEYS, type InvitationTimeZone } from "@/lib/invitations/time-zones";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Top-level segments used by the marketing site and app. Static routes win
 * over /[slug] in the App Router, so an invitation with one of these slugs
 * would be unreachable.
 */
export const RESERVED_INVITATION_SLUGS = [
  "admin",
  "api",
  "demo",
  "faq",
  "kontak",
  "login",
  "paket",
  "privasi",
  "qa-matrix",
  "robots",
  "simulasi",
  "sitemap",
  "syarat",
  "template",
  "tentang",
] as const;

export const invitationSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Slug minimal 3 karakter")
  .max(80)
  .regex(slugPattern, "Slug hanya boleh huruf kecil, angka, dan tanda strip")
  .refine((slug) => !(RESERVED_INVITATION_SLUGS as readonly string[]).includes(slug), {
    message: "Slug ini dipakai halaman Temuraya, pilih slug lain",
  });

export const invitationTypeSchema = z.enum([
  "wedding",
  "birthday",
  "engagement",
  "aqiqah",
  "graduation",
  "corporate",
]);

export const packageKeySchema = z.enum(["intimate", "signature", "grand"]);

export const createInvitationSchema = z.object({
  title: z.string().trim().min(1, "Judul wajib diisi").max(200),
  slug: invitationSlugSchema,
  type: invitationTypeSchema,
  themeId: z.string().uuid("Theme wajib dipilih"),
  packageKey: packageKeySchema,
});

export const updatePackageSchema = z.object({
  invitationId: z.string().uuid(),
  packageKey: packageKeySchema,
});

export const updateGeneralSchema = z.object({
  invitationId: z.string().uuid(),
  title: z.string().trim().min(1, "Judul wajib diisi").max(200),
  slug: invitationSlugSchema,
  type: invitationTypeSchema,
  themeId: z.string().uuid("Theme wajib dipilih"),
  eventDate: z.string().trim().optional().or(z.literal("")),
  venueSummary: z.string().trim().max(300).optional().or(z.literal("")),
  timeZone: z.enum(INVITATION_TIME_ZONE_KEYS as [InvitationTimeZone, ...InvitationTimeZone[]], {
    message: "Zona waktu tidak valid",
  }),
});

export const updateContentSchema = z.object({
  invitationId: z.string().uuid(),
  openingQuote: z.string().trim().max(1000).optional().or(z.literal("")),
  openingMessage: z.string().trim().max(2000).optional().or(z.literal("")),
  closingMessage: z.string().trim().max(2000).optional().or(z.literal("")),
});

export const featuresSchema = z.object({
  music: z.boolean(),
  countdown: z.boolean(),
  maps: z.boolean(),
  story: z.boolean(),
  gallery: z.boolean(),
  dressCode: z.boolean(),
  livestream: z.boolean(),
  rsvp: z.boolean(),
  wishes: z.boolean(),
  gift: z.boolean(),
  guestPersonalization: z.boolean(),
});

export const updateFeaturesSchema = z.object({
  invitationId: z.string().uuid(),
  features: featuresSchema,
});

export const updateDressCodeSchema = z.object({
  invitationId: z.string().uuid(),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  group1Label: z.string().trim().max(40).optional().or(z.literal("")),
  group1Colors: z.string().trim().max(200).optional().or(z.literal("")),
  group2Label: z.string().trim().max(40).optional().or(z.literal("")),
  group2Colors: z.string().trim().max(200).optional().or(z.literal("")),
});
