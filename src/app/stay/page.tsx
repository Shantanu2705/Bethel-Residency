import { SectionHeading } from "@/components/ui/SectionHeading";
import { RoomCard } from "@/components/stay/RoomCard";
import { BookingForm } from "@/components/booking/BookingForm";
import { Metadata } from "next";
import { ROOM_OPTIONS } from "@/lib/booking/rooms";

export const metadata: Metadata = {
  title: "Rooms & Suites | Bethel Residency",
  description: "Explore our luxurious deluxe rooms and family suites. Book your stay directly for the best rates at Bethel Residency.",
};

export default function StayPage() {
  const allRooms = ROOM_OPTIONS.map((room) => ({
    ...room,
    amenities: ["Premium Bedding", "Free Wi-Fi", "En-suite Bath"],
  }));

  return (
    <main className="pt-32 pb-24 bg-brand-offwhite min-h-screen">
      <div className="container mx-auto px-6 md:px-12">
        <SectionHeading 
          title="Rooms & Suites" 
          subtitle="Discover our thoughtfully designed spaces, crafted to provide you with the perfect blend of comfort and elegance."
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-16">
          {allRooms.map((room) => (
            <RoomCard key={room.id} {...room} />
          ))}
        </div>
        
        <div className="mt-32 max-w-4xl mx-auto" id="book-now">
          <SectionHeading 
            title="Make a Reservation" 
            subtitle="Book your stay with us directly for the best rates and personalized service."
          />
          <div className="mt-12">
            <BookingForm />
          </div>
        </div>
      </div>
    </main>
  );
}
