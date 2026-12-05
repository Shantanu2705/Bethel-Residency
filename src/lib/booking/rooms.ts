export interface RoomOption {
  id: string;
  name: string;
  shortDesc: string;
  description: string;
  pricePerNight: number;
  capacity: string;
  size: string;
  image: string;
}

export const TAX_RATE = 0.18; // 18% GST

export const ROOM_OPTIONS: RoomOption[] = [
  {
    id: 'deluxe-room',
    name: 'Deluxe Stay',
    shortDesc: 'Premium AC',
    description:
      'Spacious and elegantly appointed, featuring premium bedding and modern amenities.',
    pricePerNight: 4500,
    capacity: '2 Guests',
    size: '320 sq ft',
    image:
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'family-suite',
    name: 'Family Suite',
    shortDesc: 'Luxury AC',
    description:
      'Perfect for families or groups, offering multiple beds, a comfortable lounge area, and generous space.',
    pricePerNight: 6500,
    capacity: '4 Guests',
    size: '450 sq ft',
    image:
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'premium-room',
    name: 'Comfortable Room',
    shortDesc: 'AC Included',
    description:
      'A cozy, well-lit space ideal for solo travelers or couples seeking a quiet, restful stay.',
    pricePerNight: 3200,
    capacity: '2 Guests',
    size: '250 sq ft',
    image:
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=800&auto=format&fit=crop',
  },
  {
    id: 'executive-suite',
    name: 'Executive Suite',
    shortDesc: 'Panoramic Suite',
    description:
      'Our finest accommodation with a separate living area, balcony, and luxury bath amenities.',
    pricePerNight: 8000,
    capacity: '2 Guests',
    size: '500 sq ft',
    image:
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?q=80&w=800&auto=format&fit=crop',
  },
];

// Aliases used in legacy BookingForm radio buttons
const ROOM_ALIASES: Record<string, { name: string; pricePerNight: number }> = {
  standard: { name: 'Standard (Non-AC)', pricePerNight: 2500 },
  'standard-ac': { name: 'Standard AC', pricePerNight: 3200 },
  deluxe: { name: 'Deluxe Stay', pricePerNight: 4500 },
  suite: { name: 'Executive Suite', pricePerNight: 8000 },
};

export function resolveRoomInfo(roomType: string): {
  id: string;
  name: string;
  pricePerNight: number;
} {
  const match = ROOM_OPTIONS.find((r) => r.id === roomType);
  if (match) {
    return {
      id: match.id,
      name: match.name,
      pricePerNight: match.pricePerNight,
    };
  }

  const alias = ROOM_ALIASES[roomType];
  if (alias) {
    return {
      id: roomType,
      name: alias.name,
      pricePerNight: alias.pricePerNight,
    };
  }

  throw new Error(`Unsupported room type: ${roomType}`);
}

export interface StayPricing {
  roomId: string;
  roomName: string;
  pricePerNight: number;
  nights: number;
  rooms: number;
  baseAmount: number;
  taxes: number;
  totalAmount: number;
  formattedTotal: string;
}

export function calculateStayPricing(params: {
  roomType: string;
  checkIn: string;
  checkOut: string;
  rooms?: number;
  overridePricePerNight?: number;
  overrideRoomName?: string;
  taxRatePercent?: number;
}): StayPricing {
  const { roomType, checkIn, checkOut } = params;
  const rooms = Math.max(1, Math.floor(params.rooms ?? 1));

  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

  if (Number.isNaN(checkInDate.getTime()) || Number.isNaN(checkOutDate.getTime())) {
    throw new Error('Invalid check-in or check-out date.');
  }

  const diffMs = checkOutDate.getTime() - checkInDate.getTime();
  const nights = Math.round(diffMs / (1000 * 60 * 60 * 24));
  if (nights <= 0) {
    throw new Error('Check-out date must be after check-in date.');
  }

  let roomId = roomType;
  let roomName = params.overrideRoomName ?? '';
  let pricePerNight = params.overridePricePerNight ?? 0;

  if (!pricePerNight || !roomName) {
    const resolved = resolveRoomInfo(roomType);
    roomId = resolved.id;
    roomName = roomName || resolved.name;
    pricePerNight = pricePerNight || resolved.pricePerNight;
  }

  const effectiveTaxRate =
    typeof params.taxRatePercent === 'number'
      ? params.taxRatePercent / 100
      : TAX_RATE;

  const baseAmount = pricePerNight * nights * rooms;
  const taxes = Math.round(baseAmount * effectiveTaxRate);
  const totalAmount = baseAmount + taxes;

  return {
    roomId,
    roomName,
    pricePerNight,
    nights,
    rooms,
    baseAmount,
    taxes,
    totalAmount,
    formattedTotal: totalAmount.toFixed(2),
  };
}
