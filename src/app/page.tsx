import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles, Truck, ShieldCheck, RotateCcw, Star, Play, ShoppingBag, Film, Package } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/settings";
import HomeClientSection from "@/components/home/HomeClientSection";
import HeroBannerSlider from "@/components/home/HeroBannerSlider";
import RunwayReelsSection from "@/components/home/RunwayReelsSection";
import EditorialShowcaseSection from "@/components/home/EditorialShowcaseSection";
import HomeCategoriesSection from "@/components/home/HomeCategoriesSection";
import HomeReviewsSlider from "@/components/home/HomeReviewsSlider";
import { FALLBACK_PRODUCTS, FALLBACK_CATEGORIES } from "@/lib/fallbackProducts";

export const revalidate = 60;

export default async function HomePage() {
  let settings: any = { showCategories: true, showTrending: true, showVideos: true, showReviews: true };
  let categories: any[] = [
    { id: "1", name: "Lawn & Summer", slug: "lawn-summer", image: "/assets/cat-lawn-summer.jpg" },
    { id: "2", name: "Chiffon & Formal", slug: "chiffon-formal", image: "/assets/cat-chiffon-formal.jpg" },
    { id: "3", name: "Silk", slug: "silk", image: "/assets/cat-pret-readytowear.jpg" },
    { id: "4", name: "Net Formals", slug: "net-formals", image: "/assets/cat-wedding-luxury.jpg" },
    { id: "5", name: "Organza Formals", slug: "organza-formals", image: "/assets/cat-chiffon-formal.jpg" },
    { id: "6", name: "Bridal Maxies", slug: "bridal-maxies", image: "/assets/cat-wedding-luxury.jpg" },
    { id: "7", name: "Sarees", slug: "saries", image: "/assets/cat-chiffon-formal.jpg" },
    { id: "8", name: "Lawn Formals", slug: "lawn-formals", image: "/assets/cat-lawn-summer.jpg" },
    { id: "9", name: "Winter Collection", slug: "winter-collection", image: "/assets/cat-lawn-summer.jpg" },
  ];
  let featuredProducts: any[] = [];
  let newArrivals: any[] = [];
  let bestSellers: any[] = [];
  let videos: any[] = [];
  let reviews: any[] = [];

  try {
    const productCardSelect = {
      id: true,
      title: true,
      slug: true,
      sku: true,
      fabric: true,
      pieceCount: true,
      weight: true,
      basePrice: true,
      salePrice: true,
      comparePrice: true,
      inStock: true,
      isNewArrival: true,
      isBestSeller: true,
      isFeatured: true,
      isSale: true,
      isPreOrder: true,
      images: {
        orderBy: { displayOrder: "asc" as const },
        take: 2,
        select: { id: true, url: true, alt: true },
      },
      variants: {
        select: {
          id: true,
          size: true,
          color: true,
          stitchedType: true,
          priceAdjustment: true,
          stockQuantity: true,
        },
      },
    };

    const [fetchedSettings, fetchedCats, featProds, newProds, bestProds, fetchedVideos, fetchedReviews, prodsWithVideo] = await Promise.all([
      getSiteSettings(),
      prisma.category.findMany({
        orderBy: { displayOrder: "asc" },
        select: { id: true, name: true, slug: true, image: true },
        take: 12,
      }),
      prisma.product.findMany({
        where: { isFeatured: true },
        select: productCardSelect,
        take: 4,
      }),
      prisma.product.findMany({
        where: { isNewArrival: true },
        select: productCardSelect,
        take: 4,
      }),
      prisma.product.findMany({
        where: { isBestSeller: true },
        select: productCardSelect,
        take: 4,
      }),
      prisma.watchBuyVideo.findMany({
        where: { isActive: true },
        include: {
          product: {
            select: {
              id: true,
              title: true,
              slug: true,
              basePrice: true,
              images: { take: 1, select: { url: true } },
            },
          },
        },
        orderBy: { displayOrder: "asc" },
        take: 4,
      }),
      prisma.review.findMany({
        where: { isApproved: true },
        include: {
          product: {
            select: { id: true, title: true, slug: true },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.product.findMany({
        where: {
          videoUrl: { not: null },
        },
        select: {
          id: true,
          title: true,
          slug: true,
          basePrice: true,
          videoUrl: true,
          images: { take: 1, select: { url: true } },
        },
        take: 8,
      }),
    ]);

    if (fetchedSettings) settings = fetchedSettings;
    if (fetchedCats && fetchedCats.length > 0) categories = fetchedCats;
    if (featProds && featProds.length > 0) featuredProducts = featProds;
    if (newProds && newProds.length > 0) newArrivals = newProds;
    if (bestProds && bestProds.length > 0) bestSellers = bestProds;
    if (fetchedReviews) reviews = fetchedReviews;

    const productVideoReels = (prodsWithVideo || [])
      .filter((p: any) => p.videoUrl && p.videoUrl.trim() !== "")
      .map((p: any) => ({
        id: `prod-reel-${p.id}`,
        title: p.title,
        videoUrl: p.videoUrl,
        product: {
          id: p.id,
          title: p.title,
          slug: p.slug,
          basePrice: p.basePrice,
          images: p.images,
        },
      }));

    videos = [...(fetchedVideos || []), ...productVideoReels].slice(0, 6);
  } catch (dbError) {
    console.warn("Database cold start / connection retry:", dbError);
  }

  // Graceful fallback: Storefront will ALWAYS display products & runway reels even during database cold-start
  if (!categories || categories.length === 0) {
    categories = FALLBACK_CATEGORIES;
  }
  if (!featuredProducts || featuredProducts.length === 0) {
    featuredProducts = FALLBACK_PRODUCTS.filter((p) => p.isFeatured);
  }
  if (!newArrivals || newArrivals.length === 0) {
    newArrivals = FALLBACK_PRODUCTS.filter((p) => p.isNewArrival);
  }
  if (!bestSellers || bestSellers.length === 0) {
    bestSellers = FALLBACK_PRODUCTS.filter((p) => p.isBestSeller);
  }
  if (!videos || videos.length === 0) {
    videos = [
      {
        id: "fallback-reel-1",
        title: "Nafasat Chiffon Luxury Edit",
        videoUrl: "/assets/runway-walk-1.mp4",
        product: {
          id: "prod-1",
          title: "Nafasat Hand-Embellished Chiffon",
          slug: "nafasat-hand-embellished-chiffon-luxury-formal",
          basePrice: 16500,
          images: [{ url: "/assets/products/prod-bano-printed.jpg" }],
        },
      },
      {
        id: "fallback-reel-2",
        title: "Armani Schiffli Lawn Showcase",
        videoUrl: "/assets/runway-walk-2.mp4",
        product: {
          id: "prod-2",
          title: "Armani Schiffli Embroidered Lawn 3pc",
          slug: "armani-schiffli-embroidered-lawn-3pc",
          basePrice: 12500,
          images: [{ url: "/assets/products/prod-gule-noor.jpg" }],
        },
      },
      {
        id: "fallback-reel-3",
        title: "Zehra Emerald Runway Walk",
        videoUrl: "/assets/runway-walk-1.mp4",
        product: {
          id: "prod-3",
          title: "Trendz Raw Silk Luxury Pret",
          slug: "trendz-raw-silk-luxury-pret",
          basePrice: 14500,
          images: [{ url: "/assets/products/prod-meher-coord.jpg" }],
        },
      },
      {
        id: "fallback-reel-4",
        title: "Royal Barat Bridal Kalidar",
        videoUrl: "/assets/runway-walk-2.mp4",
        product: {
          id: "prod-4",
          title: "Noor-e-Jahan Handcrafted Bridal Barat",
          slug: "noor-e-jahan-handcrafted-bridal-barat",
          basePrice: 48500,
          images: [{ url: "/assets/products/prod-bano-printed.jpg" }],
        },
      },
    ];
  }

  const FALLBACK_REVIEWS = [
    {
      id: "fallback-rev-1",
      customerName: "Fatima Zahra",
      reviewerCity: "Lahore, DHA Phase 5",
      rating: 5,
      title: "Original Swiss Lawn & Breathtaking Embroidery!",
      comment:
        "Alhamdulillah received my parcel today! Fabric bohot soft aur breathable hai, embroidery ki finishing 100% picture jaisi hai. Summer weddings aur daily wear k liye perfect choice. Highly recommended!",
      imageUrl: "/assets/prod-nafasat.jpg",
    },
    {
      id: "fallback-rev-2",
      customerName: "Maham Khan",
      reviewerCity: "Multan, Cantt",
      rating: 5,
      title: "Advance Payment 2% Discount Received",
      comment:
        "EasyPaisa se advance payment ki thi, flat 2% off mil gaya aur receipt upload karne par foran confirmation message aa gaya WhatsApp pe. Customer service bohot cooperative aur polite hai.",
      imageUrl: "/assets/reel-1.jpg",
    },
    {
      id: "fallback-rev-3",
      customerName: "Ayesha Bilal",
      reviewerCity: "Karachi, Clifton",
      rating: 5,
      title: "Express 2 Days Delivery Karachi",
      comment:
        "Karachi mein order karne ke 2 din baad hi courier rider aa gaya. COD payment easily ho gayi. Chiffon dupatta ka fall bohot zabardast hai. Tauheed Textile ka kapra waqai genuine aur branded quality ka hai.",
      imageUrl: "/assets/prod-armani.jpg",
    },
    {
      id: "fallback-rev-4",
      customerName: "Zainab Farooq",
      reviewerCity: "Islamabad, F-7",
      rating: 5,
      title: "Master Stitching & Custom Sizing",
      comment:
        "Maine WhatsApp concierge pe tailor made stitching karwayi thi. Fit bilkul accurate aaya hai, koi alter karwane ki zaroorat nahi pari. Resham tilla work is so neat and elegant!",
      imageUrl: "/assets/prod-bridal.jpg",
    },
    {
      id: "fallback-rev-5",
      customerName: "Hira Siddiqui",
      reviewerCity: "Rawalpindi, Bahria Town",
      rating: 5,
      title: "Pure Organza & Silk Border Finishing",
      comment:
        "Bhai ki shadi k liye suit mangwaya tha. Dupatta aur daman pe embroidery bohat bariki se ki gayi hai. Sab rishtedaar tareef kar rahay thay. Packaging box bhi luxury boutique style tha.",
      imageUrl: "/assets/prod-alhassan.jpg",
    },
    {
      id: "fallback-rev-6",
      customerName: "Anum Javed",
      reviewerCity: "Sialkot",
      rating: 5,
      title: "Pocket Friendly Luxury Fashion",
      comment:
        "Designer boutique se 25,000 ka suit lene ke bajaye Tauheed Textile se mangwaya. Fabric aur look same high-end designer wali hai at half the price. Will definitely shop again for Eid!",
      imageUrl: "/assets/reel-2.jpg",
    },
  ];

  if (!reviews || reviews.length === 0) {
    reviews = FALLBACK_REVIEWS;
  }

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Tauheed Textile",
    url: "https://tauheedtextile.pk",
    logo: "https://tauheedtextile.pk/assets/logo.png",
    telephone: "+92-340-0262732",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Shop G22, New Qurtaba Market, Opposite Qurtaba Masjid, Bahadurabad",
      addressLocality: "Karachi",
      addressCountry: "PK",
    },
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Tauheed Textile",
    url: "https://tauheedtextile.pk",
    potentialAction: {
      "@type": "SearchAction",
      target: "https://tauheedtextile.pk/shop?search={search_term_string}",
      "query-input": "required name=search_term_string",
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://tauheedtextile.pk",
      },
    ],
  };

  return (
    <div className="bg-[#F8F5F0] space-y-16 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* 1. AUTO-MOVING 4-BANNER HERO (LIMELIGHT STYLE) */}
      <HeroBannerSlider settings={settings} />

      {/* EDITORIAL SEO INTRO (H1) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 text-center -mt-8">
        <h1 className="font-serif text-xl sm:text-2xl md:text-3xl font-bold text-[#171717] tracking-tight">
          Pakistani Lawn, Chiffon &amp; Luxury Pret for Women
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-[#6B6259] max-w-2xl mx-auto">
          Tauheed Textile brings authentic Pakistani lawn, embroidered chiffon, raw silk and unstitched collections with Cash on Delivery nationwide.
        </p>
      </section>

      {/* 2. CURATED CATEGORIES (HORIZONTAL SCROLLABLE LEFT TO RIGHT) */}
      {settings.showCategories && (
        <HomeCategoriesSection
          categories={categories.length > 0 ? categories : FALLBACK_CATEGORIES}
          title={settings.categoriesTitle}
          subtitle={settings.categoriesSubtitle}
        />
      )}

      {/* 3. NEW ARRIVALS / TABS */}
      {settings.showTrending !== false && (
        <HomeClientSection 
          featuredProducts={featuredProducts} 
          newArrivals={newArrivals} 
          bestSellers={bestSellers} 
        />
      )}

      {/* 4. RUNWAY WATCH & BUY (HORIZONTAL SCROLLABLE) */}
      {settings.showVideos && videos.length > 0 && (
        <RunwayReelsSection videos={videos} title={settings.videosTitle} />
      )}

      {/* 4B. EDITORIAL SEASONAL SHOWCASE (AFTER RUNWAY REELS) */}
      {settings.showEditorialShowcase !== false && (
        <EditorialShowcaseSection settings={settings} />
      )}

      {/* 5. WHY SHOP WITH US (TRUST PERKS) */}
      <section className="bg-[#F0EBE3] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
            <div className="flex flex-col items-center">
              <Truck className="w-8 h-8 text-[#7A6652] mb-3" />
              <p className="font-semibold text-sm text-[#171717]">COD &amp; 2% Off Advance</p>
              <p className="text-xs text-[#6B6259] mt-1">Bank Transfer &amp; EasyPaisa</p>
            </div>
            <div className="flex flex-col items-center">
              <Package className="w-8 h-8 text-[#7A6652] mb-3" />
              <p className="font-semibold text-sm text-[#171717]">Nationwide Delivery</p>
              <p className="text-xs text-[#6B6259] mt-1">5–7 Working Days</p>
            </div>
            <div className="flex flex-col items-center">
              <RotateCcw className="w-8 h-8 text-[#7A6652] mb-3" />
              <p className="font-semibold text-sm text-[#171717]">7-Day Exchange</p>
              <p className="text-xs text-[#6B6259] mt-1">Hassle-Free Exchange</p>
            </div>
            <div className="flex flex-col items-center">
              <ShieldCheck className="w-8 h-8 text-[#7A6652] mb-3" />
              <p className="font-semibold text-sm text-[#171717]">Authentic Fabric</p>
              <p className="text-xs text-[#6B6259] mt-1">100% Premium Quality</p>
            </div>
          </div>
        </div>
      </section>


      {/* 7. CUSTOMER REVIEWS (SLIDABLE LEFT TO RIGHT) */}
      {settings.showReviews && reviews.length > 0 && (
        <HomeReviewsSlider
          reviews={reviews.slice(0, 6)}
          title={settings.reviewsTitle || "Customer Reviews"}
          subtitle="Trusted by women across Pakistan"
        />
      )}
    </div>
  );
}
