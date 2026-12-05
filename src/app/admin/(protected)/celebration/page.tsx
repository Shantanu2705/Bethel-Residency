'use client';

import { useEffect, useState } from 'react';
import type { CmsCelebration } from '@/lib/cms/types';
import {
  cmsCreate,
  cmsDelete,
  cmsGetCollection,
  cmsUpdate,
} from '@/lib/admin/client';
import { MediaUploader } from '@/components/admin/MediaUploader';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { slugify } from '@/lib/security/sanitize';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminCelebrationPage() {
  const [items, setItems] = useState<CmsCelebration[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<(Omit<CmsCelebration, 'id'> & { id?: string }) | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsCelebration | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setItems(await cmsGetCollection<CmsCelebration[]>('celebrations'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load celebrations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    cmsGetCollection<CmsCelebration[]>('celebrations')
      .then((data) => {
        if (active) setItems(data);
      })
      .catch((err) => {
        if (active) toast.error(err instanceof Error ? err.message : 'Failed to load celebrations');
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
    if (!editing || !editing.title.trim()) return;
    setSaving(true);
    try {
      const slug = slugify(editing.slug || editing.title);
      const payload = {
        ...editing,
        slug,
        price: Number(editing.price),
        featuredImage: editing.featuredImage || editing.images[0] || '',
      };
      if (editing.id) {
        await cmsUpdate('celebrations', editing.id, payload);
      } else {
        await cmsCreate('celebrations', payload, slug);
      }
      toast.success('Celebration package saved');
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
            Celebration Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage birthday, anniversary, wedding, and gathering packages.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: '',
              slug: '',
              category: 'Birthday Celebrations',
              description: '',
              price: 15000,
              discountedPrice: null,
              pricingType: 'per event',
              inclusions: ['Event Decor', 'Custom Menu'],
              facilities: ['Banquet Hall'],
              capacity: 'Up to 50 Guests',
              images: [],
              videos: [],
              featuredImage: '',
              available: true,
              featured: false,
              status: 'published',
              displayOrder: items.length + 1,
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1A1A1A] text-white text-sm font-medium rounded-xl hover:bg-[#6A7B62]"
        >
          <Plus className="w-4 h-4" /> Add Package
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border p-12 text-center text-slate-500">
          Loading packages...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
            >
              {item.featuredImage && (
                <img
                  src={item.featuredImage}
                  alt={item.title}
                  className="w-full h-44 object-cover"
                />
              )}
              <div className="p-5 space-y-2">
                <div className="flex justify-between">
                  <h3 className="font-serif text-lg text-slate-900">
                    {item.title}
                  </h3>
                  <span className="font-semibold text-emerald-700">
                    ₹{Number(item.price).toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {item.category} · {item.capacity} · {item.status}
                </p>
                <p className="text-sm text-slate-600 line-clamp-2">
                  {item.description}
                </p>
                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditing(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs bg-slate-900 text-white rounded-lg"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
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
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-lg">
                {editing.id ? 'Edit Celebration Package' : 'New Celebration Package'}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Package Name *"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="px-3 py-2 border rounded-xl text-sm"
                />
                <input
                  placeholder="Category"
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value })
                  }
                  className="px-3 py-2 border rounded-xl text-sm"
                />
                <input
                  type="number"
                  required
                  placeholder="Price (₹) *"
                  value={editing.price}
                  onChange={(e) =>
                    setEditing({ ...editing, price: Number(e.target.value) })
                  }
                  className="px-3 py-2 border rounded-xl text-sm"
                />
                <input
                  placeholder="Capacity (e.g. Up to 50 Guests)"
                  value={editing.capacity}
                  onChange={(e) =>
                    setEditing({ ...editing, capacity: e.target.value })
                  }
                  className="px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <textarea
                rows={3}
                required
                placeholder="Description *"
                value={editing.description}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
                className="w-full px-3 py-2 border rounded-xl text-sm"
              />
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Inclusions (comma separated)
                </label>
                <input
                  value={editing.inclusions.join(', ')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      inclusions: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <MediaUploader
                label="Celebration Photos"
                folder="celebrations"
                urls={editing.images}
                featuredUrl={editing.featuredImage}
                onChange={(urls, feat) =>
                  setEditing({
                    ...editing,
                    images: urls,
                    featuredImage: feat ?? editing.featuredImage,
                  })
                }
                onSelectFeatured={(url) =>
                  setEditing({ ...editing, featuredImage: url })
                }
              />
              <div className="flex items-center justify-between pt-2">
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
                    {saving ? 'Saving...' : 'Save Package'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Celebration Package"
        description={`Delete "${deleteTarget?.title}"?`}
        loading={saving}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setSaving(true);
          try {
            await cmsDelete('celebrations', deleteTarget.id);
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
