import type { Metadata } from "next";
import Image from "next/image";
import { MapPin, Clock } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import {
  getAllTravelPackages,
  getPageMetadata,
  getSiteSettings,
  getWebsiteContent,
} from "@/lib/cms/server";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return await getPageMetadata("travel-guide");
}

export default async function TravelGuidePage() {
  const [content, packages, settings] = await Promise.all([
    getWebsiteContent(),
    getAllTravelPackages(),
    getSiteSettings(),
  ]);

  const published = packages.filter((p) => p.status === "published");

  return (
    <main className="pt-32 pb-24 bg-brand-offwhite min-h-screen">
      <div className="container mx-auto px-6 md:px-12">
        <SectionHeading
          title={content.travelHeroTitle}
          subtitle={content.travelHeroSubtitle}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-16">
          {published.map((dest) => (
            <div
              key={dest.id}
              className="group bg-white flex flex-col h-full border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500 overflow-hidden"
            >
              <div className="relative h-48 w-full overflow-hidden">
                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500 z-10" />
                <div className="absolute top-3 right-3 z-20 bg-brand-charcoal/85 text-white px-2.5 py-1 text-xs font-medium">
                  {settings.currencySymbol}
                  {Number(dest.discountedPrice ?? dest.price).toLocaleString("en-IN")}
                </div>
                <Image
                  src={dest.featuredImage || dest.images[0]}
                  alt={dest.destination}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                  className="object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
                />
              </div>
              <div className="p-6 flex flex-col flex-grow">
                <h3 className="font-serif text-xl mb-1 text-brand-charcoal">
                  {dest.destination}
                </h3>
                <div className="flex flex-wrap items-center gap-3 text-xs text-brand-green mb-3 font-medium uppercase tracking-wider">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {dest.distance}
                  </span>
                  <span className="inline-flex items-center gap-1 text-gray-500">
                    <Clock className="w-3 h-3" /> {dest.duration}
                  </span>
                </div>
                <p className="text-gray-500 text-sm mb-4 leading-relaxed flex-grow">
                  {dest.description}
                </p>
                {dest.itinerary.length > 0 && (
                  <div className="text-xs text-gray-500 pt-3 border-t border-gray-100">
                    <span className="font-medium text-brand-charcoal">Highlights: </span>
                    {dest.itinerary.slice(0, 3).join(" · ")}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-20 max-w-3xl mx-auto">
          <EnquiryForm
            category="travel"
            title="Request a Travel & Transfer Package"
            subtitle="Arrange private hill cabs, airport transfers, or sightseeing excursions with our travel desk."
            submitLabel="Send Travel Enquiry"
            options={published.map((p) => ({
              id: p.id,
              label: `${p.destination} — ${p.title}`,
            }))}
          />
        </div>
      </div>
    </main>
  );
}
