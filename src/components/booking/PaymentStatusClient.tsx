'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import {
  DownloadPdfButton,
  InvoiceBookingData,
} from '@/components/admin/DownloadPdfButton';
import { RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

interface PaymentStatusClientProps {
  txnNo?: string;
  initialStatus: string;
  invoiceBooking?: InvoiceBookingData | null;
}

export function PaymentStatusClient({
  txnNo,
  initialStatus,
  invoiceBooking,
}: PaymentStatusClientProps) {
  const router = useRouter();
  const [checking, setChecking] = useState(false);

  const handleRefreshStatus = async () => {
    if (!txnNo) return;
    setChecking(true);
    try {
      const res = await fetch(
        `/api/payment/icici/status?txnNo=${encodeURIComponent(txnNo)}&refresh=1`
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || 'Could not refresh payment status');
        return;
      }
      toast.success(
        `Payment status: ${String(data.transaction.status).toUpperCase()}`
      );
      router.refresh();
    } catch {
      toast.error('Network error while checking status');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
      {invoiceBooking &&
        (initialStatus === 'paid' || initialStatus === 'confirmed') && (
          <DownloadPdfButton
            booking={invoiceBooking}
            label="Download Invoice PDF"
            variant="primary"
            size="md"
          />
        )}

      {txnNo && (initialStatus === 'pending' || initialStatus === 'initiated') && (
        <Button onClick={handleRefreshStatus} disabled={checking} variant="outline">
          <RefreshCw
            className={`w-4 h-4 mr-2 ${checking ? 'animate-spin' : ''}`}
          />
          {checking ? 'Checking with Bank...' : 'Refresh Payment Status'}
        </Button>
      )}

      {initialStatus === 'failed' && (
        <Link href="/booking">
          <Button>Try Booking Again</Button>
        </Link>
      )}

      <Link href="/dashboard">
        <Button variant="outline">View My Bookings</Button>
      </Link>

      <Link href="/">
        <Button variant="ghost">Return to Home</Button>
      </Link>
    </div>
  );
}
