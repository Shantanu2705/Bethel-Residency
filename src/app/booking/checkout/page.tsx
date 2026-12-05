import Link from 'next/link';
import { getTransactionSummary } from '@/lib/payment/transactions';
import { getIciciConfig } from '@/lib/payment/icici';
import { SandboxCheckoutClient } from '@/components/booking/SandboxCheckoutClient';
import { Button } from '@/components/ui/Button';

export const dynamic = 'force-dynamic';

interface CheckoutPageProps {
  searchParams: Promise<{ txnNo?: string }>;
}

export default async function SandboxCheckoutPage({
  searchParams,
}: CheckoutPageProps) {
  const { txnNo } = await searchParams;
  const config = getIciciConfig();

  if (!config.allowSandboxFallback || !txnNo) {
    return (
      <main className="pt-32 pb-24 min-h-screen bg-brand-offwhite">
        <div className="container mx-auto px-6 max-w-xl text-center bg-white p-10 border border-gray-200 shadow">
          <h1 className="text-2xl font-serif mb-3">Checkout Unavailable</h1>
          <p className="text-gray-600 text-sm mb-6">
            Missing or invalid transaction reference.
          </p>
          <Link href="/booking">
            <Button>Return to Booking</Button>
          </Link>
        </div>
      </main>
    );
  }

  const summary = await getTransactionSummary(txnNo);
  if (!summary || !summary.sandboxFallback) {
    return (
      <main className="pt-32 pb-24 min-h-screen bg-brand-offwhite">
        <div className="container mx-auto px-6 max-w-xl text-center bg-white p-10 border border-gray-200 shadow">
          <h1 className="text-2xl font-serif mb-3">Session Not Found</h1>
          <p className="text-gray-600 text-sm mb-6">
            This payment session does not exist or has expired.
          </p>
          <Link href="/booking">
            <Button>Start New Booking</Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="pt-32 pb-24 min-h-screen bg-brand-offwhite">
      <div className="container mx-auto px-6 md:px-12 max-w-4xl">
        <SandboxCheckoutClient
          merchantTxnNo={summary.merchantTxnNo}
          amount={summary.amount ?? 0}
          customerName={summary.customerName ?? 'Guest'}
          roomName={
            summary.roomName ??
            (summary.roomType ? summary.roomType.replace(/-/g, ' ') : 'Room Stay')
          }
          checkIn={summary.checkIn ?? ''}
          checkOut={summary.checkOut ?? ''}
        />
      </div>
    </main>
  );
}
