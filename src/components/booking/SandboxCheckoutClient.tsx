'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { CreditCard, ShieldCheck, Smartphone, Landmark, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

interface SandboxCheckoutClientProps {
  merchantTxnNo: string;
  amount: number;
  customerName: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
}

export function SandboxCheckoutClient({
  merchantTxnNo,
  amount,
  customerName,
  roomName,
  checkIn,
  checkOut,
}: SandboxCheckoutClientProps) {
  const [mode, setMode] = useState<'CARD' | 'UPI' | 'NB'>('CARD');
  const [submitting, setSubmitting] = useState(false);

  const handleAction = async (outcome: 'success' | 'fail') => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/payment/icici/sandbox-complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchantTxnNo,
          outcome,
          paymentMode: mode,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.redirectUrl) {
        toast.error(data.error || 'Could not complete checkout');
        setSubmitting(false);
        return;
      }
      window.location.href = data.redirectUrl;
    } catch {
      toast.error('Network error during checkout');
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white shadow-2xl border border-gray-200 overflow-hidden">
      {/* Gateway Top Bar */}
      <div className="bg-[#1A1A1A] text-white px-6 py-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brand-green font-medium">
            ICICI Payment Gateway · UAT Checkout
          </p>
          <h1 className="text-xl font-serif mt-1">Bethel Residency</h1>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">Payable Amount</p>
          <p className="text-2xl font-serif text-white">
            ₹{amount.toLocaleString('en-IN')}.00
          </p>
        </div>
      </div>

      {/* Notice Banner */}
      <div className="bg-amber-50 border-b border-amber-200 px-6 py-3 flex items-start gap-3 text-xs text-amber-900">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
        <span>
          <strong>UAT Sandbox Mode:</strong> The shared ICICI UAT merchant ID is
          currently inactive on ICICI&apos;s sandbox server, so this local UAT
          checkout is pre-filled with ICICI&apos;s official test instruments. Once
          you add active ICICI merchant credentials in <code>.env.local</code>,
          customers go straight to ICICI&apos;s live page.
        </span>
      </div>

      <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Payment Method Tabs */}
        <div className="md:col-span-2 space-y-6">
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setMode('CARD')}
              className={`flex items-center justify-center gap-2 py-3 px-3 border text-sm font-medium transition-colors ${
                mode === 'CARD'
                  ? 'border-brand-green bg-brand-green/10 text-brand-charcoal'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              Card
            </button>
            <button
              type="button"
              onClick={() => setMode('UPI')}
              className={`flex items-center justify-center gap-2 py-3 px-3 border text-sm font-medium transition-colors ${
                mode === 'UPI'
                  ? 'border-brand-green bg-brand-green/10 text-brand-charcoal'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              UPI
            </button>
            <button
              type="button"
              onClick={() => setMode('NB')}
              className={`flex items-center justify-center gap-2 py-3 px-3 border text-sm font-medium transition-colors ${
                mode === 'NB'
                  ? 'border-brand-green bg-brand-green/10 text-brand-charcoal'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Landmark className="w-4 h-4" />
              NetBanking
            </button>
          </div>

          {mode === 'CARD' && (
            <div className="space-y-4 border border-gray-200 p-5 bg-brand-offwhite/50">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">
                  UAT Test Card Number
                </label>
                <input
                  type="text"
                  defaultValue="4761 3400 0000 0035"
                  className="w-full border border-gray-300 bg-white px-3 py-2.5 text-sm font-mono"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">
                    Expiry
                  </label>
                  <input
                    type="text"
                    defaultValue="12/26"
                    className="w-full border border-gray-300 bg-white px-3 py-2.5 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">
                    CVV
                  </label>
                  <input
                    type="text"
                    defaultValue="123"
                    className="w-full border border-gray-300 bg-white px-3 py-2.5 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">
                    Test OTP
                  </label>
                  <input
                    type="text"
                    defaultValue="123456"
                    className="w-full border border-gray-300 bg-white px-3 py-2.5 text-sm font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {mode === 'UPI' && (
            <div className="space-y-4 border border-gray-200 p-5 bg-brand-offwhite/50">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">
                  UAT Test UPI VPA
                </label>
                <input
                  type="text"
                  defaultValue="test@ybl"
                  className="w-full border border-gray-300 bg-white px-3 py-2.5 text-sm font-mono"
                />
              </div>
              <p className="text-xs text-gray-500">
                Simulated instant UPI approval using ICICI UAT test VPA.
              </p>
            </div>
          )}

          {mode === 'NB' && (
            <div className="space-y-4 border border-gray-200 p-5 bg-brand-offwhite/50">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">
                  Select Test Bank
                </label>
                <select className="w-full border border-gray-300 bg-white px-3 py-2.5 text-sm">
                  <option>CC Avenue Test Bank</option>
                  <option>ICICI Test NetBanking</option>
                </select>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              type="button"
              onClick={() => handleAction('success')}
              disabled={submitting}
              className="flex-1 min-w-[200px]"
            >
              {submitting
                ? 'Authorizing Payment...'
                : `Pay ₹${amount.toLocaleString('en-IN')} Now`}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleAction('fail')}
              disabled={submitting}
              className="border-red-300 text-red-700 hover:bg-red-50 hover:text-red-800"
            >
              Cancel / Simulate Fail
            </Button>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-brand-offwhite border border-gray-200 p-5 space-y-3 text-sm h-fit">
          <h2 className="font-serif text-lg border-b border-gray-300 pb-2 text-brand-charcoal">
            Order Details
          </h2>
          <div className="flex justify-between gap-2">
            <span className="text-gray-500">Guest</span>
            <span className="font-medium text-right">{customerName}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-gray-500">Room</span>
            <span className="font-medium text-right">{roomName}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-gray-500">Stay</span>
            <span className="font-medium text-right">
              {checkIn} → {checkOut}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-gray-500">Txn Ref</span>
            <span className="font-mono text-xs text-right break-all">
              {merchantTxnNo}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500 pt-3 border-t border-gray-300">
            <ShieldCheck className="w-4 h-4 text-brand-green shrink-0" />
            <span>HMAC-SHA256 Signed Callback Verification</span>
          </div>
        </div>
      </div>
    </div>
  );
}
