'use client';

import { useEffect, useState } from 'react';
import type { CmsGalleryItem } from '@/lib/cms/types';
import {
  cmsCreate,
  cmsDelete,
  cmsGetCollection,
  cmsUpdate,
} from '@/lib/admin/client';
import { MediaUploader } from '@/components/admin/MediaUploader';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { Trash2, Star, CheckSquare, Square, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminGalleryPage() {
  const [items, setItems] = useState<CmsGalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showAdd, setShowAdd] = useState(false);
  const [bulkConfirm, setBulkConfirm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [newUrls, setNewUrls] = useState<string[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [newCategory, setNewCategory] =
    useState<CmsGalleryItem['category']>('property');

  const load = async () => {
    try {
      setItems(await cmsGetCollection<CmsGalleryItem[]>('gallery'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load gallery');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    cmsGetCollection<CmsGalleryItem[]>('gallery')
      .then((data) => {
        if (active) setItems(data);
      })
      .catch((err) => {
        if (active) toast.error(err instanceof Error ? err.message : 'Failed to load gallery');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newUrls.length === 0) {
      toast.error('Upload or add at least one image/video first.');
      return;
    }
    setSaving(true);
    try {
      for (let i = 0; i < newUrls.length; i++) {
        const url = newUrls[i];
        const isVid = /\.(mp4|webm|mov)(\?|$)/i.test(url);
        await cmsCreate('gallery', {
          title: newTitle || `Gallery Item ${items.length + i + 1}`,
          caption: newCaption,
          description: newCaption,
          mediaType: isVid ? 'video' : 'image',
          url,
          category: newCategory,
          featured: false,
          status: 'published',
          displayOrder: items.length + i + 1,
        });
      }
      toast.success(`Added ${newUrls.length} gallery item(s)`);
      setNewUrls([]);
      setNewTitle('');
      setNewCaption('');
      setShowAdd(false);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save gallery');
    } finally {
      setSaving(false);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkDelete = async () => {
    setSaving(true);
    try {
      for (const id of selectedIds) {
        await cmsDelete('gallery', id);
      }
      toast.success(`Deleted ${selectedIds.size} item(s)`);
      setSelectedIds(new Set());
      setBulkConfirm(false);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Bulk delete failed');
    } finally {
      setSaving(false);
    }
  };

  const filtered = items.filter(
    (i) => categoryFilter === 'all' || i.category === categoryFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-slate-900">
            Gallery Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Bulk upload photographs &amp; videos, categorize, feature, or remove media.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {selectedIds.size > 0 && (
            <button
              type="button"
              onClick={() => setBulkConfirm(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-xl hover:bg-red-700"
            >
              <Trash2 className="w-4 h-4" />
              Delete Selected ({selectedIds.size})
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1A1A1A] text-white text-sm font-medium rounded-xl hover:bg-[#6A7B62]"
          >
            <Plus className="w-4 h-4" /> Upload Media
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {['all', 'property', 'rooms', 'dining', 'celebration', 'travel', 'wellness'].map(
          (cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium capitalize transition-colors ${
                categoryFilter === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          )
        )}
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border p-12 text-center text-slate-500">
          Loading gallery...
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const isSelected = selectedIds.has(item.id);
            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border overflow-hidden shadow-xs ${
                  isSelected ? 'ring-2 ring-emerald-600 border-emerald-600' : 'border-slate-200'
                }`}
              >
                <div className="relative h-48 bg-slate-100">
                  {item.mediaType === 'video' ? (
                    <video
                      src={item.url}
                      className="w-full h-full object-cover"
                      muted
                      playsInline
                    />
                  ) : (
                    <img
                      src={item.url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => toggleSelect(item.id)}
                    className="absolute top-3 left-3 p-1.5 rounded-lg bg-white/90 text-slate-800 shadow"
                  >
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 text-emerald-700" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await cmsUpdate('gallery', item.id, {
                        featured: !item.featured,
                      });
                      await load();
                    }}
                    className={`absolute top-3 right-3 p-1.5 rounded-lg bg-white/90 shadow ${
                      item.featured ? 'text-amber-500' : 'text-slate-400'
                    }`}
                  >
                    <Star
                      className="w-4 h-4"
                      fill={item.featured ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex justify-between items-center gap-2">
                    <p className="font-semibold text-sm text-slate-900 truncate">
                      {item.title}
                    </p>
                    <span className="text-[11px] uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-1">
                    {item.caption || 'No caption'}
                  </p>
                  <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={async () => {
                        const next =
                          item.status === 'published' ? 'draft' : 'published';
                        await cmsUpdate('gallery', item.id, { status: next });
                        await load();
                      }}
                      className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                        item.status === 'published'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.status}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await cmsDelete('gallery', item.id);
                        toast.success('Removed');
                        await load();
                      }}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-lg">Add Gallery Media</h3>
              <button type="button" onClick={() => setShowAdd(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateBatch} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Title / Label"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="px-3 py-2 border rounded-xl text-sm"
                />
                <select
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as CmsGalleryItem['category'])
                  }
                  className="px-3 py-2 border rounded-xl text-sm bg-white"
                >
                  <option value="property">Property</option>
                  <option value="rooms">Rooms</option>
                  <option value="dining">Dining</option>
                  <option value="celebration">Celebration</option>
                  <option value="travel">Travel</option>
                  <option value="wellness">Wellness</option>
                </select>
              </div>
              <input
                placeholder="Caption / Description"
                value={newCaption}
                onChange={(e) => setNewCaption(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl text-sm"
              />
              <MediaUploader
                label="Upload Images or Videos"
                folder="gallery"
                mediaType="both"
                multiple
                urls={newUrls}
                onChange={(urls) => setNewUrls(urls)}
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 text-sm bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-sm bg-slate-900 text-white rounded-xl"
                >
                  {saving ? 'Saving...' : 'Save to Gallery'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={bulkConfirm}
        title="Delete Selected Media"
        description={`Delete ${selectedIds.size} selected item(s)? Unreferenced files will also be removed from Firebase Storage.`}
        loading={saving}
        onConfirm={handleBulkDelete}
        onCancel={() => setBulkConfirm(false)}
      />
    </div>
  );
}
