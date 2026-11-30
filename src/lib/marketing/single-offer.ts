import { formatRupiah } from "./price";

export const SINGLE_OFFER_PACKAGE_KEY = "grand";
export const SINGLE_OFFER_PRICE_IDR = 150_000;
export const SINGLE_OFFER_PRICE = formatRupiah(SINGLE_OFFER_PRICE_IDR);
export const SINGLE_OFFER_INQUIRY = `Halo Temuraya, saya mau tanya cara pesan undangan digital ${SINGLE_OFFER_PRICE} template {template} untuk {acara}.`;

export function isSingleOfferEnabled(): boolean {
  return process.env.TEMURAYA_SINGLE_OFFER === "1";
}

export function isCheckoutEnabled(): boolean {
  return isSingleOfferEnabled() && process.env.TEMURAYA_CHECKOUT === "1";
}

export function isCheckoutPortalEnabled(): boolean {
  return isCheckoutEnabled() && process.env.TEMURAYA_PORTAL === "1";
}
