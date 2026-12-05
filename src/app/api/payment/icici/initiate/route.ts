import { NextRequest, NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from '@/lib/firebase/admin';
import { calculateStayPricing } from '@/lib/booking/rooms';
import { getPublishedRooms, getSiteSettings } from '@/lib/cms/server';
import {
  formatIstTimestamp,
  generateMerchantTxnNo,
  getAppOrigin,
  initiateIciciSale,
} from '@/lib/payment/icici';
import { createPaymentTransactionRecord } from '@/lib/payment/transactions';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const customerName = String(body.customerName ?? '').trim();
    const email = String(body.email ?? '').trim();
    const phone = String(body.phone ?? '').trim();
    const checkIn = String(body.checkIn ?? '').trim();
    const checkOut = String(body.checkOut ?? '').trim();
    const roomType = String(body.roomType ?? '').trim();
    const guests = Math.max(1, Number(body.guests ?? 1));
    const rooms = Math.max(1, Number(body.rooms ?? 1));
    const specialRequests = String(body.specialRequests ?? '').trim();
    const userId = body.userId ? String(body.userId) : undefined;
    const paymentOption: 'online' | 'hotel' =
      body.paymentOption === 'hotel' ? 'hotel' : 'online';

    if (
      !customerName ||
      !email ||
      !phone ||
      !checkIn ||
      !checkOut ||
      !roomType
    ) {
      return NextResponse.json(
        { success: false, error: 'All required booking fields must be filled.' },
        { status: 400 }
      );
    }

    const [cmsRooms, siteSettings] = await Promise.all([
      getPublishedRooms(),
      getSiteSettings(),
    ]);
    const matchedCmsRoom = cmsRooms.find(
      (r) => r.id === roomType || r.slug === roomType
    );

    const pricing = calculateStayPricing({
      roomType,
      checkIn,
      checkOut,
      rooms,
      overridePricePerNight: matchedCmsRoom
        ? (matchedCmsRoom.discountedPrice ?? matchedCmsRoom.price)
        : undefined,
      overrideRoomName: matchedCmsRoom?.title,
      taxRatePercent: siteSettings.taxRatePercent,
    });

    const merchantTxnNo =
      paymentOption === 'online' ? generateMerchantTxnNo('BR') : null;

    const bookingDoc: Record<string, unknown> = {
      customerName,
      email,
      phone,
      checkIn,
      checkOut,
      roomType: pricing.roomId,
      roomName: pricing.roomName,
      guests,
      rooms: pricing.rooms,
      nights: pricing.nights,
      baseAmount: pricing.baseAmount,
      taxes: pricing.taxes,
      amount: pricing.totalAmount,
      currency: 'INR',
      specialRequests,
      status: 'pending',
      isPaid: false,
      paymentStatus: paymentOption === 'online' ? 'initiated' : 'pay_at_hotel',
      paymentMethod: paymentOption === 'online' ? 'icici_pg' : 'pay_at_hotel',
      merchantTxnNo,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (userId) {
      bookingDoc.userId = userId;
    }

    const docRef = await adminDb.collection('bookings').add(bookingDoc);

    if (paymentOption === 'hotel') {
      return NextResponse.json({
        success: true,
        mode: 'hotel',
        bookingId: docRef.id,
        pricing,
      });
    }

    await createPaymentTransactionRecord({
      bookingId: docRef.id,
      merchantTxnNo: merchantTxnNo!,
      amount: pricing.totalAmount,
      formattedAmount: pricing.formattedTotal,
      baseAmount: pricing.baseAmount,
      taxes: pricing.taxes,
      nights: pricing.nights,
      rooms: pricing.rooms,
      guests,
      customerName,
      email,
      phone,
      roomType: pricing.roomId,
      roomName: pricing.roomName,
      checkIn,
      checkOut,
    });

    const origin = getAppOrigin(request);
    const returnURL = `${origin}/api/payment/icici/callback`;

    const saleResult = await initiateIciciSale({
      amount: pricing.formattedTotal,
      customerEmail: email,
      customerMobile: phone,
      customerName,
      merchantTxnNo: merchantTxnNo!,
      returnURL,
      origin,
      addlParam1: docRef.id,
      addlParam2: pricing.roomId,
      txnDate: formatIstTimestamp(),
    });

    await Promise.all([
      docRef.update({
        tranCtx: saleResult.tranCtx,
        updatedAt: FieldValue.serverTimestamp(),
      }),
      adminDb
        .collection('payment_transactions')
        .doc(merchantTxnNo!)
        .update({
          sandboxFallback: saleResult.isSandboxFallback,
          updatedAt: FieldValue.serverTimestamp(),
        }),
    ]);

    return NextResponse.json({
      success: true,
      mode: 'online',
      bookingId: docRef.id,
      merchantTxnNo: saleResult.merchantTxnNo,
      redirectUrl: saleResult.redirectUrl,
      pricing,
    });
  } catch (error) {
    console.error('[ICICI Initiate] Error:', error);
    const message =
      error instanceof Error
        ? error.message
        : 'Unable to initiate payment. Please try again.';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
