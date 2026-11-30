export const ORDER_STAGES = {
  payment: "Transfer belum terverifikasi",
  ready: "Siap buat draf",
  draft: "Dalam pengerjaan",
  published: "Terbit",
  closed: "Berakhir",
} as const;

export type OrderStage = keyof typeof ORDER_STAGES;

export function isOrderStage(value: unknown): value is OrderStage {
  return typeof value === "string" && Object.hasOwn(ORDER_STAGES, value);
}
