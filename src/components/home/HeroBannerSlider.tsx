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
      image: settings?.banner1Image || "/assets/banners/banner-sale.jpg",
      tag: settings?.banner1Tag || "LIMITED OFFER",
      title: settings?.banner1Title || "New Year Sale 2027",
      subtitle: settings?.banner1Subtitle || "Up to 30% off",
      btnText: settings?.banner1BtnText || "Shop the Sale",
      link: settings?.banner1Link || "/shop?category=sale",
    },
    {
      id: "banner-2",
      image: settings?.banner2Image || "/assets/banners/banner-lawn.jpg",
      tag: settings?.banner2Tag || "SEASONAL EDIT",
      title: settings?.banner2Title || "New Arrivals",
      subtitle: settings?.banner2Subtitle || "Fresh unstitched lawn & chiffon",
      btnText: settings?.banner2BtnText || "Shop New In",
      link: settings?.banner2Link || "/shop?isNewArrival=true",
    },
    {
      id: "banner-3",
      image: settings?.banner3Image || "/assets/banners/banner-chiffon.jpg",
      tag: settings?.banner3Tag || "TAUHEED TEXTILE",
      title: settings?.banner3Title || "Women's Collection",
      subtitle: settings?.banner3Subtitle || "Lawn, chiffon & silk",
      btnText: settings?.banner3BtnText || "Explore Women",
      link: settings?.banner3Link || "/shop?category=chiffon-formal",
    },
    {
      id: "banner-4",
      image: settings?.banner4Image || "/assets/products/prod-aira-velvet.jpg",
      tag: settings?.banner4Tag || "WINTER EDIT",
      title: settings?.banner4Title || "Winter Wear",
      subtitle: settings?.banner4Subtitle || "Velvet & marina shawls",
      btnText: settings?.banner4BtnText || "Shop Winter",
      link: settings?.banner4Link || "/shop?category=winter-collection",
    },
  ];

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused, banners.length]);

  const goToNext = () => setCurrentIndex((prev) => (prev + 1) % banners.length);
  const goToPrev = () => setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };
  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const diff = touchStartX.current - touchEndX.current;
    if (diff > 50) goToNext();
    else if (diff < -50) goToPrev();
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const activeBanner = banners[currentIndex] || banners[0];

  return (
    <section
      className="relative w-full bg-[#FAF8F5] border-b border-[#E7E1D8] select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Editorial Typography Column (Generous Ivory Space, Zero Text Over Faces) */}
          <div className="lg:col-span-5 order-2 lg:order-1 space-y-4 sm:space-y-5 text-left">
            <div className="flex items-center gap-3">
              <span className="h-[1.5px] w-8 bg-[#7A6652]" aria-hidden="true" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#7A6652]">
                {activeBanner.tag}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-bold text-[#171717] tracking-tight leading-[1.08]">
              {activeBanner.title}
            </h1>

            <p className="font-sans text-sm sm:text-base text-[#6B6259] max-w-md leading-relaxed">
              {activeBanner.subtitle}
            </p>

            <div className="pt-2">
              <Link
                href={activeBanner.link}
                className="group inline-flex items-center gap-2.5 bg-[#171717] hover:bg-[#2A2622] text-[#FAF8F5] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
              >
                <span>{activeBanner.btnText}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>

            {/* Minimal Controls & Slide Indicators */}
            <div className="pt-4 flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goToPrev}
                  className="w-9 h-9 rounded-full border border-[#E7E1D8] bg-white hover:bg-[#F0EBE3] text-[#171717] flex items-center justify-center transition-colors"
                  aria-label="Previous Slide"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={goToNext}
                  className="w-9 h-9 rounded-full border border-[#E7E1D8] bg-white hover:bg-[#F0EBE3] text-[#171717] flex items-center justify-center transition-colors"
                  aria-label="Next Slide"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                {banners.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      currentIndex === idx ? "w-7 bg-[#171717]" : "w-1.5 bg-[#D4CFC9] hover:bg-[#7A6652]"
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Framed Natural Photography Column */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#F0EBE3] border border-[#E7E1D8]">
              {banners.map((banner, index) => (
                <div
                  key={banner.id}
                  className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                    index === currentIndex ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                  }`}
                >
                  <Image
                    src={banner.image}
                    alt={banner.title}
                    fill
                    priority={index === 0}
                    quality={95}
                    className="object-cover object-top"
                    sizes="(max-width: 1024px) 100vw, 58vw"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
