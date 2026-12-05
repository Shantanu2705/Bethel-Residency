'use client';

import { useEffect, useState } from 'react';
import type { CmsTravelPackage } from '@/lib/cms/types';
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

export default function AdminTravelPage() {
  const [packages, setPackages] = useState<CmsTravelPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<(Omit<CmsTravelPackage, 'id'> & { id?: string }) | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsTravelPackage | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setPackages(await cmsGetCollection<CmsTravelPackage[]>('travelPackages'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load travel packages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    cmsGetCollection<CmsTravelPackage[]>('travelPackages')
      .then((data) => {
        if (active) setPackages(data);
      })
      .catch((err) => {
        if (active) toast.error(err instanceof Error ? err.message : 'Failed to load travel packages');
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
      const slug = slugify(editing.slug || editing.destination || editing.title);
      const payload = {
        ...editing,
        slug,
        price: Number(editing.price),
        featuredImage: editing.featuredImage || editing.images[0] || '',
      };
      if (editing.id) {
        await cmsUpdate('travelPackages', editing.id, payload);
      } else {
        await cmsCreate('travelPackages', payload, slug);
      }
      toast.success('Travel package saved');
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
            Travel Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage sightseeing tours, transfers, distances, itineraries, and pricing.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: '',
              slug: '',
              destination: '',
              distance: '',
              description: '',
              duration: 'Full Day',
              price: 3500,
              discountedPrice: null,
              pricingType: 'per vehicle',
              inclusions: ['Private AC Cab', 'Pickup & Drop'],
              exclusions: ['Meals', 'Entry Tickets'],
              itinerary: ['Morning Departure', 'Sightseeing', 'Evening Return'],
              images: [],
              videos: [],
              featuredImage: '',
              available: true,
              featured: false,
              status: 'published',
              displayOrder: packages.length + 1,
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1A1A1A] text-white text-sm font-medium rounded-xl hover:bg-[#6A7B62]"
        >
          <Plus className="w-4 h-4" /> Add Travel Package
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border p-12 text-center text-slate-500">
          Loading travel packages...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
            >
              {pkg.featuredImage && (
                <img
                  src={pkg.featuredImage}
                  alt={pkg.title}
                  className="w-full h-44 object-cover"
                />
              )}
              <div className="p-5 space-y-2">
                <div className="flex justify-between">
                  <div>
                    <h3 className="font-serif text-lg text-slate-900">
                      {pkg.destination}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {pkg.distance} · {pkg.duration}
                    </p>
                  </div>
                  <span className="font-semibold text-emerald-700">
                    ₹{Number(pkg.price).toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="text-sm text-slate-600 line-clamp-2">
                  {pkg.description}
                </p>
                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditing(pkg)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs bg-slate-900 text-white rounded-lg"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(pkg)}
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
                {editing.id ? 'Edit Travel Package' : 'New Travel Package'}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Package Title *"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="px-3 py-2 border rounded-xl text-sm"
                />
                <input
                  required
                  placeholder="Destination *"
                  value={editing.destination}
                  onChange={(e) =>
                    setEditing({ ...editing, destination: e.target.value })
                  }
                  className="px-3 py-2 border rounded-xl text-sm"
                />
                <input
                  placeholder="Distance (e.g. 65 km · 2.5 hrs)"
                  value={editing.distance}
                  onChange={(e) =>
                    setEditing({ ...editing, distance: e.target.value })
                  }
                  className="px-3 py-2 border rounded-xl text-sm"
                />
                <input
                  placeholder="Duration (e.g. Full Day)"
                  value={editing.duration}
                  onChange={(e) =>
                    setEditing({ ...editing, duration: e.target.value })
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
                  placeholder="Pricing Type (per vehicle)"
                  value={editing.pricingType}
                  onChange={(e) =>
                    setEditing({ ...editing, pricingType: e.target.value })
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
                  Itinerary Stops (comma separated)
                </label>
                <input
                  value={editing.itinerary.join(', ')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      itinerary: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <MediaUploader
                label="Destination Photos"
                folder="travel"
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
        title="Delete Travel Package"
        description={`Delete "${deleteTarget?.title}"?`}
        loading={saving}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setSaving(true);
          try {
            await cmsDelete('travelPackages', deleteTarget.id);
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
