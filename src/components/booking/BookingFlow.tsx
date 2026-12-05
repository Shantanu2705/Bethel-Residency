'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Button } from '@/components/ui/Button';
import { Check, CreditCard, Building2, Shield } from 'lucide-react';
import { ROOM_OPTIONS, RoomOption, calculateStayPricing } from '@/lib/booking/rooms';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

interface BookingFlowProps {
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: number;
  initialRooms?: number;
  initialRoomType?: string;
  availableRooms?: RoomOption[];
  taxRatePercent?: number;
}

function getDefaultDates(checkInParam?: string, checkOutParam?: string) {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const fmt = (d: Date) => d.toISOString().split('T')[0];

  return {
    checkIn: checkInParam || fmt(today),
    checkOut: checkOutParam || fmt(tomorrow),
  };
}

export function BookingFlow({
  initialCheckIn,
  initialCheckOut,
  initialGuests,
  initialRooms,
  initialRoomType,
  availableRooms,
  taxRatePercent = 18,
}: BookingFlowProps) {
  const { user } = useAuth();
  const router = useRouter();
  const defaults = getDefaultDates(initialCheckIn, initialCheckOut);
  const roomList = availableRooms && availableRooms.length > 0 ? availableRooms : ROOM_OPTIONS;

  const [step, setStep] = useState(1);
  const [checkIn, setCheckIn] = useState(defaults.checkIn);
  const [checkOut, setCheckOut] = useState(defaults.checkOut);
  const [adults, setAdults] = useState(Math.max(1, initialGuests ?? 2));
  const [children, setChildren] = useState(0);
  const [rooms, setRooms] = useState(Math.max(1, initialRooms ?? 1));
  const [selectedRoomId, setSelectedRoomId] = useState(
    roomList.some((r) => r.id === initialRoomType)
      ? initialRoomType!
      : roomList[0].id
  );
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [paymentOption, setPaymentOption] = useState<'online' | 'hotel'>('online');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (user?.displayName && !customerName) {
      setCustomerName(user.displayName);
    }
    if (user?.email && !email) {
      setEmail(user.email);
    }
  }, [user, customerName, email]);

  const selectedRoomObj = roomList.find((r) => r.id === selectedRoomId) || roomList[0];

  const pricing = useMemo(() => {
    if (!selectedRoomObj) return null;
    try {
      return calculateStayPricing({
        roomType: selectedRoomObj.id,
        checkIn,
        checkOut,
        rooms,
        overridePricePerNight: selectedRoomObj.pricePerNight,
        overrideRoomName: selectedRoomObj.name,
        taxRatePercent,
      });
    } catch {
      return null;
    }
  }, [selectedRoomObj, checkIn, checkOut, rooms, taxRatePercent]);

  const todayStr = new Date().toISOString().split('T')[0];

  const handleNextStep = () => {
    if (step === 1) {
      if (!checkIn) {
        toast.error('Please select a check-in date.');
        return;
      }
      if (!checkOut) {
        toast.error('Please select a check-out date.');
        return;
      }
      if (new Date(checkOut) <= new Date(checkIn)) {
        toast.error('Check-out date must be after check-in date.');
        return;
      }
    }
    if (step === 4) {
      if (customerName.trim().length < 2) {
        toast.error('Please enter your full name.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
        toast.error('Please enter a valid email address.');
        return;
      }
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15) {
        toast.error('Please enter a valid phone number.');
        return;
      }
    }
    setStep((prev) => Math.min(5, prev + 1));
  };

  const handleCheckout = async () => {
    if (!pricing) {
      toast.error('Please verify your stay dates and room selection.');
      return;
    }

    setIsProcessing(true);
    try {
      const response = await fetch('/api/payment/icici/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          email,
          phone,
          checkIn,
          checkOut,
          roomType: selectedRoomObj.id,
          guests: adults + children,
          rooms,
          specialRequests,
          userId: user?.uid,
          paymentOption,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        toast.error(data.error || 'Could not initiate booking payment.');
        setIsProcessing(false);
        return;
      }

      if (data.mode === 'online' && data.redirectUrl) {
        window.location.href = data.redirectUrl;
        return;
      }

      router.push(
        `/booking/status?bookingId=${encodeURIComponent(data.bookingId)}&mode=hotel`
      );
    } catch {
      toast.error('Network error while connecting to payment gateway.');
      setIsProcessing(false);
    }
  };

  return (
    <main className="pt-32 pb-24 min-h-screen bg-brand-offwhite">
      <div className="container mx-auto px-6 md:px-12 max-w-4xl">
        <SectionHeading
          title="Complete Your Booking"
          subtitle="Follow the simple steps to secure your peaceful stay with us."
        />

        {/* Stepper */}
        <div className="flex justify-between mb-16 relative">
          <div className="absolute top-1/2 left-0 right-0 h-px bg-gray-300 -z-10 translate-y-1/2" />
          {['Dates', 'Guests', 'Room', 'Details', 'Payment'].map((label, idx) => {
            const stepNumber = idx + 1;
            const isActive = step === stepNumber;
            const isCompleted = step > stepNumber;
            return (
              <div
                key={label}
                className="flex flex-col items-center gap-2 bg-brand-offwhite px-2"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-brand-green text-white'
                      : isCompleted
                        ? 'bg-brand-charcoal text-white'
                        : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : stepNumber}
                </div>
                <span
                  className={`text-xs uppercase tracking-wider font-medium ${
                    isActive
                      ? 'text-brand-green'
                      : isCompleted
                        ? 'text-brand-charcoal'
                        : 'text-gray-400'
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Step Content */}
        <div className="bg-white p-8 md:p-12 shadow-xl border border-gray-100 min-h-[400px]">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35 }}
          >
            {step === 1 && (
              <div className="space-y-6">
                <h3 className="text-2xl font-serif text-brand-charcoal mb-6">
                  Select Dates
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-medium">
                      Check-in <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="date"
                      min={todayStr}
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full border border-gray-300 p-3 focus:outline-none focus:border-brand-green transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-medium">
                      Check-out <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="date"
                      min={checkIn || todayStr}
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full border border-gray-300 p-3 focus:outline-none focus:border-brand-green transition-colors"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <h3 className="text-2xl font-serif text-brand-charcoal mb-6">
                  Guests &amp; Rooms
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-medium">
                      Adults <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={adults}
                      onChange={(e) =>
                        setAdults(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="w-full border border-gray-300 p-3 focus:outline-none focus:border-brand-green transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-medium">
                      Children
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      value={children}
                      onChange={(e) =>
                        setChildren(Math.max(0, Number(e.target.value) || 0))
                      }
                      className="w-full border border-gray-300 p-3 focus:outline-none focus:border-brand-green transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-medium">
                      Rooms <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="6"
                      value={rooms}
                      onChange={(e) =>
                        setRooms(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="w-full border border-gray-300 p-3 focus:outline-none focus:border-brand-green transition-colors"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <h3 className="text-2xl font-serif text-brand-charcoal mb-2">
                  Select Accommodation
                </h3>
                <p className="text-gray-500 mb-6 font-light">
                  Choose from our available rooms for your selected dates.
                </p>
                <div className="space-y-4">
                  {roomList.map((room) => {
                    const isSelected = selectedRoomObj.id === room.id;
                    return (
                      <div
                        key={room.id}
                        onClick={() => setSelectedRoomId(room.id)}
                        className={`border p-6 flex flex-col md:flex-row gap-6 items-center cursor-pointer transition-colors ${
                          isSelected
                            ? 'border-brand-green bg-brand-green/5'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <div className="w-full md:w-1/3 aspect-video bg-gray-200 relative overflow-hidden">
                          <Image
                            src={room.image}
                            alt={room.name}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover"
                          />
                        </div>
                        <div className="w-full md:w-2/3">
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <h4 className="text-xl font-serif text-brand-charcoal">
                              {room.name}
                            </h4>
                            <span className="text-xs text-gray-500 uppercase tracking-wider">
                              {room.capacity} · {room.size}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500 mb-4 font-light">
                            {room.description}
                          </p>
                          <div className="flex justify-between items-center">
                            <span className="font-medium text-brand-charcoal">
                              ₹{room.pricePerNight.toLocaleString('en-IN')} / night
                            </span>
                            <Button
                              size="sm"
                              type="button"
                              variant={isSelected ? 'primary' : 'outline'}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedRoomId(room.id);
                              }}
                            >
                              {isSelected ? 'Selected' : 'Select'}
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <h3 className="text-2xl font-serif text-brand-charcoal mb-6">
                  Guest Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-medium">
                      Full Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full border-b border-gray-300 py-2 focus:outline-none focus:border-brand-green bg-transparent transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-medium">
                      Email <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="john@example.com"
                      className="w-full border-b border-gray-300 py-2 focus:outline-none focus:border-brand-green bg-transparent transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-medium">
                      Phone Number <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full border-b border-gray-300 py-2 focus:outline-none focus:border-brand-green bg-transparent transition-colors"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2 font-medium">
                      Special Requests
                    </label>
                    <input
                      type="text"
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder="Early check-in, dietary notes..."
                      className="w-full border-b border-gray-300 py-2 focus:outline-none focus:border-brand-green bg-transparent transition-colors"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-8">
                <h3 className="text-2xl font-serif text-brand-charcoal mb-6 text-center">
                  Confirm &amp; Pay
                </h3>

                <div className="flex flex-col md:flex-row gap-8">
                  <div className="w-full md:w-2/3 space-y-4">
                    <label
                      className={`flex items-start gap-4 p-5 border cursor-pointer transition-colors ${
                        paymentOption === 'online'
                          ? 'border-brand-green bg-brand-green/5'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentOption"
                        checked={paymentOption === 'online'}
                        onChange={() => setPaymentOption('online')}
                        className="mt-1 accent-brand-green"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 font-medium text-brand-charcoal">
                          <CreditCard className="w-4 h-4 text-brand-green" />
                          <span>Pay Online via ICICI Payment Gateway</span>
                        </div>
                        <p className="text-sm text-gray-500 font-light">
                          Supports Credit/Debit Cards, UPI, NetBanking, and QR.
                          You will be securely redirected to ICICI Bank’s payment page.
                        </p>
                      </div>
                    </label>

                    <label
                      className={`flex items-start gap-4 p-5 border cursor-pointer transition-colors ${
                        paymentOption === 'hotel'
                          ? 'border-brand-green bg-brand-green/5'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentOption"
                        checked={paymentOption === 'hotel'}
                        onChange={() => setPaymentOption('hotel')}
                        className="mt-1 accent-brand-green"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 font-medium text-brand-charcoal">
                          <Building2 className="w-4 h-4 text-brand-green" />
                          <span>Reserve Now &amp; Pay at Hotel</span>
                        </div>
                        <p className="text-sm text-gray-500 font-light">
                          Hold your reservation now and settle the bill at the
                          reception desk upon check-in.
                        </p>
                      </div>
                    </label>
                  </div>

                  {/* Summary Sidebar */}
                  <div className="w-full md:w-1/3">
                    <div className="bg-brand-offwhite p-6 border border-gray-200 sticky top-4">
                      <h4 className="font-serif text-lg mb-4 border-b border-gray-300 pb-2">
                        Booking Summary
                      </h4>
                      {pricing ? (
                        <>
                          <div className="text-xs text-gray-500 mb-3 space-y-1">
                            <div>
                              {checkIn} → {checkOut} ({pricing.nights}{' '}
                              {pricing.nights === 1 ? 'night' : 'nights'})
                            </div>
                            <div>
                              {pricing.rooms}{' '}
                              {pricing.rooms === 1 ? 'room' : 'rooms'} ·{' '}
                              {adults + children} guests
                            </div>
                          </div>
                          <div className="flex justify-between text-sm mb-2 text-gray-600">
                            <span>{pricing.roomName}</span>
                            <span>
                              ₹{pricing.baseAmount.toLocaleString('en-IN')}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm mb-2 text-gray-600">
                            <span>GST ({taxRatePercent}%)</span>
                            <span>₹{pricing.taxes.toLocaleString('en-IN')}</span>
                          </div>
                          <div className="flex justify-between font-medium text-brand-charcoal border-t border-gray-300 pt-4 mt-4">
                            <span className="text-lg">Total</span>
                            <span className="text-lg text-brand-green">
                              ₹{pricing.totalAmount.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </>
                      ) : (
                        <p className="text-sm text-red-600">
                          Invalid stay dates selected.
                        </p>
                      )}
                      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
                        <Shield className="w-4 h-4 text-brand-green" />
                        <span>256-bit Secured Checkout</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-12 flex justify-between pt-6 border-t border-gray-100">
              {step > 1 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  disabled={isProcessing}
                >
                  Back
                </Button>
              ) : (
                <div />
              )}

              {step < 5 ? (
                <Button type="button" onClick={handleNextStep}>
                  Continue to{' '}
                  {['', 'Guests', 'Room', 'Details', 'Payment'][step]}
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleCheckout}
                  disabled={isProcessing || !pricing}
                >
                  {isProcessing
                    ? 'Connecting to ICICI PG...'
                    : paymentOption === 'online'
                      ? `Pay ₹${pricing?.totalAmount.toLocaleString('en-IN') ?? ''} Now`
                      : 'Confirm Reservation'}
                </Button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
