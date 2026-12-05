'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import {
  EnquiryCategory,
  FieldErrors,
  validateEnquiryInput,
} from '@/lib/validation/forms';
import { CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface OptionItem {
  id: string;
  label: string;
}

interface EnquiryFormProps {
  category: EnquiryCategory;
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  options?: OptionItem[];
  defaultOption?: string;
  variant?: 'underline' | 'boxed';
}

export function EnquiryForm({
  category,
  title,
  subtitle,
  submitLabel = 'Send Enquiry',
  options = [],
  defaultOption = '',
  variant = 'underline',
}: EnquiryFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [selectedOption, setSelectedOption] = useState(defaultOption);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [guests, setGuests] = useState('2');
  const [eventType, setEventType] = useState('');
  const [destination, setDestination] = useState(defaultOption);
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];

  const inputClass =
    variant === 'boxed'
      ? 'w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-brand-green bg-white text-sm'
      : 'w-full border-b border-gray-300 py-2 focus:outline-none focus:border-brand-green bg-transparent transition-colors text-sm';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(false);

    const chosenLabel =
      options.find((o) => o.id === selectedOption)?.label || selectedOption;

    const payload = {
      category,
      fullName,
      email,
      phone,
      subject,
      relatedItemId: selectedOption,
      relatedItemName: chosenLabel,
      checkIn,
      checkOut,
      preferredDate,
      guests: Number(guests),
      eventType,
      destination: destination || chosenLabel,
      message,
      honeypot,
    };

    const validation = validateEnquiryInput(payload);
    if (!validation.valid) {
      setErrors(validation.errors);
      const firstMsg = Object.values(validation.errors)[0];
      if (firstMsg) toast.error(firstMsg);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        toast.error(data.error || 'Could not submit enquiry');
        return;
      }

      setSubmitted(true);
      toast.success('Enquiry sent! We will contact you shortly.');
      setFullName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
      setCheckIn('');
      setCheckOut('');
      setPreferredDate('');
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-8 md:p-10 shadow-xl border border-gray-100">
      {title && (
        <h3 className="text-3xl font-serif text-brand-charcoal mb-2">{title}</h3>
      )}
      {subtitle && <p className="text-gray-500 mb-8 font-light">{subtitle}</p>}

      {submitted && (
        <div
          role="status"
          className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-3"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
          <span>
            Thank you! Your enquiry has been received. Our hospitality team will
            get back to you shortly.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* Honeypot anti-spam field */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor={`hp-${category}`}>Website</label>
          <input
            id={`hp-${category}`}
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
              Full Name <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              aria-invalid={Boolean(errors.fullName)}
              className={inputClass}
            />
            {errors.fullName && (
              <p role="alert" className="text-xs text-red-600 mt-1">
                {errors.fullName}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
              Phone Number <span className="text-red-600">*</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              aria-invalid={Boolean(errors.phone)}
              className={inputClass}
            />
            {errors.phone && (
              <p role="alert" className="text-xs text-red-600 mt-1">
                {errors.phone}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
            Email Address <span className="text-red-600">*</span>
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            className={inputClass}
          />
          {errors.email && (
            <p role="alert" className="text-xs text-red-600 mt-1">
              {errors.email}
            </p>
          )}
        </div>

        {category === 'contact' && (
          <div>
            <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
              Subject <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Room reservation, airport pickup, feedback..."
              aria-invalid={Boolean(errors.subject)}
              className={inputClass}
            />
            {errors.subject && (
              <p role="alert" className="text-xs text-red-600 mt-1">
                {errors.subject}
              </p>
            )}
          </div>
        )}

        {category === 'room' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
                  Room Selection <span className="text-red-600">*</span>
                </label>
                <select
                  value={selectedOption}
                  onChange={(e) => setSelectedOption(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select a room</option>
                  {options.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
                {errors.relatedItemId && (
                  <p role="alert" className="text-xs text-red-600 mt-1">
                    {errors.relatedItemId}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
                  Number of Guests <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className={inputClass}
                />
                {errors.guests && (
                  <p role="alert" className="text-xs text-red-600 mt-1">
                    {errors.guests}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
                  Check-in Date <span className="text-red-600">*</span>
                </label>
                <input
                  type="date"
                  min={todayStr}
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className={inputClass}
                />
                {errors.checkIn && (
                  <p role="alert" className="text-xs text-red-600 mt-1">
                    {errors.checkIn}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
                  Check-out Date <span className="text-red-600">*</span>
                </label>
                <input
                  type="date"
                  min={checkIn || todayStr}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className={inputClass}
                />
                {errors.checkOut && (
                  <p role="alert" className="text-xs text-red-600 mt-1">
                    {errors.checkOut}
                  </p>
                )}
              </div>
            </div>
          </>
        )}

        {category === 'dining' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
                Dining Preference <span className="text-red-600">*</span>
              </label>
              <select
                value={selectedOption}
                onChange={(e) => setSelectedOption(e.target.value)}
                className={inputClass}
              >
                <option value="">Select preference</option>
                {options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
                <option value="Breakfast Table">Breakfast Table</option>
                <option value="Dinner Reservation">Dinner Reservation</option>
              </select>
              {errors.relatedItemName && (
                <p role="alert" className="text-xs text-red-600 mt-1">
                  {errors.relatedItemName}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
                Preferred Date <span className="text-red-600">*</span>
              </label>
              <input
                type="date"
                min={todayStr}
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className={inputClass}
              />
              {errors.preferredDate && (
                <p role="alert" className="text-xs text-red-600 mt-1">
                  {errors.preferredDate}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
                Guests <span className="text-red-600">*</span>
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className={inputClass}
              />
              {errors.guests && (
                <p role="alert" className="text-xs text-red-600 mt-1">
                  {errors.guests}
                </p>
              )}
            </div>
          </div>
        )}

        {category === 'celebration' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
                  Event Type <span className="text-red-600">*</span>
                </label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select an event</option>
                  <option value="Birthday Celebration">Birthday Celebration</option>
                  <option value="Family Gathering">Family Gathering</option>
                  <option value="Anniversary">Anniversary</option>
                  <option value="Corporate / Private Dinner">
                    Corporate / Private Dinner
                  </option>
                  <option value="Other">Other</option>
                </select>
                {errors.eventType && (
                  <p role="alert" className="text-xs text-red-600 mt-1">
                    {errors.eventType}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
                  Venue / Package <span className="text-red-600">*</span>
                </label>
                <select
                  value={selectedOption}
                  onChange={(e) => setSelectedOption(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select package</option>
                  {options.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                  <option value="Custom Event Setup">Custom Event Setup</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
                  Expected Guests <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className={inputClass}
                />
                {errors.guests && (
                  <p role="alert" className="text-xs text-red-600 mt-1">
                    {errors.guests}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
                  Event Date <span className="text-red-600">*</span>
                </label>
                <input
                  type="date"
                  min={todayStr}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className={inputClass}
                />
                {errors.preferredDate && (
                  <p role="alert" className="text-xs text-red-600 mt-1">
                    {errors.preferredDate}
                  </p>
                )}
              </div>
            </div>
          </>
        )}

        {category === 'travel' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
                Destination / Package <span className="text-red-600">*</span>
              </label>
              <select
                value={selectedOption}
                onChange={(e) => {
                  setSelectedOption(e.target.value);
                  const found = options.find((o) => o.id === e.target.value);
                  setDestination(found?.label || e.target.value);
                }}
                className={inputClass}
              >
                <option value="">Select destination</option>
                {options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
              {errors.destination && (
                <p role="alert" className="text-xs text-red-600 mt-1">
                  {errors.destination}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
                Travel Date <span className="text-red-600">*</span>
              </label>
              <input
                type="date"
                min={todayStr}
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className={inputClass}
              />
              {errors.preferredDate && (
                <p role="alert" className="text-xs text-red-600 mt-1">
                  {errors.preferredDate}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
                Travellers <span className="text-red-600">*</span>
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className={inputClass}
              />
              {errors.guests && (
                <p role="alert" className="text-xs text-red-600 mt-1">
                  {errors.guests}
                </p>
              )}
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs uppercase tracking-widest text-gray-500 mb-1.5 font-medium">
            {category === 'contact' ? (
              <>
                Message <span className="text-red-600">*</span>
              </>
            ) : (
              'Additional Requirements (Optional)'
            )}
          </label>
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share your preferences or questions..."
            aria-invalid={Boolean(errors.message)}
            className={`${inputClass} resize-none`}
          />
          {errors.message && (
            <p role="alert" className="text-xs text-red-600 mt-1">
              {errors.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={submitting}
          className="w-full mt-2"
        >
          {submitting ? 'Submitting...' : submitLabel}
        </Button>
      </form>
    </div>
  );
}
