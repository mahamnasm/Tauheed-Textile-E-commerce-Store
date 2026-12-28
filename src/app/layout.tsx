import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Toaster } from "react-hot-toast";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

const CartDrawer = dynamic(() => import("@/components/cart/CartDrawer"), { ssr: false });
const AbandonedCartRetention = dynamic(() => import("@/components/cart/AbandonedCartRetention"), { ssr: false });
const FloatingActions = dynamic(() => import("@/components/layout/FloatingActions"), { ssr: false });
const CookieConsent = dynamic(() => import("@/components/common/CookieConsent"), { ssr: false });
const ConsentGatedAnalytics = dynamic(() => import("@/components/common/ConsentGatedAnalytics"), { ssr: false });
const OneSignalInit = dynamic(() => import("@/components/common/OneSignalInit"), { ssr: false });

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_BASE_URL ||
  "https://tauheedtextile.pk";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Tauheed Textile | Pakistani Lawn, Chiffon & Pret",
    template: "%s | Tauheed Textile",
  },
  description:
    "Shop Pakistani women's clothing at Tauheed Textile: lawn, embroidered chiffon, raw silk and unstitched collections. Cash on Delivery nationwide.",
  keywords:
    "Tauheed Textile, Pakistani Lawn, Embroidered Chiffon, Raw Silk, Unstitched Collections, Luxury Pret, Cash On Delivery Pakistan",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Tauheed Textile | Pakistani Lawn, Chiffon & Pret",
    description:
      "Shop Pakistani women's clothing at Tauheed Textile: lawn, embroidered chiffon, raw silk and unstitched collections. Cash on Delivery nationwide.",
    url: siteUrl,
    siteName: "Tauheed Textile",
    images: [
      {
        url: "/assets/banners/hero-kw-sale.jpg",
        width: 1280,
        height: 720,
        alt: "Tauheed Textile Pakistani Lawn, Chiffon & Pret",
      },
    ],
    locale: "en_PK",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tauheed Textile | Pakistani Lawn, Chiffon & Pret",
    description:
      "Shop Pakistani women's clothing at Tauheed Textile: lawn, embroidered chiffon, raw silk and unstitched collections. Cash on Delivery nationwide.",
    images: ["/assets/banners/hero-kw-sale.jpg"],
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
    <html lang="en" className={`scroll-smooth ${plusJakarta.variable} ${playfair.variable}`}>
      <head>
        {/* Google Tag (GTM / GA4) */}
        {process.env.NEXT_PUBLIC_GA_ID && (
          <>
            <script
              async
              src={
                process.env.NEXT_PUBLIC_GA_ID.startsWith("GTM-")
                  ? `https://www.googletagmanager.com/gtm.js?id=${process.env.NEXT_PUBLIC_GA_ID}`
                  : `https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`
              }
            />
            <script
              id="google-tag-init"
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} window.gtag = gtag; gtag('js', new Date()); gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}', { page_path: window.location.pathname });`,
              }}
            />
          </>
        )}

        {/* Google reCAPTCHA v3 — bot protection on checkout & forms */}
        {process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && (
          <script
            src={`https://www.google.com/recaptcha/api.js?render=${process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}`}
            defer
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

        {/* Consent-gated Analytics & Live Chat (Clarity, Tawk.to) */}
        <ConsentGatedAnalytics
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
