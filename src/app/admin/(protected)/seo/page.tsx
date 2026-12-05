'use client';

import { useEffect, useState } from 'react';
import type { CmsSeoEntry } from '@/lib/cms/types';
import { cmsGetCollection, cmsUpdate } from '@/lib/admin/client';
import { MediaUploader } from '@/components/admin/MediaUploader';
import { Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminSeoPage() {
  const [entries, setEntries] = useState<CmsSeoEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    cmsGetCollection<CmsSeoEntry[]>('seo')
      .then(setEntries)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  const updateEntry = (id: string, patch: Partial<CmsSeoEntry>) => {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  };

  const saveEntry = async (entry: CmsSeoEntry) => {
    setSavingId(entry.id);
    try {
      await cmsUpdate('seo', entry.id, entry as unknown as Record<string, unknown>);
      toast.success(`SEO updated for ${entry.pageLabel}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-semibold text-slate-900">
          SEO Management
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Configure page titles, meta descriptions, keywords, and Open Graph images.
        </p>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border p-12 text-center text-slate-500">
          Loading SEO metadata...
        </div>
      ) : (
        <div className="space-y-5">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
                <div>
                  <h2 className="font-semibold text-slate-900">{entry.pageLabel}</h2>
                  <p className="text-xs font-mono text-slate-500">{entry.path}</p>
                </div>
                <button
                  type="button"
                  onClick={() => saveEntry(entry)}
                  disabled={savingId === entry.id}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1A1A1A] text-white rounded-xl hover:bg-[#6A7B62]"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingId === entry.id ? 'Saving...' : 'Save SEO'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    SEO Title
                  </label>
                  <input
                    value={entry.seoTitle}
                    onChange={(e) =>
                      updateEntry(entry.id, { seoTitle: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Focus Keywords
                  </label>
                  <input
                    value={entry.focusKeywords}
                    onChange={(e) =>
                      updateEntry(entry.id, { focusKeywords: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Meta Description
                </label>
                <textarea
                  rows={2}
                  value={entry.metaDescription}
                  onChange={(e) =>
                    updateEntry(entry.id, { metaDescription: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>

              <MediaUploader
                label="Open Graph Share Image"
                folder="website"
                multiple={false}
                urls={entry.ogImage ? [entry.ogImage] : []}
                onChange={(urls) =>
                  updateEntry(entry.id, { ogImage: urls[0] || '' })
                }
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
