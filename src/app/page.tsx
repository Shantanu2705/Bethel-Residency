import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { WelcomeSection } from "@/components/home/WelcomeSection";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RoomCard } from "@/components/stay/RoomCard";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import Image from "next/image";
import { Coffee, Wifi, Car, ShieldCheck, Wind, Utensils, Star } from "lucide-react";
import {
  getAllTestimonials,
  getPageMetadata,
  getPublishedRooms,
  getSiteSettings,
  getWebsiteContent,
} from "@/lib/cms/server";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return await getPageMetadata("home");
}

export default async function Home() {
  const [content, rooms, testimonials, settings] = await Promise.all([
    getWebsiteContent(),
    getPublishedRooms(),
    getAllTestimonials(),
    getSiteSettings(),
  ]);

  const featuredRooms = rooms.filter((r) => r.featured).slice(0, 3);
  const displayRooms = featuredRooms.length > 0 ? featuredRooms : rooms.slice(0, 3);
  const publishedTestimonials = testimonials
    .filter((t) => t.status === "published")
    .slice(0, 3);

  const amenities = [
    { icon: Coffee, title: "Premium Hospitality", desc: "Attentive service to ensure your comfort." },
    { icon: Wind, title: "Peaceful Environment", desc: "Quiet surroundings for true relaxation." },
    { icon: Utensils, title: "Dining Experience", desc: "Delicious meals prepared with care." },
    { icon: Wifi, title: "High-Speed Wi-Fi", desc: "Stay connected throughout your stay." },
    { icon: Car, title: "Convenient Location", desc: "Easy access to local attractions." },
    { icon: ShieldCheck, title: "Safe & Secure", desc: "24/7 security for your peace of mind." },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Hero content={content} />
      <WelcomeSection content={content} />

      {/* Our Stays Section */}
      <section className="py-24 bg-brand-offwhite relative">
        <div className="container mx-auto px-6 md:px-12">
          <SectionHeading
            title="Find Your Perfect Stay"
            subtitle="Explore our thoughtfully designed accommodations, tailored to provide you with the utmost comfort and peace."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {displayRooms.map((room) => (
              <RoomCard
                key={room.id}
                id={room.slug || room.id}
                name={room.title}
                description={room.shortDescription}
                image={room.featuredImage || room.images[0]}
                capacity={`${room.maxOccupancy} Guests`}
                size={room.roomSize}
                amenities={room.amenities}
                pricePerNight={room.discountedPrice ?? room.price}
              />
            ))}
          </div>

          <div className="text-center">
            <Link href="/stay">
              <Button variant="outline" size="lg">
                View All Accommodations
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Experience Comfort (Amenities) */}
      <section className="py-24 bg-brand-charcoal text-brand-cream relative">
        <div className="container mx-auto px-6 md:px-12">
          <div className="max-w-3xl mb-16 mx-auto text-center">
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif mb-6 leading-tight">
              Experience Comfort
            </h2>
            <p className="text-gray-400 text-lg md:text-xl font-light leading-relaxed">
              Every detail at {settings.siteName} is crafted to make your stay effortless and memorable.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {amenities.map((item, idx) => (
              <div key={idx} className="flex flex-col items-center text-center group">
                <div className="w-16 h-16 rounded-full bg-brand-green/20 flex items-center justify-center mb-6 group-hover:bg-brand-green/40 transition-colors duration-300">
                  <item.icon className="w-8 h-8 text-brand-green" />
                </div>
                <h3 className="font-serif text-2xl mb-3">{item.title}</h3>
                <p className="text-gray-400 font-light leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Explore More Previews */}
      <section className="py-24 bg-brand-cream relative">
        <div className="container mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="group relative h-[500px] overflow-hidden flex items-end p-12">
              <div className="absolute inset-0 bg-black/35 group-hover:bg-black/45 transition-colors duration-500 z-10" />
              <Image
                src={content.diningPreviewImage}
                alt={content.diningPreviewTitle}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="relative z-20 text-brand-cream">
                <span className="text-sm uppercase tracking-widest font-medium mb-3 block text-brand-green">
                  Experience
                </span>
                <h3 className="font-serif text-4xl mb-4">{content.diningPreviewTitle}</h3>
                <p className="font-light max-w-sm mb-6 text-gray-200">
                  {content.diningPreviewDesc}
                </p>
                <Link
                  href="/dining"
                  className="inline-flex items-center gap-2 text-sm uppercase tracking-wider font-medium hover:text-brand-green transition-colors"
                >
                  Explore Dining &rarr;
                </Link>
              </div>
            </div>

            <div className="group relative h-[500px] overflow-hidden flex items-end p-12">
              <div className="absolute inset-0 bg-black/35 group-hover:bg-black/45 transition-colors duration-500 z-10" />
              <Image
                src={content.celebratePreviewImage}
                alt={content.celebratePreviewTitle}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="relative z-20 text-brand-cream">
                <span className="text-sm uppercase tracking-widest font-medium mb-3 block text-brand-green">
                  Events
                </span>
                <h3 className="font-serif text-4xl mb-4">{content.celebratePreviewTitle}</h3>
                <p className="font-light max-w-sm mb-6 text-gray-200">
                  {content.celebratePreviewDesc}
                </p>
                <Link
                  href="/celebrate"
                  className="inline-flex items-center gap-2 text-sm uppercase tracking-wider font-medium hover:text-brand-green transition-colors"
                >
                  Plan Your Celebration &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Guest Testimonials */}
      {publishedTestimonials.length > 0 && (
        <section className="py-24 bg-brand-offwhite border-t border-gray-200/70">
          <div className="container mx-auto px-6 md:px-12">
            <SectionHeading
              title="Guest Stories"
              subtitle="Warm words from travellers who made Bethel Residency their home away from home."
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
              {publishedTestimonials.map((item) => (
                <div
                  key={item.id}
                  className="bg-white p-8 border border-gray-100 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex gap-1 text-amber-500 mb-4">
                      {Array.from({ length: item.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4" fill="currentColor" />
                      ))}
                    </div>
                    <p className="text-gray-600 font-light italic leading-relaxed mb-6">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                  <div className="border-t border-gray-100 pt-4">
                    <p className="font-serif text-lg text-brand-charcoal">
                      {item.guestName}
                    </p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider mt-0.5">
                      {item.location} · {item.stayOrService}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
