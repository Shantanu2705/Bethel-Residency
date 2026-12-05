'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { calculateStayPricing } from '@/lib/booking/rooms';
import toast from 'react-hot-toast';

const FORM_ROOMS = [
  { id: 'standard', name: 'Standard', desc: 'Non-AC · ₹2,500/night' },
  { id: 'standard-ac', name: 'Standard AC', desc: 'AC Included · ₹3,200/night' },
  { id: 'deluxe', name: 'Deluxe', desc: 'Premium AC · ₹4,500/night' },
  { id: 'suite', name: 'Suite', desc: 'Luxury AC · ₹8,000/night' },
];

export function BookingForm() {
  const { user } = useAuth();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [roomType, setRoomType] = useState('deluxe');
  const [paymentOption, setPaymentOption] = useState<'online' | 'hotel'>('online');

  const pricing = useMemo(() => {
    if (!checkIn || !checkOut || !roomType) return null;
    try {
      return calculateStayPricing({
        roomType,
        checkIn,
        checkOut,
        rooms: 1,
      });
    } catch {
      return null;
    }
  }, [roomType, checkIn, checkOut]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const payload = {
      customerName: String(formData.get('customerName') ?? ''),
      email: String(formData.get('email') ?? ''),
      phone: String(formData.get('phone') ?? ''),
      checkIn,
      checkOut,
      roomType,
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

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="customerName" className="text-sm font-medium text-gray-700">
              Full Name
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
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium text-gray-700">
              Email Address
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
          </div>

          <div className="space-y-2">
            <label htmlFor="phone" className="text-sm font-medium text-gray-700">
              Phone Number
            </label>
            <input
              required
              type="tel"
              id="phone"
              name="phone"
              placeholder="+91 98765 43210"
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-black focus:border-transparent outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="guests" className="text-sm font-medium text-gray-700">
              Number of Guests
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
              Check-in Date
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
          </div>

          <div className="space-y-2">
            <label htmlFor="checkOut" className="text-sm font-medium text-gray-700">
              Check-out Date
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
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Room Type
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {FORM_ROOMS.map((room) => (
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
            Payment Method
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
