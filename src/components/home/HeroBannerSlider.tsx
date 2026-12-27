"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { SiteLayoutSettings } from "@/lib/settings";

export interface HeroBanner {
  id: string;
  image: string;
  tag: string;
  title: string;
  subtitle: string;
  btnText: string;
  link: string;
  saleBadge?: string;
  alignment?: "left" | "right" | "center";
}

interface HeroBannerSliderProps {
  settings?: SiteLayoutSettings;
}

export default function HeroBannerSlider({ settings }: HeroBannerSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const banners: HeroBanner[] = [
    {
      id: "banner-1",
      image: settings?.banner1Image || "/assets/banners/hero-kw-sale.jpg",
      tag: settings?.banner1Tag || "LIMITED OFFER",
      title: settings?.banner1Title || "New Year Sale 2027",
      subtitle: settings?.banner1Subtitle || "Up to 30% off",
      btnText: settings?.banner1BtnText || "Shop the Sale",
      link: settings?.banner1Link || "/shop?category=sale",
      alignment: "left",
    },
    {
      id: "banner-2",
      image: settings?.banner2Image || "/assets/banners/hero-kw-arrivals.jpg",
      tag: settings?.banner2Tag || "FRESH STYLES • TIMELESS ELEGANCE",
      title: settings?.banner2Title || "New Arrivals",
      subtitle: settings?.banner2Subtitle || "Fresh unstitched lawn & chiffon",
      btnText: settings?.banner2BtnText || "Shop Now",
      link: settings?.banner2Link || "/shop?isNewArrival=true",
      alignment: "left",
    },
    {
      id: "banner-3",
      image: settings?.banner3Image || "/assets/banners/hero-kw-velvet.jpg",
      tag: settings?.banner3Tag || "TAUHEED TEXTILE",
      title: settings?.banner3Title || "Luxury Velvet Collection",
      subtitle: settings?.banner3Subtitle || "Hand-embellished winter velvet & shawls",
      btnText: settings?.banner3BtnText || "Shop Now",
      link: settings?.banner3Link || "/shop?category=winter-collection",
      alignment: "left",
    },
    {
      id: "banner-4",
      image: settings?.banner4Image || "/assets/banners/hero-chiffon-v2.jpg",
      tag: settings?.banner4Tag || "TAUHEED TEXTILE",
      title: settings?.banner4Title || "Women's Collection",
      subtitle: settings?.banner4Subtitle || "Lawn, chiffon & silk",
      btnText: settings?.banner4BtnText || "Explore Women",
      link: settings?.banner4Link || "/shop?category=chiffon-formal",
      alignment: "left",
    },
  ];

  // Auto-play interval (4.5 seconds like Limelight / Sapphire)
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [isPaused, banners.length]);

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  // Mobile Touch Swipe Handling
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const diff = touchStartX.current - touchEndX.current;
    if (diff > 50) {
      goToNext();
    } else if (diff < -50) {
      goToPrev();
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  return (
    <section
      className="relative w-full overflow-hidden bg-[#FAF8F5] select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative w-full h-[65vh] sm:h-[75vh] lg:h-[84vh] min-h-[460px]">
        {banners.map((banner, index) => {
          const isActive = index === currentIndex;
          return (
            <div
              key={banner.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              {/* Background Model Photo - Crisp and clearly visible! */}
              <Image
                src={banner.image}
                alt={banner.title}
                fill
                priority={index === 0}
                quality={95}
                className="object-cover object-top sm:object-center"
                sizes="100vw"
              />

              {/* Soft light ivory gradient on mobile bottom only; desktop left wall is already sunlit ivory */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#FAF8F5]/95 via-[#FAF8F5]/45 to-transparent sm:bg-gradient-to-r sm:from-[#FAF8F5]/85 sm:via-[#FAF8F5]/20 sm:to-transparent" />

              {/* Clean Minimal Editorial Text Overlay on Left Sunlit Ivory Wall */}
              <div className="absolute inset-0 flex items-end sm:items-center pb-12 sm:pb-0">
                <div className="max-w-7xl w-full mx-auto px-14 sm:px-20 lg:px-24">
                  <div className="max-w-sm space-y-2.5 sm:space-y-3">
                    {/* Minimal Kicker */}
                    <span className="block text-[10px] sm:text-[11px] font-semibold tracking-[0.24em] uppercase text-[#7A6652]">
                      {banner.tag}
                    </span>

                    {/* Headline */}
                    <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#171717] tracking-tight leading-[1.08]">
                      {banner.title}
                    </h2>

                    {/* Minimal Subtitle */}
                    <p className="text-[#4A433C] text-xs sm:text-sm font-sans max-w-xs line-clamp-2">
                      {banner.subtitle}
                    </p>

                    {/* Minimal Outlined Editorial CTA Button */}
                    <div className="pt-2">
                      <Link
                        href={banner.link}
                        className="group/btn inline-flex items-center gap-2 px-6 py-2.5 border border-[#171717] text-[#171717] hover:bg-[#171717] hover:text-[#FAF8F5] text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
                      >
                        <span>{banner.btnText}</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/btn:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Prev / Next Arrows */}
        <button
          onClick={goToPrev}
          className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/80 hover:bg-white text-[#171717] flex items-center justify-center transition-all border border-[#E7E1D8] shadow-sm focus:outline-none"
          aria-label="Previous Slide"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={goToNext}
          className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/80 hover:bg-white text-[#171717] flex items-center justify-center transition-all border border-[#E7E1D8] shadow-sm focus:outline-none"
          aria-label="Next Slide"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Slide Indicators / Dots */}
        <div className="absolute bottom-5 left-0 right-0 z-20 flex items-center justify-center gap-2">
          {banners.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-2 rounded-full transition-all duration-300 focus:outline-none ${
                currentIndex === idx
                  ? "w-6 bg-[#171717]"
                  : "w-2 bg-[#171717]/30 hover:bg-[#171717]/60"
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
