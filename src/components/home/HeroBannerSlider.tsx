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
      link: settings?.banner1Link || "/collections/sale",
      alignment: "left",
    },
    {
      id: "banner-2",
      image: settings?.banner2Image || "/assets/banners/hero-kw-arrivals.jpg",
      tag: settings?.banner2Tag || "FRESH STYLES • TIMELESS ELEGANCE",
      title: settings?.banner2Title || "New Arrivals",
      subtitle: settings?.banner2Subtitle || "Fresh unstitched lawn & chiffon",
      btnText: settings?.banner2BtnText || "Shop Now",
      link: settings?.banner2Link || "/collections/new-arrivals",
      alignment: "left",
    },
    {
      id: "banner-3",
      image: settings?.banner3Image || "/assets/banners/hero-kw-velvet.jpg",
      tag: settings?.banner3Tag || "TAUHEED TEXTILE",
      title: settings?.banner3Title || "Luxury Velvet Collection",
      subtitle: settings?.banner3Subtitle || "Hand-embellished winter velvet & shawls",
      btnText: settings?.banner3BtnText || "Shop Now",
      link: settings?.banner3Link || "/collections/winter-collection",
      alignment: "left",
    },
    {
      id: "banner-4",
      image: settings?.banner4Image || "/assets/banners/hero-chiffon-v2.jpg",
      tag: settings?.banner4Tag || "TAUHEED TEXTILE",
      title: settings?.banner4Title || "Women's Collection",
      subtitle: settings?.banner4Subtitle || "Lawn, chiffon & silk",
      btnText: settings?.banner4BtnText || "Explore Women",
      link: settings?.banner4Link || "/collections/chiffon-formal",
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
      {/* Responsive Aspect Container: full 16:10 on mobile so all models + left-side text fit cleanly on the banner */}
      <div className="relative w-full aspect-[16/10] sm:aspect-auto sm:h-[68vh] lg:h-[80vh] sm:min-h-[460px]">
        {banners.map((banner, index) => {
          const isActive = index === currentIndex;
          return (
            <div
              key={banner.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
            >
              {/* Background Model Photo */}
              <Image
                src={banner.image}
                alt={banner.title}
                fill
                priority={index === 0}
                loading={index === 0 ? "eager" : "lazy"}
                quality={85}
                className="object-cover object-top sm:object-center"
                sizes="100vw"
              />

              {/* Subtle left ivory wash for crisp text readability on both mobile & desktop */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#FAF8F5]/85 via-[#FAF8F5]/30 to-transparent" />

              {/* Editorial Text Overlay Directly on Left Sunlit Ivory Wall (Responsive for All Phones & Desktop) */}
              <div className="absolute inset-0 flex items-center">
                <div className="max-w-7xl w-full mx-auto px-10 sm:px-16 lg:px-24">
                  <div className="max-w-[54%] sm:max-w-sm space-y-1 sm:space-y-3">
                    <span className="block text-[8px] sm:text-[11px] font-semibold tracking-[0.18em] sm:tracking-[0.24em] uppercase text-[#7A6652] truncate">
                      {banner.tag}
                    </span>

                    <h2 className="font-serif text-lg sm:text-4xl lg:text-5xl font-bold text-[#171717] tracking-tight leading-[1.08]">
                      {banner.title}
                    </h2>

                    <p className="text-[#4A433C] text-[10px] sm:text-sm font-sans max-w-[200px] sm:max-w-xs line-clamp-2 leading-snug">
                      {banner.subtitle}
                    </p>

                    <div className="pt-1 sm:pt-2">
                      <Link
                        href={banner.link}
                        className="group/btn inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-6 sm:py-2.5 border border-[#171717] bg-[#FAF8F5]/60 sm:bg-transparent text-[#171717] hover:bg-[#171717] hover:text-[#FAF8F5] text-[9px] sm:text-[11px] font-semibold uppercase tracking-[0.15em] sm:tracking-[0.18em] transition-colors cursor-pointer"
                      >
                        <span>{banner.btnText}</span>
                        <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-300 group-hover/btn:translate-x-1" />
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
          className="absolute left-1.5 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-white/85 hover:bg-white text-[#171717] flex items-center justify-center transition-all border border-[#E7E1D8] shadow-sm focus:outline-none"
          aria-label="Previous Slide"
        >
          <ChevronLeft className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
        </button>
        <button
          onClick={goToNext}
          className="absolute right-1.5 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-white/85 hover:bg-white text-[#171717] flex items-center justify-center transition-all border border-[#E7E1D8] shadow-sm focus:outline-none"
          aria-label="Next Slide"
        >
          <ChevronRight className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
        </button>

        {/* Slide Indicators / Dots */}
        <div className="flex absolute bottom-2.5 sm:bottom-5 left-0 right-0 z-20 items-center justify-center gap-1.5 sm:gap-2">
          {banners.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 focus:outline-none ${
                currentIndex === idx
                  ? "w-5 sm:w-6 bg-[#171717]"
                  : "w-1.5 sm:w-2 bg-[#171717]/30 hover:bg-[#171717]/60"
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
