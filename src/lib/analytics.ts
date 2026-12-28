/**
 * GA4 E-commerce Event Helpers
 * Safe no-op unless Google Analytics (window.gtag) is loaded via user consent.
 */

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
  }
}

export interface AnalyticsItem {
  item_id: string;
  item_name: string;
  price: number;
  quantity?: number;
  item_category?: string;
}

function sendGtagEvent(eventName: string, params: Record<string, unknown>) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }
  window.gtag("event", eventName, params);
}

export function trackViewItem(item: AnalyticsItem) {
  sendGtagEvent("view_item", {
    currency: "PKR",
    value: item.price,
    items: [{ ...item, quantity: item.quantity ?? 1 }],
  });
}

export function trackAddToCart(item: AnalyticsItem) {
  const qty = item.quantity ?? 1;
  sendGtagEvent("add_to_cart", {
    currency: "PKR",
    value: item.price * qty,
    items: [{ ...item, quantity: qty }],
  });
}

export function trackBeginCheckout(items: AnalyticsItem[], value: number) {
  sendGtagEvent("begin_checkout", {
    currency: "PKR",
    value,
    items,
  });
}

export function trackPurchase(params: {
  transaction_id: string;
  value: number;
  shipping?: number;
  items: AnalyticsItem[];
}) {
  sendGtagEvent("purchase", {
    transaction_id: params.transaction_id,
    currency: "PKR",
    value: params.value,
    shipping: params.shipping ?? 0,
    items: params.items,
  });
}
