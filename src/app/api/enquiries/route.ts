import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { checkRateLimit } from '@/lib/security/rate-limit';
import { sanitizePlainText } from '@/lib/security/sanitize';
import {
  EnquiryCategory,
  validateEnquiryInput,
} from '@/lib/validation/forms';

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';

    const rate = checkRateLimit(`enquiry:${ip}`, 8, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many requests. Please wait ${rate.retryAfterSec} seconds and try again.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();

    // Anti-spam honeypot check
    if (body.honeypot && String(body.honeypot).trim().length > 0) {
      return NextResponse.json({
        success: true,
        message: 'Thank you for your enquiry.',
      });
    }

    const validCategories = new Set<EnquiryCategory>([
      'contact',
      'room',
      'dining',
      'celebration',
      'travel',
      'general',
    ]);
    const rawCategory = String(body.category ?? 'contact') as EnquiryCategory;
    const category: EnquiryCategory = validCategories.has(rawCategory)
      ? rawCategory
      : 'contact';

    const validation = validateEnquiryInput({
      category,
      fullName: String(body.fullName ?? ''),
      email: String(body.email ?? ''),
      phone: String(body.phone ?? ''),
      subject: body.subject ? String(body.subject) : undefined,
      relatedItemId: body.relatedItemId ? String(body.relatedItemId) : undefined,
      relatedItemName: body.relatedItemName ? String(body.relatedItemName) : undefined,
      checkIn: body.checkIn ? String(body.checkIn) : undefined,
      checkOut: body.checkOut ? String(body.checkOut) : undefined,
      preferredDate: body.preferredDate ? String(body.preferredDate) : undefined,
      guests: body.guests,
      eventType: body.eventType ? String(body.eventType) : undefined,
      destination: body.destination ? String(body.destination) : undefined,
      message: body.message ? String(body.message) : undefined,
    });

    if (!validation.valid) {
      const firstError =
        Object.values(validation.errors)[0] ||
        'Please check the highlighted fields.';
      return NextResponse.json(
        {
          success: false,
          error: firstError,
          fieldErrors: validation.errors,
        },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const enquiryDoc = {
      category,
      fullName: sanitizePlainText(body.fullName, 100),
      email: sanitizePlainText(body.email, 160).toLowerCase(),
      phone: sanitizePlainText(body.phone, 30),
      subject: sanitizePlainText(body.subject, 160),
      relatedItemId: sanitizePlainText(body.relatedItemId, 100),
      relatedItemName: sanitizePlainText(body.relatedItemName, 160),
      checkIn: sanitizePlainText(body.checkIn, 30),
      checkOut: sanitizePlainText(body.checkOut, 30),
      preferredDate: sanitizePlainText(body.preferredDate, 30),
      guests: body.guests ? Math.max(1, Math.min(1000, Number(body.guests) || 1)) : null,
      eventType: sanitizePlainText(body.eventType, 100),
      destination: sanitizePlainText(body.destination, 120),
      message: sanitizePlainText(body.message, 3000),
      status: 'new',
      internalNotes: '',
      sourceIp: ip,
      createdAt: now,
      updatedAt: now,
    };

    const docRef = await adminDb.collection('enquiries').add(enquiryDoc);

    return NextResponse.json({
      success: true,
      id: docRef.id,
      message: 'Your enquiry has been received. Our team will contact you shortly.',
    });
  } catch (error) {
    console.error('[Enquiries POST] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Unable to submit enquiry. Please try again.' },
      { status: 500 }
    );
  }
}
