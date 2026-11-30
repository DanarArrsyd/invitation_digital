export const CHECKOUT_PORTAL_PATH = "/portal/pelanggan";

export function isCheckoutPortalPath(pathname: string): boolean {
  return pathname === CHECKOUT_PORTAL_PATH || pathname.startsWith(`${CHECKOUT_PORTAL_PATH}/`);
}
