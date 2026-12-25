import crypto from "crypto";

/**
 * Signed access tokens for the public order confirmation page.
 * The order number alone is guessable (TT-YYYY-6 digits), so the page also
 * requires `?t=<token>`, which only the buyer receives (checkout redirect,
 * confirmation email/WhatsApp, or a successful order lookup by order number + phone).
 */
function getSecret(): string {
  const secret =
    process.env.ORDER_LINK_SECRET || process.env.ADMIN_SESSION_SECRET || process.env.JWT_SECRET;
  if (secret && secret.trim().length >= 16) return secret.trim();
  if (process.env.NODE_ENV === "production") {
    throw new Error("ORDER_LINK_SECRET (or ADMIN_SESSION_SECRET) is not configured");
  }
  return "dev-only-order-link-secret-not-for-production";
}

export function createOrderAccessToken(orderNumber: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(`order-confirmation:${orderNumber}`)
    .digest("hex")
    .slice(0, 32);
}

export function verifyOrderAccessToken(orderNumber: string, token?: string | null): boolean {
  if (!orderNumber || !token || typeof token !== "string") return false;
  let expected: string;
  try {
    expected = createOrderAccessToken(orderNumber);
  } catch {
    return false;
  }
  const a = Buffer.from(expected);
  const b = Buffer.from(token);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function orderConfirmationPath(orderNumber: string): string {
  return `/order-confirmation/${encodeURIComponent(orderNumber)}?t=${createOrderAccessToken(orderNumber)}`;
}
