'use client';

import { useEffect, useState } from 'react';
import { cmsDelete, cmsGetCollection, cmsUpdate } from '@/lib/admin/client';
import { DownloadPdfButton, InvoiceBookingData } from '@/components/admin/DownloadPdfButton';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

type BookingRow = InvoiceBookingData & {
  paymentMethod?: string;
  updatedAt?: string;
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState<BookingRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    cmsGetCollection<BookingRow[]>('bookings')
      .then((data) => {
        if (active) setBookings(data);
      })
      .catch((err) => {
        if (active) toast.error(err instanceof Error ? err.message : 'Failed to load bookings');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await cmsUpdate('bookings', id, { status });
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status } : b))
      );
      toast.success('Booking status updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await cmsDelete('bookings', deleteTarget.id);
      setBookings((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      toast.success('Booking deleted');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = bookings.filter((b) => {
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    const q = search.toLowerCase();
    const matchesQuery =
      !q ||
      b.customerName?.toLowerCase().includes(q) ||
      b.email?.toLowerCase().includes(q) ||
      b.id.toLowerCase().includes(q) ||
      b.merchantTxnNo?.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-semibold text-slate-900">
          Bookings &amp; Invoices
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage reservations, payment statuses, and downloadable GST invoices.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guest, email, booking ID, or txn ref..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <th className="py-3.5 px-5">Guest</th>
                <th className="py-3.5 px-5">Stay</th>
                <th className="py-3.5 px-5">Amount &amp; Payment</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">
                    Loading bookings...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">
                    No bookings found.
                  </td>
                </tr>
              ) : (
                filtered.map((booking) => (
                  <tr key={booking.id} className="hover:bg-slate-50/70">
                    <td className="py-4 px-5">
                      <p className="font-semibold text-slate-900">
                        {booking.customerName}
                      </p>
                      <p className="text-xs text-slate-500">{booking.email}</p>
                      <p className="text-xs text-slate-500">{booking.phone}</p>
                    </td>
                    <td className="py-4 px-5">
                      <p className="font-medium capitalize text-slate-800">
                        {booking.roomName || booking.roomType.replace(/-/g, ' ')}
                      </p>
                      <p className="text-xs text-slate-500">
                        {booking.checkIn} → {booking.checkOut}
                      </p>
                    </td>
                    <td className="py-4 px-5">
                      <p className="font-semibold text-slate-900">
                        {typeof booking.amount === 'number'
                          ? `₹${booking.amount.toLocaleString('en-IN')}`
                          : '—'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {booking.paymentStatus === 'paid' || booking.isPaid
                          ? `Paid (${booking.paymentMode || 'Online'})`
                          : 'Pay at Hotel / Unpaid'}
                      </p>
                      {booking.merchantTxnNo && (
                        <p className="text-[11px] font-mono text-slate-400">
                          {booking.merchantTxnNo}
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-5">
                      <select
                        value={booking.status || 'pending'}
                        onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                        className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border ${
                          booking.status === 'confirmed'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : booking.status === 'cancelled'
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <DownloadPdfButton
                          booking={booking}
                          label="Invoice"
                          size="sm"
                        />
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(booking)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                          title="Delete Booking"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Booking"
        description={`Are you sure you want to permanently delete the reservation for ${deleteTarget?.customerName}?`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
