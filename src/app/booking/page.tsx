import { BookingFlow } from '@/components/booking/BookingFlow';
import { getPublishedRooms, getSiteSettings } from '@/lib/cms/server';

export const dynamic = 'force-dynamic';

interface BookingPageProps {
  searchParams: Promise<{
    checkIn?: string;
    checkOut?: string;
    guests?: string;
    rooms?: string;
    room?: string;
  }>;
}

export default async function BookingPage({ searchParams }: BookingPageProps) {
  const [params, cmsRooms, settings] = await Promise.all([
    searchParams,
    getPublishedRooms(),
    getSiteSettings(),
  ]);

  const guestsNum = params.guests ? Number(params.guests) : undefined;
  const roomsNum = params.rooms ? Number(params.rooms) : undefined;

  const availableRooms = cmsRooms.map((r) => ({
    id: r.slug || r.id,
    name: r.title,
    shortDesc: r.category,
    description: r.shortDescription,
    pricePerNight: r.discountedPrice ?? r.price,
    capacity: `${r.maxOccupancy} Guests`,
    size: r.roomSize,
    image: r.featuredImage || r.images[0] || '',
  }));

  return (
    <BookingFlow
      initialCheckIn={params.checkIn}
      initialCheckOut={params.checkOut}
      initialGuests={Number.isFinite(guestsNum) ? guestsNum : undefined}
      initialRooms={Number.isFinite(roomsNum) ? roomsNum : undefined}
      initialRoomType={params.room}
      availableRooms={availableRooms}
      taxRatePercent={settings.taxRatePercent}
    />
  );
}
