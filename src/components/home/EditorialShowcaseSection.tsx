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
  subtitle: string;
  btnText: string;
  link: string;
}

export default function EditorialShowcaseSection({ settings }: EditorialShowcaseSectionProps) {
  if (settings.showEditorialShowcase === false) return null;

  const cards: EditorialBannerCard[] = [
    {
      image: settings.editorial1Image || "/assets/banners/editorial-sale-v2.jpg",
      kicker: settings.editorial1Kicker || "LIMITED OFFER",
      title: settings.editorial1Title || "New Year Sale 2027",
      subtitle: settings.editorial1Subtitle || "Up to 30% off",
      btnText: settings.editorial1BtnText || "Shop the Sale",
      link: settings.editorial1Link || "/shop?category=sale",
    },
    {
      image:
        settings.editorial2Image ||
        "https://res.cloudinary.com/nidk4xo1/image/upload/v1796566931/tauheed-textile/products/gohhhhwcwmzbb2h5wvsn.jpg",
      kicker: settings.editorial2Kicker || "NATIONWIDE SHIPPING",
      title: settings.editorial2Title || "Free Delivery",
      subtitle: settings.editorial2Subtitle || "On orders over Rs. 10,000",
      btnText: settings.editorial2BtnText || "Shop Now",
      link: settings.editorial2Link || "/shop",
    },
    {
      image:
        settings.editorial3Image ||
        "https://res.cloudinary.com/nidk4xo1/image/upload/v1796557342/tauheed-textile/products/hb46uxklzgeosta8g4k2.jpg",
      kicker: settings.editorial3Kicker || "FINAL DAYS",
      title: settings.editorial3Title || "Last Chance",
      subtitle: settings.editorial3Subtitle || "Ends 31 January 2027",
      btnText: settings.editorial3BtnText || "Shop Final Offers",
      link: settings.editorial3Link || "/shop?category=sale",
    },
  ];

  const [featuredBanner, ...pairBanners] = cards;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <SectionHeading
        title={settings.editorialShowcaseTitle || "Seasonal Collections"}
        subtitle={settings.editorialShowcaseSubtitle || "Handpicked formal, velvet & festive styles"}
      />

      <div className="space-y-5">
        {/* Top Wide Editorial Banner (Kapray Wala Campaign Style) */}
        <Link
          href={featuredBanner.link}
          className="group relative block w-full h-[300px] sm:h-[400px] lg:h-[460px] rounded-2xl overflow-hidden bg-[#1F1C18] shadow-md"
        >
          <Image
            src={featuredBanner.image}
            alt={featuredBanner.title}
            fill
            quality={95}
            loading="eager"
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />

          <div className="relative z-10 h-full flex flex-col justify-center px-7 sm:px-14 lg:px-16 max-w-xl text-white">
            <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.28em] text-[#E8DFD3]">
              {featuredBanner.kicker}
            </span>
            <h3 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight mt-2 leading-tight">
              {featuredBanner.title}
            </h3>
            <p className="font-serif italic text-sm sm:text-lg text-[#E8DFD3] mt-1.5 max-w-md">
              {featuredBanner.subtitle}
            </p>
            <div className="mt-5">
              <span className="inline-block border border-white/80 bg-transparent px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-white group-hover:bg-white group-hover:text-[#171717] transition-all">
                {featuredBanner.btnText}
              </span>
            </div>
          </div>
        </Link>

        {/* Bottom 2-Column Portrait Editorial Banners (Full Model & Outfit Visible) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {pairBanners.map((card, idx) => (
            <Link
              key={idx}
              href={card.link}
              className="group relative block w-full aspect-[4/5] rounded-2xl overflow-hidden bg-[#1F1C18] shadow-md"
            >
              <Image
                src={card.image}
                alt={card.title}
                fill
                quality={95}
                loading="eager"
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover object-[50%_20%] transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

              <div className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-9 text-white">
                <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#E8DFD3]">
                  {card.kicker}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight mt-1">
                  {card.title}
                </h3>
                <p className="font-serif italic text-xs sm:text-sm text-[#E8DFD3] mt-1 line-clamp-2 max-w-sm">
                  {card.subtitle}
                </p>
                <div className="mt-4">
                  <span className="inline-block border border-white/80 bg-transparent px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-white group-hover:bg-white group-hover:text-[#171717] transition-all">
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
