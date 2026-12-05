import type { Metadata } from "next";
import Image from "next/image";
import { Check } from "lucide-react";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import {
  getAllCelebrations,
  getPageMetadata,
  getSiteSettings,
  getWebsiteContent,
} from "@/lib/cms/server";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return await getPageMetadata("celebrate");
}

export default async function CelebratePage() {
  const [content, celebrations, settings] = await Promise.all([
    getWebsiteContent(),
    getAllCelebrations(),
    getSiteSettings(),
  ]);

  const published = celebrations.filter((c) => c.status === "published");
  const primaryImage =
    published[0]?.featuredImage ||
    "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=1400&auto=format&fit=crop";
  const galleryPhotos = published.flatMap((p) => p.images).slice(0, 2);

  return (
    <main className="pt-32 pb-24 bg-brand-offwhite min-h-screen">
      <div className="container mx-auto px-6 md:px-12 mb-16 text-center">
        <h1 className="text-5xl md:text-7xl font-serif text-brand-charcoal mb-6">
          {content.celebrateHeroTitle}
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto text-lg md:text-xl font-light">
          {content.celebrateHeroSubtitle}
        </p>
      </div>

      {/* Packages Showcase */}
      {published.length > 0 && (
        <div className="container mx-auto px-6 md:px-12 mb-20 grid grid-cols-1 md:grid-cols-2 gap-8">
          {published.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white border border-gray-100 shadow-lg overflow-hidden flex flex-col"
            >
              {pkg.featuredImage && (
                <div className="relative h-64 w-full">
                  <Image
                    src={pkg.featuredImage}
                    alt={pkg.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              )}
              <div className="p-8 flex-1 flex flex-col">
                <div className="flex justify-between items-start gap-4 mb-2">
                  <span className="text-xs uppercase tracking-widest text-brand-green font-medium">
                    {pkg.category} · {pkg.capacity}
                  </span>
                  <span className="text-lg font-serif text-brand-charcoal">
                    {settings.currencySymbol}
                    {Number(pkg.discountedPrice ?? pkg.price).toLocaleString("en-IN")}
                    <span className="text-xs font-sans text-gray-500">
                      {" "}
                      / {pkg.pricingType}
                    </span>
                  </span>
                </div>
                <h2 className="text-2xl font-serif text-brand-charcoal mb-3">
                  {pkg.title}
                </h2>
                <p className="text-gray-600 text-sm font-light mb-5 leading-relaxed">
                  {pkg.description}
                </p>
                {pkg.inclusions.length > 0 && (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-600 mt-auto pt-4 border-t border-gray-100">
                    {pkg.inclusions.map((inc, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-brand-green shrink-0" />
                        {inc}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="container mx-auto px-6 md:px-12 flex flex-col lg:flex-row gap-16 items-start">
        <div className="w-full lg:w-1/2">
          <div className="relative aspect-[4/3] w-full shadow-2xl rounded-sm overflow-hidden mb-8">
            <Image
              src={primaryImage}
              alt="Celebration Setup"
              fill
              priority
              fetchPriority="high"
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="relative aspect-square w-full shadow-md rounded-sm overflow-hidden">
              <Image
                src={
                  galleryPhotos[0] ||
                  "https://images.unsplash.com/photo-1522228115018-d838bcce5c3a?q=80&w=800&auto=format&fit=crop"
                }
                alt="Gathering"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-square w-full shadow-md rounded-sm overflow-hidden">
              <Image
                src={
                  galleryPhotos[1] ||
                  "/images/celebration-dinner.jpg"
                }
                alt="Celebration Dinner"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="w-full lg:w-1/2">
          <EnquiryForm
            category="celebration"
            title="Plan Your Event"
            subtitle="Fill out the form below and our team will get in touch to help organize your perfect event."
            submitLabel="Send Event Enquiry"
            options={published.map((p) => ({ id: p.id, label: p.title }))}
          />
        </div>
      </div>
    </main>
  );
}
