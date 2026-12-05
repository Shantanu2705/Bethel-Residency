'use client';

import { useEffect, useState } from 'react';
import type { CmsEnquiry, EnquiryStatus } from '@/lib/cms/types';
import { cmsDelete, cmsGetCollection, cmsUpdate } from '@/lib/admin/client';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { Download, Search, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<CmsEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selected, setSelected] = useState<CmsEnquiry | null>(null);
  const [notes, setNotes] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<CmsEnquiry | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setEnquiries(await cmsGetCollection<CmsEnquiry[]>('enquiries'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load enquiries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    cmsGetCollection<CmsEnquiry[]>('enquiries')
      .then((data) => {
        if (active) setEnquiries(data);
      })
      .catch((err) => {
        if (active) toast.error(err instanceof Error ? err.message : 'Failed to load enquiries');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = enquiries.filter((e) => {
    const mStatus = statusFilter === 'all' || e.status === statusFilter;
    const mCat = categoryFilter === 'all' || e.category === categoryFilter;
    const q = search.toLowerCase();
    const mQuery =
      !q ||
      e.fullName.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      e.phone.toLowerCase().includes(q) ||
      e.message.toLowerCase().includes(q);
    return mStatus && mCat && mQuery;
  });

  const exportCsv = () => {
    const headers = [
      'ID',
      'Date',
      'Category',
      'Status',
      'Name',
      'Email',
      'Phone',
      'Related Item',
      'Message',
    ];
    const escape = (v: unknown) =>
      `"${String(v ?? '').replace(/"/g, '""').replace(/\n/g, ' ')}"`;
    const lines = [
      headers.join(','),
      ...filtered.map((e) =>
        [
          e.id,
          e.createdAt,
          e.category,
          e.status,
          e.fullName,
          e.email,
          e.phone,
          e.relatedItemName || e.destination || e.eventType || '',
          e.message,
        ]
          .map(escape)
          .join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `bethel-enquiries-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const updateEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    try {
      await cmsUpdate('enquiries', id, { status });
      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status } : e))
      );
      if (selected?.id === id) setSelected({ ...selected, status });
      toast.success('Enquiry status updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const saveNotes = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await cmsUpdate('enquiries', selected.id, { internalNotes: notes });
      setEnquiries((prev) =>
        prev.map((e) =>
          e.id === selected.id ? { ...e, internalNotes: notes } : e
        )
      );
      toast.success('Internal notes saved');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-slate-900">
            Enquiries
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review customer messages across Contact, Stay, Dining, Celebration, and Travel.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white border border-slate-200 rounded-xl hover:bg-slate-50"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, phone..."
            className="w-full pl-9 pr-3 py-2 border rounded-xl text-sm"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 border rounded-xl text-sm bg-white"
        >
          <option value="all">All Categories</option>
          <option value="contact">Contact</option>
          <option value="room">Room</option>
          <option value="dining">Dining</option>
          <option value="celebration">Celebration</option>
          <option value="travel">Travel</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border rounded-xl text-sm bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="in_progress">In Progress</option>
          <option value="converted">Converted</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-slate-50 text-xs uppercase text-slate-500 border-b">
                <th className="py-3 px-5">Guest</th>
                <th className="py-3 px-5">Category / Subject</th>
                <th className="py-3 px-5">Submitted</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">
                    Loading enquiries...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500">
                    No enquiries found.
                  </td>
                </tr>
              ) : (
                filtered.map((enq) => (
                  <tr key={enq.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900">{enq.fullName}</p>
                      <p className="text-xs text-slate-500">{enq.email}</p>
                      <p className="text-xs text-slate-500">{enq.phone}</p>
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="text-[11px] uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                        {enq.category}
                      </span>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-1">
                        {enq.subject ||
                          enq.relatedItemName ||
                          enq.destination ||
                          enq.message}
                      </p>
                    </td>
                    <td className="py-3.5 px-5 text-xs text-slate-500">
                      {new Date(enq.createdAt).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-5">
                      <select
                        value={enq.status}
                        onChange={(e) =>
                          updateEnquiryStatus(enq.id, e.target.value as EnquiryStatus)
                        }
                        className="text-xs font-medium px-2.5 py-1 border rounded-lg bg-white"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="in_progress">In Progress</option>
                        <option value="converted">Converted</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(enq);
                          setNotes(enq.internalNotes || '');
                        }}
                        className="px-3 py-1 text-xs bg-slate-900 text-white rounded-lg"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(enq)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enquiry Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="font-semibold text-lg">{selected.fullName}</h3>
                <p className="text-xs text-slate-500 uppercase">
                  {selected.category} Enquiry
                </p>
              </div>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-sm text-slate-700">
              <p><strong>Email:</strong> {selected.email}</p>
              <p><strong>Phone:</strong> {selected.phone}</p>
              {selected.subject && <p><strong>Subject:</strong> {selected.subject}</p>}
              {selected.relatedItemName && (
                <p><strong>Selected Offering:</strong> {selected.relatedItemName}</p>
              )}
              {selected.checkIn && (
                <p><strong>Dates:</strong> {selected.checkIn} → {selected.checkOut}</p>
              )}
              {selected.preferredDate && (
                <p><strong>Preferred Date:</strong> {selected.preferredDate}</p>
              )}
              {selected.guests && <p><strong>Guests:</strong> {selected.guests}</p>}
              {selected.destination && (
                <p><strong>Destination:</strong> {selected.destination}</p>
              )}
              <div className="p-3 bg-slate-50 rounded-xl border text-slate-800">
                {selected.message || 'No additional message.'}
              </div>
            </div>
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-medium text-slate-600">
                Internal Staff Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl text-sm"
                placeholder="Record follow-up calls or quotes..."
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={saveNotes}
                  disabled={saving}
                  className="px-4 py-2 text-xs font-medium bg-[#1A1A1A] text-white rounded-xl"
                >
                  {saving ? 'Saving...' : 'Save Notes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Enquiry"
        description={`Delete enquiry from ${deleteTarget?.fullName}?`}
        loading={saving}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setSaving(true);
          try {
            await cmsDelete('enquiries', deleteTarget.id);
            toast.success('Enquiry deleted');
            setDeleteTarget(null);
            await load();
          } finally {
            setSaving(false);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
