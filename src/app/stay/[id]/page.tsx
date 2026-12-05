import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { getPublicSiteUrl, getRoomBySlug, getSiteSettings } from "@/lib/cms/server";
import Image from "next/image";
import Link from "next/link";
import { Users, Maximize, Check, BedDouble } from "lucide-react";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const room = await getRoomBySlug(id);
  if (!room) {
    return { title: "Room Not Found | Bethel Residency" };
  }
  return {
    title: `${room.title} | Bethel Residency`,
    description: room.shortDescription,
    openGraph: {
      title: `${room.title} | Bethel Residency`,
      description: room.shortDescription,
      images: room.featuredImage ? [{ url: room.featuredImage }] : undefined,
    },
  };
}

export default async function RoomDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [room, settings] = await Promise.all([
    getRoomBySlug(id),
    getSiteSettings(),
  ]);

  if (!room) {
    notFound();
  }

  const effectivePrice = room.discountedPrice ?? room.price;
  const hasDiscount =
    typeof room.discountedPrice === "number" && room.discountedPrice < room.price;
  const galleryImages =
    room.images.length > 0 ? room.images : [room.featuredImage].filter(Boolean);
  const baseUrl = getPublicSiteUrl();

  const roomJsonLd = {
    "@context": "https://schema.org",
    "@type": "HotelRoom",
    name: room.title,
    description: room.detailedDescription || room.shortDescription,
    image: galleryImages,
    url: `${baseUrl}/stay/${encodeURIComponent(room.slug || room.id)}`,
    occupancy: {
      "@type": "QuantitativeValue",
      maxValue: room.maxOccupancy,
    },
    offers: {
      "@type": "Offer",
      price: effectivePrice,
      priceCurrency: settings.currency || "INR",
      availability:
        room.availabilityStatus === "sold_out"
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
    },
  };

  return (
    <main className="pt-32 pb-24 min-h-screen bg-brand-offwhite">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(roomJsonLd) }}
      />
      <div className="container mx-auto px-6 md:px-12">
        <div className="mb-12">
          <Link
            href="/stay"
            className="text-sm font-medium uppercase tracking-wider text-brand-green hover:text-brand-charcoal transition-colors"
          >
            &larr; Back to Stays
          </Link>
        </div>

        <SectionHeading
          title={room.title}
          subtitle={room.shortDescription}
          align="left"
          className="mb-12"
        />

        <div className="flex flex-col lg:flex-row gap-16">
          <div className="w-full lg:w-2/3 space-y-10">
            <div className="relative aspect-video w-full overflow-hidden shadow-xl rounded-sm">
              <Image
                src={room.featuredImage || galleryImages[0]}
                alt={room.title}
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover"
              />
            </div>

            {galleryImages.length > 1 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {galleryImages.map((imgUrl, idx) => (
                  <div
                    key={`${imgUrl}-${idx}`}
                    className="relative aspect-video overflow-hidden rounded-sm shadow"
                  >
                    <Image
                      src={imgUrl}
                      alt={`${room.title} photo ${idx + 1}`}
                      fill
                      sizes="(max-width: 768px) 50vw, 22vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            {room.videos.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-2xl font-serif text-brand-charcoal">
                  Room Tour Video
                </h3>
                <video
                  src={room.videos[0]}
                  controls
                  muted
                  playsInline
                  preload="none"
                  poster={room.featuredImage}
                  className="w-full rounded-sm shadow-lg max-h-[420px] bg-black"
                />
              </div>
            )}

            <div>
              <h3 className="text-3xl font-serif text-brand-charcoal mb-4">
                Room Overview
              </h3>
              <p className="text-gray-600 font-light leading-relaxed">
                {room.detailedDescription || room.shortDescription}
              </p>
            </div>

            <div>
              <h3 className="text-2xl font-serif text-brand-charcoal mb-6">
                Amenities &amp; Facilities
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-600 font-light">
                {[...room.amenities, ...room.facilities].map((amenity, i) => (
                  <li key={`${amenity}-${i}`} className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-brand-green shrink-0" />
                    {amenity}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6">
              <EnquiryForm
                category="room"
                title={`Enquire About ${room.title}`}
                subtitle="Have specific dates or special requests? Send us a room enquiry directly."
                options={[{ id: room.slug || room.id, label: room.title }]}
                defaultOption={room.slug || room.id}
              />
            </div>
          </div>

          <div className="w-full lg:w-1/3">
            <div className="bg-white p-8 shadow-xl border border-gray-100 sticky top-32">
              <h3 className="text-2xl font-serif text-brand-charcoal mb-6 border-b border-gray-100 pb-4">
                Reservation
              </h3>

              <div className="flex flex-wrap items-center gap-4 mb-8 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-brand-green" />
                  <span>Up to {room.maxOccupancy} Guests</span>
                </div>
                <div className="w-px h-4 bg-gray-200" />
                <div className="flex items-center gap-2">
                  <Maximize className="w-4 h-4 text-brand-green" />
                  <span>{room.roomSize}</span>
                </div>
                <div className="w-px h-4 bg-gray-200" />
                <div className="flex items-center gap-2">
                  <BedDouble className="w-4 h-4 text-brand-green" />
                  <span>{room.bedType}</span>
                </div>
              </div>

              <div className="mb-8">
                <span className="block text-sm uppercase tracking-widest text-gray-500 mb-1">
                  Rate
                </span>
                <div className="flex items-baseline gap-2.5">
                  <span className="text-3xl font-serif text-brand-charcoal">
                    {settings.currencySymbol}
                    {effectivePrice.toLocaleString("en-IN")}{" "}
                    <span className="text-sm font-sans text-gray-400 font-light">
                      / {room.priceUnit.replace("per ", "")}
                    </span>
                  </span>
                  {hasDiscount && (
                    <span className="text-sm text-gray-400 line-through">
                      {settings.currencySymbol}
                      {room.price.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  + {settings.taxRatePercent}% GST applicable at checkout
                </p>
              </div>

              {room.availabilityStatus === "available" ||
              room.availabilityStatus === "limited" ? (
                <Link
                  href={`/booking?room=${encodeURIComponent(room.slug || room.id)}`}
                  className="block w-full"
                >
                  <Button size="lg" className="w-full">
                    Book This Stay
                  </Button>
                </Link>
              ) : (
                <Button size="lg" className="w-full" disabled>
                  Currently Unavailable
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
