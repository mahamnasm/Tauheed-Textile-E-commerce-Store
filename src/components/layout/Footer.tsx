"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { SiteLayoutSettings } from "@/lib/settings";
import {
  YouTubeBrandIcon,
  InstagramBrandIcon,
  FacebookBrandIcon,
  TikTokBrandIcon,
  WhatsAppBrandIcon,
} from "@/components/common/SocialBrandIcons";
import { MapPin, Plus, Minus } from "lucide-react";

interface FooterProps {
  initialSettings?: SiteLayoutSettings;
}

type AccordionKey = "collections" | "care" | "concierge" | "newsletter";

export default function Footer({ initialSettings }: FooterProps) {
  const pathname = usePathname();
  const [openSection, setOpenSection] = useState<AccordionKey | null>("newsletter");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes("@")) return;
    setSubscribed(true);
    setNewsletterEmail("");
  };

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const toggleSection = (key: AccordionKey) => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  // Format WhatsApp number
  const waNumber = initialSettings?.contactWhatsApp || "+923000000000";
  const formattedWa = waNumber.replace(/[^0-9]/g, "");

  const shopLinks = [
    { href: "/shop?isNewArrival=true", label: "New In 2026" },
    { href: "/shop?category=lawn-summer", label: "Lawn & Summer" },
    { href: "/shop?category=lawn-formals", label: "Lawn Formals" },
    { href: "/shop?category=chiffon-formal", label: "Chiffon & Formal" },
    { href: "/shop?category=silk", label: "Silk Collection" },
    { href: "/shop?category=net-formals", label: "Net Formals" },
    { href: "/shop?category=organza-formals", label: "Organza Formals" },
    { href: "/shop?category=bridal-maxies", label: "Bridal Maxies" },
    { href: "/shop?category=saries", label: "Sarees" },
    { href: "/shop?category=winter-collection", label: "Winter Collection" },
    { href: "/shop?category=sale", label: "Sale & Clearance", isSale: true },
  ];

  const careLinks = [
    { href: "/track-order", label: "Track Order" },
    { href: "/policies/shipping", label: "Shipping Info" },
    { href: "/policies/returns", label: "Exchange Policy" },
    { href: "/policies/fabric-care", label: "Fabric Care" },
    { href: "/policies/faq", label: "FAQs" },
    { href: "/policies/privacy", label: "Privacy Policy" },
    { href: "/policies/terms", label: "Terms of Service" },
  ];

  return (
    <footer className="w-full bg-[#F0EBE3] border-t border-[#E7E1D8]">
      {/* Continuous Automatic Sliding Trust Bar */}
      <div className="w-full bg-[#E7E1D8] border-b border-[#DDD6CB] overflow-hidden py-2.5 select-none relative">
        <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
          {[0, 1, 2, 3].map((loopIdx) => (
            <div key={loopIdx} className="flex items-center shrink-0">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A4036] px-6 whitespace-nowrap">
                <span className="text-sm shrink-0">🚚</span>
                <span>Free Delivery Over Rs. 10,000</span>
              </div>
              <span className="text-[#C4B8A8] text-xs shrink-0 select-none">•</span>

              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A4036] px-6 whitespace-nowrap">
                <span className="text-sm shrink-0">🏷️</span>
                <span>Flat 2% Off: Bank &amp; EasyPaisa</span>
              </div>
              <span className="text-[#C4B8A8] text-xs shrink-0 select-none">•</span>

              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A4036] px-6 whitespace-nowrap">
                <span className="text-sm shrink-0">🔄</span>
                <span>7-Day Exchange Only</span>
              </div>
              <span className="text-[#C4B8A8] text-xs shrink-0 select-none">•</span>

              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A4036] px-6 whitespace-nowrap">
                <span className="text-sm shrink-0">🇵🇰</span>
                <span>Nationwide 5–7 Working Days</span>
              </div>
              <span className="text-[#C4B8A8] text-xs shrink-0 select-none">•</span>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-9">
        {/* Top Row: Unified Logo + Compact Social Icon Strip */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-[#DDD4C7]">
          <Link
            href="/"
            className="inline-flex items-center gap-3 select-none group cursor-pointer w-fit"
            title="Tauheed Textile - Return to Homepage"
          >
            <div className="relative h-10 w-8 sm:h-11 sm:w-9 shrink-0 transition-transform duration-300 group-hover:scale-105 drop-shadow-xs">
              <Image
                src="/logo-calligraphy-black.png"
                alt="Tauheed Textile Logo"
                fill
                className="object-contain"
              />
            </div>
            <div className="flex flex-col text-left">
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#171717] leading-tight select-none">
                Tauheed Textile
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium tracking-wider uppercase text-[#7A6652] mt-0.5 select-none">
                Premium Quality at Best Price
              </span>
            </div>
          </Link>

          {/* Aesthetic Social Icons Row + VIP WhatsApp Pill */}
          <div className="flex items-center flex-wrap gap-4 sm:gap-5">
            <a
              href={initialSettings?.socialFacebook || "https://www.facebook.com/share/1AP8TutLtK/"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook Profile"
              title="Facebook Profile"
              className="text-[#5C5146] hover:text-[#1877F2] hover:scale-110 transition-all"
            >
              <FacebookBrandIcon className="w-5 h-5" />
            </a>
            <a
              href={initialSettings?.socialInstagram || "https://www.instagram.com/tauheedtextile?igsh=MXhmZXYxdHQ4bmRqMw=="}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram"
              className="text-[#5C5146] hover:text-[#E1306C] hover:scale-110 transition-all"
            >
              <InstagramBrandIcon className="w-5 h-5" />
            </a>
            <a
              href={initialSettings?.socialYouTube || "https://youtube.com/@tauheedtextile?si=-Em9yFuBLQcyJEYF"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube Channel"
              title="YouTube Channel"
              className="text-[#5C5146] hover:text-[#C4302B] hover:scale-110 transition-all"
            >
              <YouTubeBrandIcon className="w-5 h-5" />
            </a>
            <a
              href={initialSettings?.socialTikTok || "https://www.tiktok.com/@tauheedtextile?_t=ZS-8zWsIAB7SWP&_r=1"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              title="TikTok"
              className="text-[#2D2620] hover:text-black hover:scale-110 transition-all"
            >
              <TikTokBrandIcon className="w-5 h-5" />
            </a>
            <a
              href="https://maps.app.goo.gl/TnVAWrMxufUUpv3h8"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Google Maps Reviews"
              title="Google Maps Reviews"
              className="text-[#5C5146] hover:text-[#34A853] hover:scale-110 transition-all"
            >
              <MapPin className="w-5 h-5 text-[#34A853]" />
            </a>
            <a
              href={initialSettings?.whatsappCommunityLink || "https://chat.whatsapp.com/BUymI7Xr1yo4v71rFczs8S"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#128C7E] hover:bg-[#075E54] text-white text-[11px] font-bold transition-all shadow-xs hover:shadow-md"
            >
              <WhatsAppBrandIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Join VIP WhatsApp Group</span>
            </a>
          </div>
        </div>

        {/* Mobile / Compact Aesthetic Accordion Rows (Short by default, 100% content inside) */}
        <div className="md:hidden divide-y divide-[#DDD4C7]">
          {/* 1. Shop Collections */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("collections")}
              aria-expanded={openSection === "collections"}
              className="w-full py-3.5 flex items-center justify-between text-left cursor-pointer"
            >
              <span className="text-sm font-semibold tracking-wide text-[#9A7028]">
                Shop Collections
              </span>
              {openSection === "collections" ? (
                <Minus className="w-4 h-4 text-[#7A6652]" />
              ) : (
                <Plus className="w-4 h-4 text-[#7A6652]" />
              )}
            </button>
            {openSection === "collections" && (
              <ul className="pb-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                {shopLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={
                        item.isSale
                          ? "text-[#9B3D3D] font-semibold hover:text-[#7A2D2D] transition-colors block"
                          : "text-[#2D2620] hover:text-[#B28A3E] transition-colors block"
                      }
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* 2. Customer Care */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("care")}
              aria-expanded={openSection === "care"}
              className="w-full py-3.5 flex items-center justify-between text-left cursor-pointer"
            >
              <span className="text-sm font-semibold tracking-wide text-[#9A7028]">
                Customer Care
              </span>
              {openSection === "care" ? (
                <Minus className="w-4 h-4 text-[#7A6652]" />
              ) : (
                <Plus className="w-4 h-4 text-[#7A6652]" />
              )}
            </button>
            {openSection === "care" && (
              <ul className="pb-4 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                {careLinks.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-[#2D2620] hover:text-[#B28A3E] transition-colors block"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* 3. Store Hours & Concierge */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("concierge")}
              aria-expanded={openSection === "concierge"}
              className="w-full py-3.5 flex items-center justify-between text-left cursor-pointer"
            >
              <span className="text-sm font-semibold tracking-wide text-[#9A7028]">
                Store Hours &amp; Concierge
              </span>
              {openSection === "concierge" ? (
                <Minus className="w-4 h-4 text-[#7A6652]" />
              ) : (
                <Plus className="w-4 h-4 text-[#7A6652]" />
              )}
            </button>
            {openSection === "concierge" && (
              <ul className="pb-4 space-y-2 text-xs">
                <li>
                  <span className="text-[#171717] font-semibold">Store Hours: </span>
                  <span className="text-[#6B6259]">Mon - Sat: 1:00 PM – 9:00 PM PKT</span>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${formattedWa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#2D2620] hover:text-[#B28A3E] transition-colors block"
                  >
                    WhatsApp: +92 340 0262732
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${initialSettings?.contactEmail || "care@tauheedtextile.com"}`}
                    className="text-[#2D2620] hover:text-[#B28A3E] transition-colors block"
                  >
                    Email: {initialSettings?.contactEmail || "care@tauheedtextile.com"}
                  </a>
                </li>
                <li>
                  <span className="text-[#171717] font-semibold block">Flagship Outlet (Karachi):</span>
                  <a
                    href="https://maps.app.goo.gl/TnVAWrMxufUUpv3h8"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#7A6652] hover:text-[#171717] hover:underline flex items-start gap-1 pt-0.5 leading-snug"
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#34A853]" />
                    <span>Shop G22, New Qurtaba Market, Opposite Qurtaba Masjid, Bahadurabad, Karachi</span>
                  </a>
                </li>
              </ul>
            )}
          </div>

          {/* 4. Never Miss a Drop (Newsletter) */}
          <div>
            <button
              type="button"
              onClick={() => toggleSection("newsletter")}
              aria-expanded={openSection === "newsletter"}
              className="w-full py-3.5 flex items-center justify-between text-left cursor-pointer"
            >
              <span className="text-sm font-semibold tracking-wide text-[#9A7028]">
                Never Miss a Drop
              </span>
              {openSection === "newsletter" ? (
                <Minus className="w-4 h-4 text-[#7A6652]" />
              ) : (
                <Plus className="w-4 h-4 text-[#7A6652]" />
              )}
            </button>
            {openSection === "newsletter" && (
              <div className="pb-5 space-y-3">
                <p className="text-xs text-[#4A4036] leading-relaxed">
                  Be the first to shop new arrivals and get notified when sold-out designs are back in stock.
                </p>
                {subscribed ? (
                  <p className="text-xs font-semibold text-[#128C7E]">
                    Thank you! You are subscribed for new drop alerts.
                  </p>
                ) : (
                  <form
                    onSubmit={handleSubscribe}
                    className="flex items-center rounded-full border border-[#C8BFB3] bg-[#FAF8F5] p-1 pl-4"
                  >
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="Your email address"
                      aria-label="Email address"
                      className="w-full bg-transparent text-xs text-[#171717] placeholder:text-[#8E857B] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="shrink-0 rounded-full bg-[#171717] hover:bg-[#2D2620] text-[#FAF8F5] px-5 py-2 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Subscribe
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Desktop Compact 4-Column Layout (All links visible + Never Miss a Drop) */}
        <div className="hidden md:grid md:grid-cols-12 gap-8 pt-6">
          {/* SHOP (4 cols) */}
          <div className="md:col-span-4">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#9A7028] mb-3">
              Shop Collections
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
              {shopLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={
                      item.isSale
                        ? "text-[#9B3D3D] font-semibold hover:text-[#7A2D2D] transition-colors block"
                        : "text-[#2D2620] hover:text-[#B28A3E] transition-colors block"
                    }
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* CUSTOMER CARE (2 cols) */}
          <div className="md:col-span-2">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#9A7028] mb-3">
              Customer Care
            </h3>
            <ul className="space-y-1.5 text-xs">
              {careLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-[#2D2620] hover:text-[#B28A3E] transition-colors block">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* CONCIERGE & TIMINGS (3 cols) */}
          <div className="md:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#9A7028] mb-3">
              Store Hours &amp; Concierge
            </h3>
            <ul className="space-y-1.5 text-xs">
              <li>
                <span className="text-[#171717] font-semibold">Store Hours: </span>
                <span className="text-[#6B6259]">Mon - Sat: 1:00 PM – 9:00 PM PKT</span>
              </li>
              <li>
                <a
                  href={`https://wa.me/${formattedWa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#2D2620] hover:text-[#B28A3E] transition-colors block"
                >
                  WhatsApp: +92 340 0262732
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${initialSettings?.contactEmail || "care@tauheedtextile.com"}`}
                  className="text-[#2D2620] hover:text-[#B28A3E] transition-colors block"
                >
                  Email: {initialSettings?.contactEmail || "care@tauheedtextile.com"}
                </a>
              </li>
              <li className="pt-1">
                <span className="text-[#171717] font-semibold block">Flagship Outlet (Karachi):</span>
                <a
                  href="https://maps.app.goo.gl/TnVAWrMxufUUpv3h8"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#7A6652] hover:text-[#171717] hover:underline flex items-start gap-1 pt-0.5 leading-snug"
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#34A853]" />
                  <span>Shop G22, New Qurtaba Market, Opposite Qurtaba Masjid, Bahadurabad, Karachi</span>
                </a>
              </li>
            </ul>
          </div>

          {/* NEVER MISS A DROP (3 cols) */}
          <div className="md:col-span-3">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-[#9A7028] mb-3">
              Never Miss a Drop
            </h3>
            <p className="text-xs text-[#4A4036] leading-relaxed mb-3">
              Be the first to shop new arrivals and get notified when sold-out designs are back in stock.
            </p>
            {subscribed ? (
              <p className="text-xs font-semibold text-[#128C7E]">
                Thank you! You are subscribed for new drop alerts.
              </p>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex items-center rounded-full border border-[#C8BFB3] bg-[#FAF8F5] p-1 pl-4"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Your email address"
                  aria-label="Email address"
                  className="w-full bg-transparent text-xs text-[#171717] placeholder:text-[#8E857B] focus:outline-none min-w-0"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-[#171717] hover:bg-[#2D2620] text-[#FAF8F5] px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Copyright Strip & Discreet Admin Access */}
      <div className="bg-[#E7E1D8] pt-3 pb-16 sm:pb-6 border-t border-[#DDD6CC]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6B6259]">
          <p>
            © 2026 Tauheed Textile. All rights reserved. Made with ❤️ in Pakistan.
          </p>
          <div className="flex items-center gap-4 text-[11px]">
            <Link href="/policies/privacy" className="hover:text-[#171717] transition-colors">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href="/policies/terms" className="hover:text-[#171717] transition-colors">
              Terms of Service
            </Link>
            <span>•</span>
            <Link
              href="/admin"
              className="text-[#8E857B] hover:text-[#171717] transition-colors flex items-center gap-1 opacity-70 hover:opacity-100"
              title="Staff Portal (Shortcut: Ctrl+Shift+A)"
            >
              <span>🔒 Staff Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
