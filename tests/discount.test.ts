import { describe, expect, it } from "vitest";
import {
  calculateDiscountedPrice,
  calculateDiscountPercent,
  clampDiscountPercent,
  getDiscountSummary,
} from "../src/lib/discount";

describe("discount calculation helpers", () => {
  it("clamps discount percentages between 0 and 99", () => {
    expect(clampDiscountPercent(-10)).toBe(0);
    expect(clampDiscountPercent(20)).toBe(20);
    expect(clampDiscountPercent(100)).toBe(99);
    expect(clampDiscountPercent(Number.NaN)).toBe(0);
  });

  it("calculates discounted selling price rounded to whole PKR", () => {
    expect(calculateDiscountedPrice(10000, 20)).toBe(8000);
    expect(calculateDiscountedPrice(15500, 15)).toBe(13175);
    expect(calculateDiscountedPrice(9999, 25)).toBe(7499);
    expect(calculateDiscountedPrice(10000, 0)).toBe(10000);
    expect(calculateDiscountedPrice(0, 20)).toBe(0);
  });

  it("calculates discount percentage from original and selling price", () => {
    expect(calculateDiscountPercent(10000, 8000)).toBe(20);
    expect(calculateDiscountPercent(15500, 13175)).toBe(15);
    expect(calculateDiscountPercent(10000, 10000)).toBe(0);
    expect(calculateDiscountPercent(10000, 12000)).toBe(0);
    expect(calculateDiscountPercent(0, 5000)).toBe(0);
  });

  it("returns accurate discount summary", () => {
    expect(getDiscountSummary(15500, 12400)).toEqual({
      hasDiscount: true,
      discountPercent: 20,
      savingsAmount: 3100,
    });
    expect(getDiscountSummary(10000, 10000)).toEqual({
      hasDiscount: false,
      discountPercent: 0,
      savingsAmount: 0,
    });
  });
});
