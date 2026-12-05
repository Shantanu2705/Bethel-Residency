import { NextRequest, NextResponse } from 'next/server';
import { getAppOrigin } from '@/lib/payment/icici';
import { reconcileIciciTransaction } from '@/lib/payment/transactions';

async function handleCallback(
  request: NextRequest,
  payload: Record<string, unknown>
) {
  const origin = getAppOrigin(request);
  const merchantTxnNo = String(payload.merchantTxnNo ?? '').trim();

  if (!merchantTxnNo) {
    return NextResponse.redirect(
      `${origin}/booking/status?error=missing_txn`,
      303
    );
  }

  try {
    await reconcileIciciTransaction(merchantTxnNo, payload);
  } catch (error) {
    console.error('[ICICI Callback] Reconciliation error:', error);
  }

  return NextResponse.redirect(
    `${origin}/booking/status?txnNo=${encodeURIComponent(merchantTxnNo)}`,
    303
  );
}

/**
 * ICICI PG posts payment outcome to returnURL as application/x-www-form-urlencoded.
 */
export async function POST(request: NextRequest) {
  const payload: Record<string, unknown> = {};
  const contentType = request.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    const json = (await request.json()) as Record<string, unknown>;
    Object.assign(payload, json);
  } else {
    const formData = await request.formData();
    formData.forEach((value, key) => {
      payload[key] = typeof value === 'string' ? value : value.name;
    });
  }

  return handleCallback(request, payload);
}

export async function GET(request: NextRequest) {
  const payload: Record<string, unknown> = {};
  request.nextUrl.searchParams.forEach((value, key) => {
    payload[key] = value;
  });

  return handleCallback(request, payload);
}
