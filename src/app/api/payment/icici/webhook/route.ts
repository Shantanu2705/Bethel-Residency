import { NextRequest, NextResponse } from 'next/server';
import { reconcileIciciTransaction } from '@/lib/payment/transactions';

/**
 * Server-to-server Payment Advice webhook for ICICI PG.
 * Accepts both application/json and application/x-www-form-urlencoded.
 */
export async function POST(request: NextRequest) {
  try {
    const payload: Record<string, unknown> = {};
    const contentType = request.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      const json = (await request.json()) as Record<string, unknown>;
      Object.assign(payload, json);
    } else {
      const rawBody = await request.text();
      const params = new URLSearchParams(rawBody);
      params.forEach((value, key) => {
        payload[key] = value;
      });
    }

    const merchantTxnNo = String(payload.merchantTxnNo ?? '').trim();
    if (!merchantTxnNo) {
      return NextResponse.json(
        { received: false, error: 'Missing merchantTxnNo' },
        { status: 400 }
      );
    }

    const result = await reconcileIciciTransaction(merchantTxnNo, payload);
    return NextResponse.json({
      received: true,
      merchantTxnNo: result.merchantTxnNo,
      paymentState: result.paymentState,
    });
  } catch (error) {
    console.error('[ICICI Webhook] Error:', error);
    return NextResponse.json(
      { received: false, error: 'Webhook processing error' },
      { status: 500 }
    );
  }
}
