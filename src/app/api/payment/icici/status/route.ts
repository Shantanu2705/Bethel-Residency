import { NextRequest, NextResponse } from 'next/server';
import {
  getTransactionSummary,
  reconcileIciciTransaction,
} from '@/lib/payment/transactions';

export async function GET(request: NextRequest) {
  const txnNo = request.nextUrl.searchParams.get('txnNo')?.trim();
  const refresh = request.nextUrl.searchParams.get('refresh') === '1';

  if (!txnNo) {
    return NextResponse.json(
      { success: false, error: 'Missing txnNo parameter' },
      { status: 400 }
    );
  }

  try {
    let summary = await getTransactionSummary(txnNo);
    if (!summary) {
      return NextResponse.json(
        { success: false, error: 'Transaction not found' },
        { status: 404 }
      );
    }

    if (
      refresh ||
      summary.status === 'initiated' ||
      summary.status === 'pending'
    ) {
      await reconcileIciciTransaction(txnNo);
      summary = await getTransactionSummary(txnNo);
    }

    return NextResponse.json({ success: true, transaction: summary });
  } catch (error) {
    console.error('[ICICI Status API] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch transaction status' },
      { status: 500 }
    );
  }
}
