export const GUEST_CATEGORIES = {
  family: "Keluarga",
  friends: "Teman",
  work: "Rekan kerja",
  other: "Lainnya",
} as const;

export type GuestCategory = keyof typeof GUEST_CATEGORIES;

export function isGuestCategory(value: unknown): value is GuestCategory {
  return typeof value === "string" && Object.hasOwn(GUEST_CATEGORIES, value);
}
