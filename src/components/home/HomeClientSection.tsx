"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/shop/ProductCard";
import QuickViewModal from "@/components/shop/QuickViewModal";
import SectionHeading from "@/components/home/SectionHeading";

interface HomeClientSectionProps {
  featuredProducts: any[];
  newArrivals: any[];
  bestSellers: any[];
}

export default function HomeClientSection({
  featuredProducts,
  newArrivals,
  bestSellers,
}: HomeClientSectionProps) {
  const [quickViewProduct, setQuickViewProduct] = useState<any | null>(null);

  const sections = [
    {
      key: "new-arrivals",
      title: "New Arrivals",
      subtitle: "Discover what's new",
      href: "/collections/new-arrivals",
      products: newArrivals,
    },
    {
      key: "featured",
      title: "Featured Collection",
      subtitle: "Handpicked signature suits",
      href: "/collections/featured",
      products: featuredProducts,
    },
    {
      key: "bestsellers",
      title: "Bestsellers",
      subtitle: "Most loved by our customers",
      href: "/collections/bestsellers",
      products: bestSellers,
    },
  ].filter((sec) => sec.products && sec.products.length > 0);

  return (
    <div className="space-y-16 sm:space-y-20">
      {sections.map((sec) => (
        <section key={sec.key} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading title={sec.title} subtitle={sec.subtitle} className="mb-8" />

          {/* Grid of Product Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {sec.products.map((prod) => (
              <ProductCard
                key={`${sec.key}-${prod.id}`}
                id={prod.id}
                slug={prod.slug}
                title={prod.title}
                fabric={prod.fabric}
                basePrice={prod.basePrice}
                comparePrice={prod.comparePrice}
                salePrice={prod.salePrice}
                images={prod.images}
                isNewArrival={prod.isNewArrival}
                isBestSeller={prod.isBestSeller}
                isSale={prod.isSale}
                isPreOrder={prod.isPreOrder}
                variants={prod.variants}
                onQuickView={(p) => setQuickViewProduct(p)}
              />
            ))}
          </div>

          {/* View All Pill Button */}
          <div className="mt-10 flex justify-center">
            <Link
              href={sec.href}
              className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#171717] px-7 py-2.5 text-sm font-medium text-[#171717] hover:bg-[#171717] hover:text-white transition-all"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      ))}

      {/* Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
