export const FREE_SHIPPING_THRESHOLD = 10000;

export function inferItemWeightKg(weight?: number | null, title?: string | null): number {
  if (typeof weight === "number" && weight > 0) {
    return weight;
  }
  const titleLower = (title || "").toLowerCase();
  if (titleLower.includes("kurti") || titleLower.includes("1 piece") || titleLower.includes("pret")) {
    return 0.5;
  }
  if (titleLower.includes("2 piece") || titleLower.includes("2pc")) {
    return 0.8;
  }
  if (titleLower.includes("velvet") || titleLower.includes("bridal") || titleLower.includes("maxi")) {
    return 1.8;
  }
  if (titleLower.includes("chiffon") || titleLower.includes("formal") || titleLower.includes("embroidered")) {
    return 1.3;
  }
  return 1.0;
}

export interface ShippingQuote {
  isFreeShipping: boolean;
  grossShippingFee: number;
  deliveryDiscount: number;
  shippingFee: number;
}

export function calculateShippingQuote(
  subtotal: number,
  city: string,
  totalWeightKg: number
): ShippingQuote {
  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    return {
      isFreeShipping: true,
      grossShippingFee: 0,
      deliveryDiscount: 0,
      shippingFee: 0,
    };
  }

  let grossShippingFee = 350;
  if (city.trim().toLowerCase() !== "karachi") {
    if (totalWeightKg <= 1.0) {
      grossShippingFee = 350;
    } else if (totalWeightKg <= 3.0) {
      grossShippingFee = 450;
    } else if (totalWeightKg <= 5.0) {
      grossShippingFee = 550;
    } else {
      grossShippingFee = 550 + Math.ceil(totalWeightKg - 5.0) * 100;
    }
  }

  const deliveryDiscount = Math.min(200, grossShippingFee);
  const shippingFee = Math.max(0, grossShippingFee - deliveryDiscount);

  return {
    isFreeShipping: false,
    grossShippingFee,
    deliveryDiscount,
    shippingFee,
  };
}
