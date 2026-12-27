import React from "react";
import Link from "next/link";
import Image from "next/image";
import { SiteLayoutSettings } from "@/lib/settings";
import SectionHeading from "@/components/home/SectionHeading";

interface EditorialShowcaseSectionProps {
  settings: SiteLayoutSettings;
}

interface EditorialBannerCard {
  image: string;
  kicker: string;
  title: string;
  tag: string;
  subtitle: string;
  btnText: string;
  link: string;
}

export default function EditorialShowcaseSection({ settings }: EditorialShowcaseSectionProps) {
  if (settings.showEditorialShowcase === false) return null;

  const cards: EditorialBannerCard[] = [
    {
      image: settings.editorial1Image || "/assets/banners/editorial-sale.jpg",
      kicker: settings.editorial1Kicker || "TAUHEED TEXTILE",
      title: settings.editorial1Title || "SALE UP TO 50% OFF",
      tag: settings.editorial1Tag || "LIMITED TIME OFFER",
      subtitle: settings.editorial1Subtitle || "Exclusive markdowns on luxury stitched & unstitched",
      btnText: settings.editorial1BtnText || "SHOP SALE",
      link: settings.editorial1Link || "/shop?category=sale",
    },
    {
      image: settings.editorial2Image || "/assets/banners/editorial-delivery.jpg",
      kicker: settings.editorial2Kicker || "TAUHEED TEXTILE",
      title: settings.editorial2Title || "FORMAL COLLECTION",
      tag: settings.editorial2Tag || "NEW ARTICLES",
      subtitle: settings.editorial2Subtitle || "Exclusive party wear & hand-embellished chiffons",
      btnText: settings.editorial2BtnText || "SHOP NOW",
      link: settings.editorial2Link || "/shop?category=chiffon-formal",
    },
    {
      image: settings.editorial3Image || "/assets/banners/editorial-lastchance.jpg",
      kicker: settings.editorial3Kicker || "TAUHEED TEXTILE",
      title: settings.editorial3Title || "VELVET COLLECTION",
      tag: settings.editorial3Tag || "NEW ARTICLES",
      subtitle: settings.editorial3Subtitle || "Regal micro-velvet & Kashmiri tilla shawls",
      btnText: settings.editorial3BtnText || "SHOP NOW",
      link: settings.editorial3Link || "/shop?category=winter-collection",
    },
  ];

  const [featuredBanner, ...pairBanners] = cards;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <SectionHeading
        title={settings.editorialShowcaseTitle || "Curated Seasonal Edits"}
        subtitle={settings.editorialShowcaseSubtitle || "Exclusive collections crafted for every occasion"}
      />

      <div className="space-y-5">
        {/* Top Wide Editorial Banner */}
        <Link
          href={featuredBanner.link}
          className="group relative block w-full h-[300px] sm:h-[400px] lg:h-[460px] rounded-2xl overflow-hidden bg-[#1F1C18] shadow-md"
        >
          <Image
            src={featuredBanner.image}
            alt={featuredBanner.title}
            fill
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />

          <div className="relative z-10 h-full flex flex-col justify-center px-6 sm:px-12 lg:px-16 max-w-xl text-white">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.28em] text-[#E8DFD3]">
              {featuredBanner.kicker}
            </span>
            <h3 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight mt-2 leading-tight">
              {featuredBanner.title}
            </h3>
            <span className="text-xs sm:text-sm uppercase tracking-[0.22em] text-[#E5C896] font-medium mt-2">
              {featuredBanner.tag}
            </span>
            <p className="text-xs sm:text-sm text-white/85 mt-2 max-w-md">
              {featuredBanner.subtitle}
            </p>
            <div className="mt-5">
              <span className="inline-block border border-white/80 bg-white/10 backdrop-blur-xs px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-white group-hover:bg-white group-hover:text-[#171717] transition-all">
                {featuredBanner.btnText}
              </span>
            </div>
          </div>
        </Link>

        {/* Bottom 2-Column Editorial Banners */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {pairBanners.map((card, idx) => (
            <Link
              key={idx}
              href={card.link}
              className="group relative block w-full h-[320px] sm:h-[380px] rounded-2xl overflow-hidden bg-[#1F1C18] shadow-md"
            >
              <Image
                src={card.image}
                alt={card.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15" />

              <div className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-8 text-white">
                <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#E8DFD3]">
                  {card.kicker}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight mt-1">
                  {card.title}
                </h3>
                <span className="text-[11px] uppercase tracking-[0.22em] text-[#E5C896] font-medium mt-1">
                  {card.tag}
                </span>
                <p className="text-xs text-white/85 mt-1.5 line-clamp-2 max-w-sm">
                  {card.subtitle}
                </p>
                <div className="mt-4">
                  <span className="inline-block border border-white/80 bg-white/10 backdrop-blur-xs px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white group-hover:bg-white group-hover:text-[#171717] transition-all">
                    {card.btnText}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
