import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from '@/lib/firebase/admin';
import {
  checkIciciTransactionStatus,
  getIciciConfig,
  interpretIciciStatus,
  NormalizedPaymentState,
  verifySecureHash,
} from '@/lib/payment/icici';

export interface CreatePaymentRecordInput {
  bookingId: string;
  merchantTxnNo: string;
  amount: number;
  formattedAmount: string;
  baseAmount: number;
  taxes: number;
  nights: number;
  rooms: number;
  guests: number;
  customerName: string;
  email: string;
  phone: string;
  roomType: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
}

export async function createPaymentTransactionRecord(
  input: CreatePaymentRecordInput
): Promise<void> {
  await adminDb.collection('payment_transactions').doc(input.merchantTxnNo).set({
    bookingId: input.bookingId,
    merchantTxnNo: input.merchantTxnNo,
    amount: input.amount,
    formattedAmount: input.formattedAmount,
    baseAmount: input.baseAmount,
    taxes: input.taxes,
    nights: input.nights,
    rooms: input.rooms,
    guests: input.guests,
    currency: 'INR',
    customerName: input.customerName,
    email: input.email,
    phone: input.phone,
    roomType: input.roomType,
    roomName: input.roomName,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    status: 'initiated',
    sandboxFallback: false,
    gateway: 'icici_pg',
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
}

export interface ReconcileResult {
  merchantTxnNo: string;
  bookingId: string | null;
  paymentState: NormalizedPaymentState;
  amount: number | null;
  iciciTxnId: string | null;
  paymentMode: string | null;
  description: string;
  hashValid: boolean | null;
}

/**
 * Verifies incoming callback/webhook payload hash (if provided) and confirms the
 * final transaction state independently via ICICI's Status Check API (or signed
 * UAT sandbox simulation when sandboxFallback=true in UAT mode).
 */
export async function reconcileIciciTransaction(
  merchantTxnNo: string,
  incomingPayload?: Record<string, unknown>
): Promise<ReconcileResult> {
  const config = getIciciConfig();
  const txRef = adminDb.collection('payment_transactions').doc(merchantTxnNo);
  const txSnap = await txRef.get();
  const txData = txSnap.exists ? txSnap.data() : undefined;

  let hashValid: boolean | null = null;
  if (incomingPayload && typeof incomingPayload.secureHash === 'string') {
    hashValid = verifySecureHash(incomingPayload, config.secretKey);
    if (!hashValid) {
      console.warn(
        `[ICICI PG] Invalid incoming secureHash for merchantTxnNo=${merchantTxnNo}`
      );
    }
  }

  const isUatSandboxTx =
    config.allowSandboxFallback && txData?.sandboxFallback === true;

  let statusResponse: Record<string, unknown>;

  if (isUatSandboxTx && incomingPayload && hashValid) {
    statusResponse = incomingPayload;
  } else if (isUatSandboxTx && txData?.status) {
    statusResponse = {
      responseCode:
        txData.status === 'paid'
          ? '0000'
          : txData.status === 'failed'
            ? '039'
            : 'P0030',
      txnStatus:
        txData.status === 'paid'
          ? 'SUC'
          : txData.status === 'failed'
            ? 'REJ'
            : 'REQ',
      txnID: txData.iciciTxnId ?? null,
      paymentMode: txData.paymentMode ?? null,
      amount: txData.formattedAmount ?? undefined,
      respDescription: txData.description ?? 'UAT Sandbox Payment',
    };
  } else {
    try {
      statusResponse = await checkIciciTransactionStatus({
        originalTxnNo: merchantTxnNo,
      });
    } catch (err) {
      console.error('[ICICI PG] Status Check API error:', err);
      const fallbackState: NormalizedPaymentState =
        incomingPayload && hashValid
          ? interpretIciciStatus(incomingPayload)
          : 'pending';

      return {
        merchantTxnNo,
        bookingId: (txData?.bookingId as string | undefined) ?? null,
        paymentState: fallbackState,
        amount: (txData?.amount as number | undefined) ?? null,
        iciciTxnId: (incomingPayload?.txnID as string | undefined) ?? null,
        paymentMode: (incomingPayload?.paymentMode as string | undefined) ?? null,
        description: 'Verification pending — please check status again shortly.',
        hashValid,
      };
    }

    if (typeof statusResponse.secureHash === 'string') {
      const statusHashValid = verifySecureHash(statusResponse, config.secretKey);
      if (!statusHashValid) {
        console.warn(
          `[ICICI PG] Status response secureHash mismatch for merchantTxnNo=${merchantTxnNo}`
        );
        return {
          merchantTxnNo,
          bookingId: (txData?.bookingId as string | undefined) ?? null,
          paymentState: 'failed',
          amount: (txData?.amount as number | undefined) ?? null,
          iciciTxnId: null,
          paymentMode: null,
          description: 'Gateway signature verification failed.',
          hashValid: false,
        };
      }
    }
  }

  let paymentState = interpretIciciStatus(statusResponse);

  const expectedAmount =
    typeof txData?.amount === 'number' ? txData.amount : null;
  const returnedAmount =
    statusResponse.amount !== undefined ? Number(statusResponse.amount) : null;

  if (
    paymentState === 'paid' &&
    expectedAmount !== null &&
    returnedAmount !== null &&
    !Number.isNaN(returnedAmount) &&
    Math.abs(expectedAmount - returnedAmount) > 0.01
  ) {
    console.error(
      `[ICICI PG] Amount mismatch for ${merchantTxnNo}: expected ${expectedAmount}, got ${returnedAmount}`
    );
    paymentState = 'failed';
  }

  const iciciTxnId =
    (statusResponse.txnID as string | undefined) ||
    (incomingPayload?.txnID as string | undefined) ||
    null;
  const paymentMode =
    (statusResponse.paymentMode as string | undefined) ||
    (incomingPayload?.paymentMode as string | undefined) ||
    null;
  const description =
    (statusResponse.txnRespDescription as string | undefined) ||
    (statusResponse.respDescription as string | undefined) ||
    (statusResponse.responseDescription as string | undefined) ||
    (incomingPayload?.respDescription as string | undefined) ||
    (paymentState === 'paid'
      ? 'Transaction successful'
      : paymentState === 'pending'
        ? 'Awaiting payment confirmation'
        : 'Transaction was not completed');

  const bookingId =
    (txData?.bookingId as string | undefined) ||
    (incomingPayload?.addlParam1 as string | undefined) ||
    null;

  if (txSnap.exists) {
    await txRef.update({
      status: paymentState,
      iciciTxnId,
      paymentMode,
      responseCode: statusResponse.responseCode ?? null,
      txnResponseCode: statusResponse.txnResponseCode ?? null,
      txnStatus: statusResponse.txnStatus ?? null,
      description,
      updatedAt: FieldValue.serverTimestamp(),
    });
  }

  if (bookingId) {
    const bookingUpdate: Record<string, unknown> = {
      paymentStatus: paymentState,
      merchantTxnNo,
      iciciTxnId,
      paymentMode,
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (paymentState === 'paid') {
      bookingUpdate.status = 'confirmed';
      bookingUpdate.isPaid = true;
      bookingUpdate.paidAt = FieldValue.serverTimestamp();
    }

    await adminDb.collection('bookings').doc(bookingId).update(bookingUpdate);
  }

  return {
    merchantTxnNo,
    bookingId,
    paymentState,
    amount: expectedAmount ?? returnedAmount,
    iciciTxnId,
    paymentMode,
    description,
    hashValid,
  };
}

export async function getTransactionSummary(merchantTxnNo: string) {
  const txSnap = await adminDb
    .collection('payment_transactions')
    .doc(merchantTxnNo)
    .get();

  if (!txSnap.exists) {
    return null;
  }

  const data = txSnap.data()!;
  return {
    merchantTxnNo: data.merchantTxnNo as string,
    bookingId: (data.bookingId as string) ?? null,
    amount: (data.amount as number) ?? null,
    baseAmount: (data.baseAmount as number | null) ?? null,
    taxes: (data.taxes as number | null) ?? null,
    nights: (data.nights as number | null) ?? null,
    rooms: (data.rooms as number | null) ?? null,
    guests: (data.guests as number | null) ?? null,
    status: (data.status as string) ?? 'initiated',
    sandboxFallback: Boolean(data.sandboxFallback),
    iciciTxnId: (data.iciciTxnId as string | null) ?? null,
    paymentMode: (data.paymentMode as string | null) ?? null,
    description: (data.description as string | null) ?? null,
    customerName: (data.customerName as string | null) ?? null,
    email: (data.email as string | null) ?? null,
    phone: (data.phone as string | null) ?? null,
    roomType: (data.roomType as string | null) ?? null,
    roomName: (data.roomName as string | null) ?? null,
    checkIn: (data.checkIn as string | null) ?? null,
    checkOut: (data.checkOut as string | null) ?? null,
    createdAt: data.createdAt?.toDate?.().toISOString() ?? new Date().toISOString(),
  };
}
