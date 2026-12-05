import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import {
  formatIstTimestamp,
  generateSecureHash,
  getAppOrigin,
  getIciciConfig,
} from '@/lib/payment/icici';
import { reconcileIciciTransaction } from '@/lib/payment/transactions';

/**
 * Completes a UAT sandbox simulated payment when the shared UAT MID is inactive.
 * Strictly disabled in LIVE mode.
 */
export async function POST(request: NextRequest) {
  try {
    const config = getIciciConfig();
    if (!config.allowSandboxFallback) {
      return NextResponse.json(
        { success: false, error: 'Sandbox checkout is disabled in LIVE mode.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const merchantTxnNo = String(body.merchantTxnNo ?? '').trim();
    const outcome = body.outcome === 'fail' ? 'fail' : 'success';
    const paymentMode = String(body.paymentMode ?? 'CARD').slice(0, 20);

    if (!merchantTxnNo) {
      return NextResponse.json(
        { success: false, error: 'Missing merchantTxnNo' },
        { status: 400 }
      );
    }

    const txSnap = await adminDb
      .collection('payment_transactions')
      .doc(merchantTxnNo)
      .get();

    if (!txSnap.exists || txSnap.data()?.sandboxFallback !== true) {
      return NextResponse.json(
        { success: false, error: 'Invalid or non-sandbox transaction' },
        { status: 400 }
      );
    }

    const txData = txSnap.data()!;
    const callbackPayload: Record<string, unknown> = {
      merchantId: config.merchantId,
      merchantTxnNo,
      amount: txData.formattedAmount,
      paymentMode,
      txnID: `UAT${Date.now()}`,
      paymentDateTime: formatIstTimestamp(),
      responseCode: outcome === 'success' ? '0000' : '039',
      txnStatus: outcome === 'success' ? 'SUC' : 'REJ',
      respDescription:
        outcome === 'success'
          ? 'Transaction successful (UAT Sandbox)'
          : 'Transaction cancelled in UAT Sandbox',
    };

    callbackPayload.secureHash = generateSecureHash(
      callbackPayload,
      config.secretKey
    );

    await reconcileIciciTransaction(merchantTxnNo, callbackPayload);

    const origin = getAppOrigin(request);
    return NextResponse.json({
      success: true,
      redirectUrl: `${origin}/booking/status?txnNo=${encodeURIComponent(merchantTxnNo)}`,
    });
  } catch (error) {
    console.error('[ICICI Sandbox Complete] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process UAT sandbox payment' },
      { status: 500 }
    );
  }
}
