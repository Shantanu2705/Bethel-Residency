'use server'

import { adminDb } from '@/lib/firebase/admin';
import type { InvoiceBookingData } from '@/components/admin/DownloadPdfButton';

export async function getUserBookings(userId: string): Promise<InvoiceBookingData[]> {
  try {
    const snapshot = await adminDb
      .collection('bookings')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        customerName: String(data.customerName ?? ''),
        email: String(data.email ?? ''),
        phone: String(data.phone ?? ''),
        roomType: String(data.roomType ?? ''),
        roomName: (data.roomName as string | undefined) ?? null,
        checkIn: String(data.checkIn ?? ''),
        checkOut: String(data.checkOut ?? ''),
        guests: typeof data.guests === 'number' ? data.guests : null,
        rooms: typeof data.rooms === 'number' ? data.rooms : null,
        nights: typeof data.nights === 'number' ? data.nights : null,
        baseAmount: typeof data.baseAmount === 'number' ? data.baseAmount : null,
        taxes: typeof data.taxes === 'number' ? data.taxes : null,
        amount: typeof data.amount === 'number' ? data.amount : null,
        status: (data.status as string | undefined) ?? 'pending',
        paymentStatus: (data.paymentStatus as string | undefined) ?? null,
        paymentMode: (data.paymentMode as string | undefined) ?? null,
        isPaid: Boolean(data.isPaid),
        merchantTxnNo: (data.merchantTxnNo as string | undefined) ?? null,
        iciciTxnId: (data.iciciTxnId as string | undefined) ?? null,
        createdAt:
          data.createdAt?.toDate?.().toISOString() ||
          new Date().toISOString(),
      };
    });
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    return [];
  }
}
