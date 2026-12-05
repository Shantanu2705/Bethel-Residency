import { BookingFlow } from '@/components/booking/BookingFlow';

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
  const params = await searchParams;
  const guestsNum = params.guests ? Number(params.guests) : undefined;
  const roomsNum = params.rooms ? Number(params.rooms) : undefined;

  return (
    <BookingFlow
      initialCheckIn={params.checkIn}
      initialCheckOut={params.checkOut}
      initialGuests={Number.isFinite(guestsNum) ? guestsNum : undefined}
      initialRooms={Number.isFinite(roomsNum) ? roomsNum : undefined}
      initialRoomType={params.room}
    />
  );
}
