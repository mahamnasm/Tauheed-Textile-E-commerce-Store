/**
 * Shared discount percentage calculation helpers for Tauheed Textile.
 * Keeps all price & percentage math consistent across Admin UI and APIs.
 */

export const DISCOUNT_PRESETS = [10, 15, 20, 25, 30, 40, 50] as const;

/**
 * Clamp a discount percentage to [0, 99].
 */
export function clampDiscountPercent(percent: number): number {
  if (!Number.isFinite(percent)) return 0;
  return Math.min(99, Math.max(0, Math.round(percent * 100) / 100));
}

/**
 * Calculate the discounted selling price from an original (compare) price and % off.
 * Rounds to the nearest whole PKR.
 */
export function calculateDiscountedPrice(
  originalPrice: number,
  discountPercent: number
): number {
  if (!Number.isFinite(originalPrice) || originalPrice <= 0) return 0;
  const pct = clampDiscountPercent(discountPercent);
  if (pct <= 0) return Math.round(originalPrice);
  return Math.max(0, Math.round(originalPrice * (1 - pct / 100)));
}

/**
 * Calculate the percentage off given an original (compare) price and current selling price.
 * Returns 0 if there is no valid discount.
 */
export function calculateDiscountPercent(
  originalPrice: number,
  sellingPrice: number
): number {
  if (
    !Number.isFinite(originalPrice) ||
    !Number.isFinite(sellingPrice) ||
    originalPrice <= 0 ||
    sellingPrice < 0 ||
    sellingPrice >= originalPrice
  ) {
    return 0;
  }
  return Math.round(((originalPrice - sellingPrice) / originalPrice) * 100);
}

/**
 * Summarize discount details for display in admin UI.
 */
export function getDiscountSummary(
  originalPrice: number,
  sellingPrice: number
): {
  hasDiscount: boolean;
  discountPercent: number;
  savingsAmount: number;
} {
  if (
    !Number.isFinite(originalPrice) ||
    !Number.isFinite(sellingPrice) ||
    originalPrice <= 0 ||
    sellingPrice <= 0 ||
    sellingPrice >= originalPrice
  ) {
    return { hasDiscount: false, discountPercent: 0, savingsAmount: 0 };
  }
  const discountPercent = calculateDiscountPercent(originalPrice, sellingPrice);
  const savingsAmount = Math.round(originalPrice - sellingPrice);
  return {
    hasDiscount: discountPercent > 0,
    discountPercent,
    savingsAmount,
  };
}
