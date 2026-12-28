import type { Metadata } from "next";
import ShopPage from "@/app/shop/page";

export const revalidate = 60;

const COLLECTION_TITLES: Record<string, string> = {
  "new-arrivals": "New Arrivals",
  "new-in-2026": "New Arrivals",
  featured: "Featured Collection",
  bestsellers: "Bestsellers",
  "lawn-summer": "Lawn & Summer Collection",
  "lawn-formals": "Lawn Formals Collection",
  "chiffon-formal": "Chiffon & Formal Collection",
  silk: "Silk Collection",
  "net-formals": "Net Formals Collection",
  "organza-formals": "Organza Formals Collection",
  "bridal-maxies": "Bridal Maxies Collection",
  saries: "Sarees Collection",
  "winter-collection": "Winter Collection",
  sale: "Sale & Clearance",
};

interface CollectionPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const label =
    COLLECTION_TITLES[slug] ||
    slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

  return {
    title: `${label} | Tauheed Textile`,
    description: `Shop ${label} Pakistani women's clothing at Tauheed Textile. Authentic lawn, embroidered chiffon, raw silk and unstitched suits with Cash on Delivery nationwide.`,
    alternates: {
      canonical: `/collections/${slug}`,
    },
  };
}

export default async function CollectionPage({ params, searchParams }: CollectionPageProps) {
  const { slug } = await params;
  const sp = await searchParams;

  const mappedSearchParams: Record<string, string | undefined> = { ...sp };
  if (slug === "new-arrivals" || slug === "new-in-2026") {
    mappedSearchParams.isNewArrival = "true";
  } else if (slug === "featured") {
    mappedSearchParams.isFeatured = "true";
  } else if (slug === "bestsellers") {
    mappedSearchParams.isBestSeller = "true";
  } else {
    mappedSearchParams.category = slug;
  }

  const label =
    COLLECTION_TITLES[slug] ||
    slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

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
      {
        "@type": "ListItem",
        position: 2,
        name: label,
        item: `https://tauheedtextile.pk/collections/${slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ShopPage searchParams={Promise.resolve(mappedSearchParams) as any} />
    </>
  );
}
