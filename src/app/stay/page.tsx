import { Metadata } from "next";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { RoomCard } from "@/components/stay/RoomCard";
import { BookingForm } from "@/components/booking/BookingForm";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { getPageMetadata, getPublishedRooms, getSiteSettings } from "@/lib/cms/server";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  return await getPageMetadata("stay");
}

export default async function StayPage() {
  const [rooms, settings] = await Promise.all([
    getPublishedRooms(),
    getSiteSettings(),
  ]);

  const formRooms = rooms.map((r) => ({
    id: r.slug || r.id,
    name: r.title,
    pricePerNight: r.discountedPrice ?? r.price,
    desc: `${r.category} · ${settings.currencySymbol}${(r.discountedPrice ?? r.price).toLocaleString("en-IN")}/${r.priceUnit.replace("per ", "")}`,
  }));

  return (
    <main className="pt-32 pb-24 bg-brand-offwhite min-h-screen">
      <div className="container mx-auto px-6 md:px-12">
        <SectionHeading
          title="Rooms & Suites"
          subtitle="Discover our thoughtfully designed spaces, crafted to provide you with the perfect blend of comfort and elegance."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-16">
          {rooms.map((room) => (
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

        <div className="mt-32 max-w-4xl mx-auto" id="book-now">
          <SectionHeading
            title="Make a Reservation"
            subtitle="Book your stay with us directly for the best rates and personalized service."
          />
          <div className="mt-12">
            <BookingForm rooms={formRooms} taxRatePercent={settings.taxRatePercent} />
          </div>
        </div>

        <div className="mt-20 max-w-4xl mx-auto" id="room-enquiry">
          <EnquiryForm
            category="room"
            title="Need Help Choosing a Room?"
            subtitle="Send a quick room enquiry and our front desk will assist with availability or group rates."
            options={rooms.map((r) => ({ id: r.slug || r.id, label: r.title }))}
          />
        </div>
      </div>
    </main>
  );
}
