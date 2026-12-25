export function isCouponExpired(expiresAt?: string | null, nowMs: number = Date.now()): boolean {
  if (!expiresAt || !expiresAt.trim()) return false;
  const parsed = Date.parse(expiresAt);
  if (Number.isNaN(parsed)) return false;
  return parsed < nowMs;
}
