import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingActions from "@/components/layout/FloatingActions";
import CartDrawer from "@/components/cart/CartDrawer";
import AbandonedCartRetention from "@/components/cart/AbandonedCartRetention";
import AIStylistModal from "@/components/ai/AIStylistModal";
import CookieConsent from "@/components/common/CookieConsent";
import ConsentGatedAnalytics from "@/components/common/ConsentGatedAnalytics";
import OneSignalInit from "@/components/common/OneSignalInit";
import { Toaster } from "react-hot-toast";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_BASE_URL ||
  "https://tauheedtextile.pk";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Tauheed Textile | Luxury Pakistani Lawn, Chiffon & Pret Fashion",
    template: "%s | Tauheed Textile",
  },
  description: "Experience exquisite Pakistani women's clothing by Tauheed Textile. Shop luxury lawn, embroidered chiffon, ready-to-wear pret, unstitched 3-piece suits and bridal wedding collections with nationwide Cash on Delivery.",
  keywords: "Tauheed Textile, Pakistani Lawn 2026, Luxury Chiffon, Pakistani Pret, Unstitched Suits, Wedding Kalidar, Cash On Delivery Pakistan",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Tauheed Textile | Luxury Pakistani Haute Couture",
    description: "Shop authentic luxury Pakistani lawn, embroidered chiffon, raw silk, and unstitched collections with nationwide Cash on Delivery.",
    url: siteUrl,
    siteName: "Tauheed Textile",
    images: [
      {
        url: "/logo-calligraphy.png",
        width: 600,
        height: 800,
        alt: "Tauheed Textile Logo Calligraphy",
      },
    ],
    locale: "en_PK",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tauheed Textile | Luxury Pakistani Fashion",
    description: "Shop authentic luxury Pakistani lawn, embroidered chiffon, and unstitched collections.",
    images: ["/logo-calligraphy.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/logo-calligraphy.png", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION,
  },
};

import { getSiteSettings } from "@/lib/settings";

export const revalidate = 60;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700;800&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600;1,700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,600;1,700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        {/* Google reCAPTCHA v3 — bot protection on checkout & forms */}
        {process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && (
          <script
            src={`https://www.google.com/recaptcha/api.js?render=${process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}`}
            async
          />
        )}
      </head>
      <body className="bg-[#F8F5F0] text-[#171717] antialiased selection:bg-[#7A6652] selection:text-white flex flex-col min-h-screen">
        {/* OneSignal Push Notifications Init */}
        <OneSignalInit />
        <CartProvider>
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: "#FFFFFF",
                color: "#171717",
                border: "1px solid #E7E1D8",
                fontSize: "13px",
                borderRadius: "12px",
                padding: "12px 16px",
                boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
              },
              iconTheme: {
                primary: "#7A6652",
                secondary: "#FFFFFF",
              },
            }}
          />
          <Header initialSettings={settings} />
          <CartDrawer />
          <AbandonedCartRetention />
          <FloatingActions initialSettings={settings} />
          <main className="flex-1 pt-[88px] lg:pt-[108px]">{children}</main>
          <Footer initialSettings={settings} />
          <CookieConsent />
        </CartProvider>

        {/* Consent-gated Analytics & Live Chat (GA4, Clarity, Tawk.to) */}
        <ConsentGatedAnalytics
          gaId={process.env.NEXT_PUBLIC_GA_ID}
          clarityId={process.env.NEXT_PUBLIC_CLARITY_ID}
          tawkPropertyId={process.env.NEXT_PUBLIC_TAWKTO_PROPERTY_ID}
          tawkWidgetId={process.env.NEXT_PUBLIC_TAWKTO_WIDGET_ID}
        />

        {/* Vercel Speed Insights */}
        <SpeedInsights />

        {/* Vercel Web Analytics */}
        <Analytics />
      </body>
    </html>
  );
}
