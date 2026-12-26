export const ORDER_STAGES = {
  payment: "Belum terverifikasi",
  ready: "Siap buat draf",
  draft: "Dikerjakan",
  published: "Terbit",
  closed: "Berakhir",
} as const;

export type OrderStage = keyof typeof ORDER_STAGES;

export function isOrderStage(value: unknown): value is OrderStage {
  return typeof value === "string" && Object.hasOwn(ORDER_STAGES, value);
}
