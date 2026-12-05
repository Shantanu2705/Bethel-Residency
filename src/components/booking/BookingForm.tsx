'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { calculateStayPricing } from '@/lib/booking/rooms';
import { isValidPhone } from '@/lib/validation/forms';
import toast from 'react-hot-toast';

export interface FormRoomOption {
  id: string;
  name: string;
  pricePerNight?: number;
  desc: string;
}

const DEFAULT_FORM_ROOMS: FormRoomOption[] = [
  { id: 'standard', name: 'Standard', pricePerNight: 2500, desc: 'Non-AC · ₹2,500/night' },
  { id: 'standard-ac', name: 'Standard AC', pricePerNight: 3200, desc: 'AC Included · ₹3,200/night' },
  { id: 'deluxe', name: 'Deluxe', pricePerNight: 4500, desc: 'Premium AC · ₹4,500/night' },
  { id: 'suite', name: 'Suite', pricePerNight: 8000, desc: 'Luxury AC · ₹8,000/night' },
];

export function BookingForm({
  rooms = DEFAULT_FORM_ROOMS,
  taxRatePercent = 18,
}: {
  rooms?: FormRoomOption[];
  taxRatePercent?: number;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [roomType, setRoomType] = useState(rooms[0]?.id || 'deluxe');
  const [paymentOption, setPaymentOption] = useState<'online' | 'hotel'>('online');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedRoom = rooms.find((r) => r.id === roomType) || rooms[0];

  const pricing = useMemo(() => {
    if (!checkIn || !checkOut || !selectedRoom) return null;
    try {
      return calculateStayPricing({
        roomType: selectedRoom.id,
        checkIn,
        checkOut,
        rooms: 1,
        overridePricePerNight: selectedRoom.pricePerNight,
        overrideRoomName: selectedRoom.name,
        taxRatePercent,
      });
    } catch {
      return null;
    }
  }, [selectedRoom, checkIn, checkOut, taxRatePercent]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const customerName = String(formData.get('customerName') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const phone = String(formData.get('phone') ?? '').trim();

    const nextErrors: Record<string, string> = {};
    if (customerName.length < 2) {
      nextErrors.customerName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!isValidPhone(phone)) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }
    if (!checkIn) {
      nextErrors.checkIn = 'Please select a check-in date.';
    }
    if (!checkOut || (checkIn && new Date(checkOut) <= new Date(checkIn))) {
      nextErrors.checkOut = 'Check-out date must be after check-in date.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error(Object.values(nextErrors)[0]);
      return;
    }

    setErrors({});
    const payload = {
      customerName,
      email,
      phone,
      checkIn,
      checkOut,
      roomType: selectedRoom.id,
      guests: parseInt(String(formData.get('guests') ?? '2'), 10),
      rooms: 1,
      userId: user?.uid || undefined,
      paymentOption,
    };

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/payment/icici/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        toast.error(data.error || 'Failed to submit booking');
        setIsSubmitting(false);
        return;
      }

      if (data.mode === 'online' && data.redirectUrl) {
        window.location.href = data.redirectUrl;
        return;
      }

      toast.success('Reservation confirmed! Pay at hotel upon arrival.');
      router.push(
        `/booking/status?bookingId=${encodeURIComponent(data.bookingId)}&mode=hotel`
      );
    } catch {
      toast.error('Network error while submitting booking');
      setIsSubmitting(false);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-xl shadow-black/5 border border-gray-100">
      <h3 className="text-2xl font-semibold mb-6">Book Your Stay</h3>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="customerName" className="text-sm font-medium text-gray-700">
              Full Name <span className="text-red-600">*</span>
            </label>
            <input
              required
              type="text"
              id="customerName"
              name="customerName"
              placeholder="John Doe"
              defaultValue={user?.displayName || ''}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
            />
            {errors.customerName && (
              <p role="alert" className="text-xs text-red-600">
                {errors.customerName}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium text-gray-700">
              Email Address <span className="text-red-600">*</span>
            </label>
            <input
              required
              type="email"
              id="email"
              name="email"
              placeholder="john@example.com"
              defaultValue={user?.email || ''}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
            />
            {errors.email && (
              <p role="alert" className="text-xs text-red-600">
                {errors.email}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="phone" className="text-sm font-medium text-gray-700">
              Phone Number <span className="text-red-600">*</span>
            </label>
            <input
              required
              type="tel"
              id="phone"
              name="phone"
              placeholder="+91 98765 43210"
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
            />
            {errors.phone && (
              <p role="alert" className="text-xs text-red-600">
                {errors.phone}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="guests" className="text-sm font-medium text-gray-700">
              Number of Guests <span className="text-red-600">*</span>
            </label>
            <select
              required
              id="guests"
              name="guests"
              defaultValue="2"
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all bg-white"
            >
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <option key={num} value={num}>
                  {num} {num === 1 ? 'Guest' : 'Guests'}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="checkIn" className="text-sm font-medium text-gray-700">
              Check-in Date <span className="text-red-600">*</span>
            </label>
            <input
              required
              type="date"
              id="checkIn"
              name="checkIn"
              min={todayStr}
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
            />
            {errors.checkIn && (
              <p role="alert" className="text-xs text-red-600">
                {errors.checkIn}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="checkOut" className="text-sm font-medium text-gray-700">
              Check-out Date <span className="text-red-600">*</span>
            </label>
            <input
              required
              type="date"
              id="checkOut"
              name="checkOut"
              min={checkIn || todayStr}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
            />
            {errors.checkOut && (
              <p role="alert" className="text-xs text-red-600">
                {errors.checkOut}
              </p>
            )}
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Room Type <span className="text-red-600">*</span>
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {rooms.map((room) => (
                <label
                  key={room.id}
                  className="relative flex flex-col p-4 cursor-pointer border rounded-xl hover:bg-gray-50 focus-within:ring-2 focus-within:ring-black transition-all"
                >
                  <input
                    type="radio"
                    name="roomType"
                    value={room.id}
                    checked={roomType === room.id}
                    onChange={() => setRoomType(room.id)}
                    className="absolute opacity-0 w-0 h-0"
                    required
                  />
                  <div className="flex items-center justify-between w-full">
                    <span className="font-medium text-gray-900">{room.name}</span>
                    <div className="w-4 h-4 rounded-full border border-gray-300 flex items-center justify-center radio-indicator">
                      <div className="w-2 h-2 rounded-full bg-black scale-0 transition-transform" />
                    </div>
                  </div>
                  <span className="text-xs text-gray-500 mt-1">{room.desc}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3 md:col-span-2 mt-4">
          <span className="text-sm font-medium text-gray-700 block">
            Payment Method <span className="text-red-600">*</span>
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label
              className={`flex items-start space-x-3 p-4 border rounded-xl cursor-pointer transition-colors ${
                paymentOption === 'online'
                  ? 'border-black bg-gray-50'
                  : 'border-gray-200 hover:bg-gray-50'
              }`}
            >
              <input
                type="radio"
                name="paymentOption"
                checked={paymentOption === 'online'}
                onChange={() => setPaymentOption('online')}
                className="mt-1 accent-black"
              />
              <div className="flex flex-col">
                <span className="font-medium text-gray-900">
                  Pay Online (ICICI Gateway)
                </span>
                <span className="text-xs text-gray-500">
                  Card, UPI, NetBanking or QR
                </span>
              </div>
            </label>

            <label
              className={`flex items-start space-x-3 p-4 border rounded-xl cursor-pointer transition-colors ${
                paymentOption === 'hotel'
                  ? 'border-black bg-gray-50'
                  : 'border-gray-200 hover:bg-gray-50'
              }`}
            >
              <input
                type="radio"
                name="paymentOption"
                checked={paymentOption === 'hotel'}
                onChange={() => setPaymentOption('hotel')}
                className="mt-1 accent-black"
              />
              <div className="flex flex-col">
                <span className="font-medium text-gray-900">
                  Pay at Hotel
                </span>
                <span className="text-xs text-gray-500">
                  Pay upon arrival at reception
                </span>
              </div>
            </label>
          </div>
        </div>

        {pricing && (
          <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-sm flex flex-wrap justify-between items-center gap-2">
            <span className="text-gray-600">
              {pricing.nights} {pricing.nights === 1 ? 'night' : 'nights'} · ₹
              {pricing.baseAmount.toLocaleString('en-IN')} + ₹
              {pricing.taxes.toLocaleString('en-IN')} GST
            </span>
            <span className="font-semibold text-base text-gray-900">
              Total: ₹{pricing.totalAmount.toLocaleString('en-IN')}
            </span>
          </div>
        )}

        <Button
          type="submit"
          className="w-full py-4 text-lg mt-8 shadow-lg hover:shadow-xl transition-all"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? 'Processing...'
            : paymentOption === 'online'
              ? pricing
                ? `Pay ₹${pricing.totalAmount.toLocaleString('en-IN')} via ICICI`
                : 'Proceed to ICICI Payment'
              : 'Complete Reservation'}
        </Button>
      </form>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        input[type="radio"]:checked ~ div .radio-indicator {
          border-color: black;
        }
        input[type="radio"]:checked ~ div .radio-indicator div {
          transform: scale(1);
        }
        input[type="radio"]:checked ~ span {
          color: black;
        }
        label:has(input[type="radio"]:checked) {
          border-color: black;
          background-color: #fafafa;
        }
      `,
        }}
      />
    </div>
  );
}
