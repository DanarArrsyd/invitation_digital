/** Sample data for /simulasi, the clickable walkthrough. Nothing here is stored or sent. */

export const SIMULATION_PATH = "/simulasi";

export const JOURNEY_STEPS = [
  { label: "Iklan", path: SIMULATION_PATH },
  { label: "Desain", path: `${SIMULATION_PATH}/desain` },
  { label: "Bayar", path: `${SIMULATION_PATH}/pesan` },
  { label: "Terbit", path: `${SIMULATION_PATH}/status` },
  { label: "Pantau", path: `${SIMULATION_PATH}/tamu` },
] as const;

export const SAMPLE_ORDER = {
  number: "TR-CONTOH-001",
  customer: "Dinda Pratiwi (contoh)",
  email: "nama@contoh.id",
  event: "Pernikahan Dinda & Raka",
} as const;

export const ORDER_PROGRESS = [
  { key: "menunggu", label: "Pembayaran", current: "Menunggu konfirmasi bank", detail: "Uang sudah terkirim, tetapi bank belum memberi kabar. Pesanan tetap aman." },
  { key: "lunas", label: "Lunas", current: "Pembayaran diterima", detail: "Status berubah otomatis begitu bank mengirim konfirmasi." },
  { key: "dikerjakan", label: "Dikerjakan", current: "Undangan sedang dibuat", detail: "Admin menyusun undangan dalam 2–3 hari kerja sejak data lengkap." },
  { key: "terbit", label: "Terbit", current: "Undangan sudah terbit", detail: "Link siap dibagikan ke tamu." },
] as const;

export type OrderProgressKey = (typeof ORDER_PROGRESS)[number]["key"];

export function resolveProgressIndex(value: unknown): number {
  return Math.max(0, ORDER_PROGRESS.findIndex((stage) => stage.key === value));
}

/** Where each stage's main button leads; null once the invitation is live. */
export function nextProgressKey(index: number): OrderProgressKey | null {
  return ORDER_PROGRESS[index + 1]?.key ?? null;
}

export const PAYMENT_METHODS = { qris: "QRIS", va: "Virtual account" } as const;
export type PaymentMethod = keyof typeof PAYMENT_METHODS;

export function resolvePaymentMethod(value: unknown): PaymentMethod {
  return value === "va" ? "va" : "qris";
}

export const GUEST_STATUS = { hadir: "Hadir", tidak: "Tidak hadir", belum: "Belum menjawab" } as const;
export type GuestStatus = keyof typeof GUEST_STATUS;

export const GUEST_TOTALS: Record<GuestStatus, number> = { hadir: 168, tidak: 24, belum: 108 };

export const SAMPLE_GUESTS: readonly { name: string; group: string; status: GuestStatus }[] = [
  { name: "Tamu Contoh A", group: "Keluarga", status: "hadir" },
  { name: "Tamu Contoh B", group: "Keluarga", status: "hadir" },
  { name: "Tamu Contoh C", group: "Teman", status: "tidak" },
  { name: "Tamu Contoh D", group: "Rekan kerja", status: "belum" },
  { name: "Tamu Contoh E", group: "Teman", status: "hadir" },
  { name: "Tamu Contoh F", group: "Rekan kerja", status: "belum" },
];

export function resolveGuestFilter(value: unknown): GuestStatus | null {
  return typeof value === "string" && Object.hasOwn(GUEST_STATUS, value) ? (value as GuestStatus) : null;
}

export type Health = "baik" | "waspada" | "buruk";
export const HEALTH_LABELS: Record<Health, string> = { baik: "Sesuai target", waspada: "Sedikit di bawah target", buruk: "Jauh di bawah target" };

/** Green at the target, yellow from 80% of it, red below. */
export function healthOf(value: number, target: number): Health {
  if (value >= target) return "baik";
  return value >= target * 0.8 ? "waspada" : "buruk";
}

/** Same sample figures as the presentation. */
export const SAMPLE_KPIS = [
  { label: "Conversion rate", hint: "Pengunjung yang menjadi pesanan lunas", value: 2.4, target: 2, source: "Analitik web dan database pesanan" },
  { label: "Terbit tepat waktu", hint: "Selesai maksimal 3 hari kerja", value: 91, target: 95, source: "Database pesanan dan undangan" },
  { label: "Respons RSVP", hint: "Tamu yang menjawab undangan", value: 38, target: 60, source: "Database tamu dan RSVP" },
] as const;

export const BREAK_EVEN_ORDERS = 9;
export const SAMPLE_MONTHLY_ORDERS = [
  { month: "Jan", orders: 4 }, { month: "Feb", orders: 7 }, { month: "Mar", orders: 10 },
  { month: "Apr", orders: 14 }, { month: "Mei", orders: 17 }, { month: "Jun", orders: 20 },
] as const;

export function simulationHref(path: string, params: Record<string, string | null | undefined>): string {
  const query = new URLSearchParams(Object.entries(params).filter((entry): entry is [string, string] => Boolean(entry[1])));
  return query.size ? `${SIMULATION_PATH}${path}?${query}` : `${SIMULATION_PATH}${path}`;
}
