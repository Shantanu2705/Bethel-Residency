import { Check, Clock, AlertCircle } from 'lucide-react';
import { adminDb } from '@/lib/firebase/admin';
import {
  getTransactionSummary,
  reconcileIciciTransaction,
} from '@/lib/payment/transactions';
import { PaymentStatusClient } from '@/components/booking/PaymentStatusClient';
import { InvoiceBookingData } from '@/components/admin/DownloadPdfButton';

export const dynamic = 'force-dynamic';

interface StatusPageProps {
  searchParams: Promise<{
    txnNo?: string;
    bookingId?: string;
    mode?: string;
    error?: string;
  }>;
}

export default async function BookingStatusPage({ searchParams }: StatusPageProps) {
  const params = await searchParams;
  const txnNo = params.txnNo?.trim();
  const bookingId = params.bookingId?.trim();
  const mode = params.mode?.trim();
  const errorParam = params.error?.trim();

  let status: 'paid' | 'pending' | 'failed' | 'hotel' = 'pending';
  let title = 'Payment Verification';
  let subtitle = 'Checking your reservation details.';
  let invoiceBooking: InvoiceBookingData | null = null;
  let details: {
    bookingId?: string | null;
    merchantTxnNo?: string | null;
    iciciTxnId?: string | null;
    amount?: number | null;
    customerName?: string | null;
    roomName?: string | null;
    roomType?: string | null;
    checkIn?: string | null;
    checkOut?: string | null;
    paymentMode?: string | null;
  } = {};

  if (mode === 'hotel' && bookingId) {
    const snap = await adminDb.collection('bookings').doc(bookingId).get();
    const data = snap.exists ? snap.data() : undefined;
    status = 'hotel';
    title = 'Reservation Received!';
    subtitle =
      'Your stay has been reserved. Payment will be collected at the hotel upon arrival.';
    details = {
      bookingId,
      amount: typeof data?.amount === 'number' ? data.amount : null,
      customerName: (data?.customerName as string | undefined) ?? null,
      roomName: (data?.roomName as string | undefined) ?? null,
      roomType: (data?.roomType as string | undefined) ?? null,
      checkIn: (data?.checkIn as string | undefined) ?? null,
      checkOut: (data?.checkOut as string | undefined) ?? null,
    };
    if (data) {
      invoiceBooking = {
        id: bookingId,
        customerName: String(data.customerName ?? 'Guest'),
        email: String(data.email ?? ''),
        phone: String(data.phone ?? ''),
        roomType: String(data.roomType ?? 'deluxe-room'),
        roomName: (data.roomName as string | undefined) ?? null,
        checkIn: String(data.checkIn ?? ''),
        checkOut: String(data.checkOut ?? ''),
        guests: typeof data.guests === 'number' ? data.guests : 2,
        rooms: typeof data.rooms === 'number' ? data.rooms : 1,
        nights: typeof data.nights === 'number' ? data.nights : null,
        baseAmount: typeof data.baseAmount === 'number' ? data.baseAmount : null,
        taxes: typeof data.taxes === 'number' ? data.taxes : null,
        amount: typeof data.amount === 'number' ? data.amount : null,
        status: String(data.status ?? 'pending'),
        paymentStatus: String(data.paymentStatus ?? 'pay_at_hotel'),
        isPaid: false,
        createdAt: data.createdAt?.toDate?.().toISOString() ?? new Date().toISOString(),
      };
    }
  } else if (txnNo) {
    let summary = await getTransactionSummary(txnNo);
    if (summary && (summary.status === 'initiated' || summary.status === 'pending')) {
      await reconcileIciciTransaction(txnNo);
      summary = await getTransactionSummary(txnNo);
    }

    if (!summary) {
      status = 'failed';
      title = 'Transaction Not Found';
      subtitle = 'We could not find a matching payment transaction for this reference.';
    } else {
      details = {
        bookingId: summary.bookingId,
        merchantTxnNo: summary.merchantTxnNo,
        iciciTxnId: summary.iciciTxnId,
        amount: summary.amount,
        customerName: summary.customerName,
        roomName: summary.roomName,
        roomType: summary.roomType,
        checkIn: summary.checkIn,
        checkOut: summary.checkOut,
        paymentMode: summary.paymentMode,
      };

      if (summary.status === 'paid') {
        status = 'paid';
        title = 'Booking Confirmed!';
        subtitle =
          'Your online payment was verified and your stay at Bethel Residency is confirmed. You can download your tax invoice below.';
        invoiceBooking = {
          id: summary.bookingId ?? summary.merchantTxnNo,
          customerName: summary.customerName ?? 'Guest',
          email: summary.email ?? '',
          phone: summary.phone ?? '',
          roomType: summary.roomType ?? 'deluxe-room',
          roomName: summary.roomName,
          checkIn: summary.checkIn ?? '',
          checkOut: summary.checkOut ?? '',
          guests: summary.guests,
          rooms: summary.rooms,
          nights: summary.nights,
          baseAmount: summary.baseAmount,
          taxes: summary.taxes,
          amount: summary.amount,
          status: 'confirmed',
          paymentStatus: 'paid',
          paymentMode: summary.paymentMode,
          isPaid: true,
          merchantTxnNo: summary.merchantTxnNo,
          iciciTxnId: summary.iciciTxnId,
          createdAt: summary.createdAt,
        };
      } else if (summary.status === 'pending' || summary.status === 'initiated') {
        status = 'pending';
        title = 'Payment Pending Confirmation';
        subtitle =
          summary.description ||
          'Your payment is awaiting confirmation from the bank. Please refresh status in a moment.';
      } else {
        status = 'failed';
        title = 'Payment Not Completed';
        subtitle =
          summary.description ||
          'The payment could not be completed. No amount has been confirmed for this booking.';
      }
    }
  } else if (errorParam) {
    status = 'failed';
    title = 'Payment Callback Error';
    subtitle = 'Missing transaction reference in gateway response.';
  } else {
    status = 'failed';
    title = 'Invalid Status Request';
    subtitle = 'No booking or transaction reference was provided.';
  }

  return (
    <main className="pt-32 pb-24 min-h-screen bg-brand-offwhite">
      <div className="container mx-auto px-6 md:px-12 max-w-2xl">
        <div className="bg-white p-8 md:p-12 shadow-xl border border-gray-100 text-center space-y-6">
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto ${
              status === 'paid' || status === 'hotel'
                ? 'bg-brand-green text-white'
                : status === 'pending'
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-red-100 text-red-700'
            }`}
          >
            {status === 'paid' || status === 'hotel' ? (
              <Check className="w-10 h-10" />
            ) : status === 'pending' ? (
              <Clock className="w-10 h-10" />
            ) : (
              <AlertCircle className="w-10 h-10" />
            )}
          </div>

          <div>
            <h1 className="text-3xl font-serif text-brand-charcoal mb-3">
              {title}
            </h1>
            <p className="text-gray-600 font-light max-w-lg mx-auto">
              {subtitle}
            </p>
          </div>

          {(details.bookingId || details.merchantTxnNo || details.amount !== undefined) && (
            <div className="bg-brand-offwhite border border-gray-200 p-6 text-left text-sm space-y-2.5">
              {details.bookingId && (
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Booking ID</span>
                  <span className="font-mono font-medium text-brand-charcoal">
                    {details.bookingId}
                  </span>
                </div>
              )}
              {details.merchantTxnNo && (
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Transaction Ref</span>
                  <span className="font-mono font-medium text-brand-charcoal">
                    {details.merchantTxnNo}
                  </span>
                </div>
              )}
              {details.iciciTxnId && (
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Bank Txn ID</span>
                  <span className="font-mono font-medium text-brand-charcoal">
                    {details.iciciTxnId}
                  </span>
                </div>
              )}
              {details.customerName && (
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Guest</span>
                  <span className="font-medium text-brand-charcoal">
                    {details.customerName}
                  </span>
                </div>
              )}
              {(details.roomName || details.roomType) && (
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Room</span>
                  <span className="font-medium capitalize text-brand-charcoal">
                    {details.roomName || details.roomType?.replace(/-/g, ' ')}
                  </span>
                </div>
              )}
              {details.checkIn && details.checkOut && (
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Dates</span>
                  <span className="font-medium text-brand-charcoal">
                    {details.checkIn} → {details.checkOut}
                  </span>
                </div>
              )}
              {details.paymentMode && (
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Payment Mode</span>
                  <span className="font-medium text-brand-charcoal">
                    {details.paymentMode}
                  </span>
                </div>
              )}
              {typeof details.amount === 'number' && (
                <div className="flex justify-between gap-4 border-t border-gray-300 pt-2.5 mt-2.5 text-base font-medium">
                  <span className="text-brand-charcoal">Total Amount</span>
                  <span className="text-brand-green">
                    ₹{details.amount.toLocaleString('en-IN')}
                  </span>
                </div>
              )}
            </div>
          )}

          <PaymentStatusClient
            txnNo={txnNo}
            initialStatus={status === 'hotel' ? 'confirmed' : status}
            invoiceBooking={invoiceBooking}
          />
        </div>
      </div>
    </main>
  );
}
