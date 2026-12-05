export type EnquiryCategory =
  | 'contact'
  | 'room'
  | 'dining'
  | 'celebration'
  | 'travel'
  | 'general';

export interface EnquiryInput {
  category: EnquiryCategory;
  fullName: string;
  email: string;
  phone: string;
  subject?: string;
  relatedItemId?: string;
  relatedItemName?: string;
  checkIn?: string;
  checkOut?: string;
  preferredDate?: string;
  guests?: number | string;
  eventType?: string;
  destination?: string;
  message?: string;
  honeypot?: string;
}

export type FieldErrors = Record<string, string>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function validateEnquiryInput(input: EnquiryInput): {
  valid: boolean;
  errors: FieldErrors;
} {
  const errors: FieldErrors = {};

  const fullName = (input.fullName ?? '').trim();
  const email = (input.email ?? '').trim();
  const phone = (input.phone ?? '').trim();
  const message = (input.message ?? '').trim();

  if (fullName.length < 2) {
    errors.fullName = 'Please enter your full name.';
  } else if (fullName.length > 100) {
    errors.fullName = 'Name cannot exceed 100 characters.';
  }

  if (!EMAIL_RE.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!isValidPhone(phone)) {
    errors.phone = 'Please enter a valid phone number.';
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (input.category === 'contact') {
    const subject = (input.subject ?? '').trim();
    if (subject.length < 3) {
      errors.subject = 'Please enter a subject.';
    }
    if (message.length < 10) {
      errors.message = 'Please enter a message (at least 10 characters).';
    }
  }

  if (input.category === 'room') {
    if (!input.relatedItemId && !input.relatedItemName) {
      errors.relatedItemId = 'Please select a room.';
    }
    if (!input.checkIn) {
      errors.checkIn = 'Please select a check-in date.';
    }
    if (!input.checkOut) {
      errors.checkOut = 'Please select a check-out date.';
    }
    if (input.checkIn && input.checkOut) {
      const ci = new Date(input.checkIn);
      const co = new Date(input.checkOut);
      if (Number.isNaN(ci.getTime()) || ci < today) {
        errors.checkIn = 'Check-in date cannot be in the past.';
      }
      if (Number.isNaN(co.getTime()) || co <= ci) {
        errors.checkOut = 'Check-out date must be after check-in date.';
      }
    }
    const g = Number(input.guests ?? 0);
    if (!Number.isFinite(g) || g < 1 || g > 20) {
      errors.guests = 'Please select a valid number of guests.';
    }
  }

  if (input.category === 'dining') {
    if (!input.preferredDate) {
      errors.preferredDate = 'Please select a preferred dining date.';
    } else {
      const d = new Date(input.preferredDate);
      if (Number.isNaN(d.getTime()) || d < today) {
        errors.preferredDate = 'Dining date cannot be in the past.';
      }
    }
    const g = Number(input.guests ?? 0);
    if (!Number.isFinite(g) || g < 1 || g > 50) {
      errors.guests = 'Please enter the number of guests.';
    }
    if (!input.relatedItemName && !input.relatedItemId) {
      errors.relatedItemName = 'Please select a dining preference.';
    }
  }

  if (input.category === 'celebration') {
    if (!input.eventType) {
      errors.eventType = 'Please select an event type.';
    }
    if (!input.preferredDate) {
      errors.preferredDate = 'Please select an event date.';
    } else {
      const d = new Date(input.preferredDate);
      if (Number.isNaN(d.getTime()) || d < today) {
        errors.preferredDate = 'Event date cannot be in the past.';
      }
    }
    const g = Number(input.guests ?? 0);
    if (!Number.isFinite(g) || g < 1 || g > 1000) {
      errors.guests = 'Please enter expected number of guests.';
    }
  }

  if (input.category === 'travel') {
    if (!input.destination && !input.relatedItemName) {
      errors.destination = 'Please select a destination or travel package.';
    }
    if (!input.preferredDate) {
      errors.preferredDate = 'Please select a travel date.';
    } else {
      const d = new Date(input.preferredDate);
      if (Number.isNaN(d.getTime()) || d < today) {
        errors.preferredDate = 'Travel date cannot be in the past.';
      }
    }
    const g = Number(input.guests ?? 0);
    if (!Number.isFinite(g) || g < 1 || g > 50) {
      errors.guests = 'Please enter number of travellers.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
