import { z } from "zod";

import { EVENT_TYPES } from "@/lib/marketing/event-types";
import { sanitizePlainText } from "@/lib/security/sanitize";

const plainText = (min: number, max: number) => z.string()
  .max(max)
  .transform(sanitizePlainText)
  .pipe(z.string().min(min).max(max).refine((value) => !/[\r\n\t]/.test(value)));

export const checkoutOrderSchema = z.object({
  submissionId: z.uuid(),
  themeSlug: z.string().min(1).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  eventType: z.enum(EVENT_TYPES, { error: "Pilih jenis acara." }),
  fullName: plainText(2, 120),
  email: z.string().trim().max(254).toLowerCase().pipe(z.email()),
  turnstileToken: z.string().min(1).max(2048),
});

export const checkoutAccountSchema = z.object({
  bank: plainText(2, 80),
  accountNumber: z.string().trim().max(48).transform((value) => value.replace(/[ -]/g, ""))
    .pipe(z.string().regex(/^[0-9]{5,32}$/)),
  accountHolder: plainText(2, 120),
  isActive: z.boolean(),
});

export const checkoutPaymentSchema = z.object({
  orderId: z.uuid(),
  amountIdr: z.string().regex(/^[0-9]{1,10}$/).transform(Number).pipe(z.int().min(1).max(2_147_483_647)),
  reference: plainText(3, 120),
});
