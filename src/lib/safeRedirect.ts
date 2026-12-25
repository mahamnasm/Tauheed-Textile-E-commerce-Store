/**
 * Only allow same-site relative paths (e.g. "/admin/orders").
 * Rejects absolute URLs, protocol-relative ("//evil.com") and backslash tricks.
 */
export function safeInternalPath(raw: string | null | undefined, fallback = "/admin"): string {
  if (!raw || typeof raw !== "string") return fallback;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return fallback;
  if (/[\u0000-\u001f]/.test(raw)) return fallback;
  return raw;
}
