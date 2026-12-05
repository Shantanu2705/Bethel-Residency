'use client';

import { useEffect, useState } from 'react';
import type { CmsTestimonial } from '@/lib/cms/types';
import {
  cmsCreate,
  cmsDelete,
  cmsGetCollection,
  cmsUpdate,
} from '@/lib/admin/client';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { Plus, Pencil, Trash2, Star, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminTestimonialsPage() {
  const [items, setItems] = useState<CmsTestimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<(Omit<CmsTestimonial, 'id'> & { id?: string }) | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsTestimonial | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setItems(await cmsGetCollection<CmsTestimonial[]>('testimonials'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load testimonials');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    cmsGetCollection<CmsTestimonial[]>('testimonials')
      .then((data) => {
        if (active) setItems(data);
      })
      .catch((err) => {
        if (active) toast.error(err instanceof Error ? err.message : 'Failed to load testimonials');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.guestName.trim() || !editing.quote.trim()) return;
    setSaving(true);
    try {
      if (editing.id) {
        await cmsUpdate('testimonials', editing.id, editing as Record<string, unknown>);
      } else {
        await cmsCreate('testimonials', editing as Record<string, unknown>);
      }
      toast.success('Testimonial saved');
      setEditing(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-slate-900">
            Testimonials
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Curate verified guest reviews featured on the homepage.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              guestName: '',
              location: '',
              stayOrService: 'Deluxe Stay',
              rating: 5,
              quote: '',
              featured: true,
              status: 'published',
              displayOrder: items.length + 1,
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1A1A1A] text-white text-sm font-medium rounded-xl hover:bg-[#6A7B62]"
        >
          <Plus className="w-4 h-4" /> Add Testimonial
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border p-12 text-center text-slate-500">
          Loading testimonials...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((t) => (
            <div
              key={t.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex gap-0.5 text-amber-500">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4" fill="currentColor" />
                    ))}
                  </div>
                  <span className="text-xs capitalize px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {t.status}
                  </span>
                </div>
                <p className="text-sm text-slate-700 italic">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{t.guestName}</p>
                  <p className="text-xs text-slate-500">
                    {t.location} · {t.stayOrService}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setEditing(t)}
                    className="p-1.5 text-slate-700 hover:bg-slate-100 rounded-lg"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(t)}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-lg">
                {editing.id ? 'Edit Testimonial' : 'New Testimonial'}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Guest Name *"
                  value={editing.guestName}
                  onChange={(e) =>
                    setEditing({ ...editing, guestName: e.target.value })
                  }
                  className="px-3 py-2 border rounded-xl text-sm"
                />
                <input
                  placeholder="City / Location"
                  value={editing.location}
                  onChange={(e) =>
                    setEditing({ ...editing, location: e.target.value })
                  }
                  className="px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Stay / Service"
                  value={editing.stayOrService}
                  onChange={(e) =>
                    setEditing({ ...editing, stayOrService: e.target.value })
                  }
                  className="px-3 py-2 border rounded-xl text-sm"
                />
                <select
                  value={editing.rating}
                  onChange={(e) =>
                    setEditing({ ...editing, rating: Number(e.target.value) })
                  }
                  className="px-3 py-2 border rounded-xl text-sm bg-white"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} Stars
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={3}
                required
                placeholder="Guest review quote *"
                value={editing.quote}
                onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
                className="w-full px-3 py-2 border rounded-xl text-sm"
              />
              <div className="flex justify-between items-center">
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as 'published' | 'draft',
                    })
                  }
                  className="px-3 py-2 border rounded-xl text-sm bg-white"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="px-4 py-2 text-sm bg-slate-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 text-sm bg-slate-900 text-white rounded-xl"
                  >
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Testimonial"
        description={`Delete testimonial from "${deleteTarget?.guestName}"?`}
        loading={saving}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setSaving(true);
          try {
            await cmsDelete('testimonials', deleteTarget.id);
            toast.success('Deleted');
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
