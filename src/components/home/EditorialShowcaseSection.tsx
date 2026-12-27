import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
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
      image: settings.editorial1Image || "/assets/banners/banner-sale.jpg",
      kicker: settings.editorial1Kicker || "LIMITED OFFER",
      title: settings.editorial1Title || "New Year Sale 2027",
      subtitle: settings.editorial1Subtitle || "Up to 30% off",
      btnText: settings.editorial1BtnText || "Shop the Sale",
      link: settings.editorial1Link || "/shop?category=sale",
    },
    {
      image: settings.editorial2Image || "/assets/banners/banner-chiffon.jpg",
      kicker: settings.editorial2Kicker || "NATIONWIDE SHIPPING",
      title: settings.editorial2Title || "Free Delivery",
      subtitle: settings.editorial2Subtitle || "On orders over Rs. 10,000",
      btnText: settings.editorial2BtnText || "Shop Now",
      link: settings.editorial2Link || "/shop",
    },
    {
      image: settings.editorial3Image || "/assets/products/prod-aira-velvet.jpg",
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

      <div className="space-y-6">
        {/* Top Asymmetric Split Banner (Direction C — Framed Photo + Ivory Copy Panel, Zero Text Over Faces) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-[#FAF8F5] border border-[#E7E1D8]">
          <div className="lg:col-span-5 p-7 sm:p-10 lg:p-12 flex flex-col justify-center items-start space-y-3 order-2 lg:order-1">
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6652]">
              {featuredBanner.kicker}
            </span>
            <h3 className="font-serif text-2xl sm:text-4xl font-bold text-[#171717] tracking-tight leading-tight">
              {featuredBanner.title}
            </h3>
            <p className="font-sans text-sm text-[#6B6259]">
              {featuredBanner.subtitle}
            </p>
            <div className="pt-2">
              <Link
                href={featuredBanner.link}
                className="group inline-flex items-center gap-2 bg-[#171717] hover:bg-[#2A2622] text-[#FAF8F5] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
              >
                <span>{featuredBanner.btnText}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 relative h-[280px] sm:h-[360px] lg:h-[420px] bg-[#F0EBE3] order-1 lg:order-2">
            <Image
              src={featuredBanner.image}
              alt={featuredBanner.title}
              fill
              quality={95}
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover object-top"
            />
          </div>
        </div>

        {/* Bottom 2-Column Framed Editorial Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pairBanners.map((card, idx) => (
            <div
              key={idx}
              className="rounded-2xl overflow-hidden bg-[#FAF8F5] border border-[#E7E1D8] flex flex-col"
            >
              <div className="relative h-[260px] sm:h-[320px] w-full bg-[#F0EBE3]">
                <Image
                  src={card.image}
                  alt={card.title}
                  fill
                  quality={95}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover object-top"
                />
              </div>

              <div className="p-6 sm:p-8 flex flex-col items-start space-y-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7A6652]">
                  {card.kicker}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
                  {card.title}
                </h3>
                <p className="font-sans text-sm text-[#6B6259]">
                  {card.subtitle}
                </p>
                <div className="pt-2">
                  <Link
                    href={card.link}
                    className="group inline-flex items-center gap-2 bg-[#171717] hover:bg-[#2A2622] text-[#FAF8F5] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
                  >
                    <span>{card.btnText}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
