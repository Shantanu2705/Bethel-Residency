'use client';

import { useEffect, useState } from 'react';
import type { CmsNavigationItem } from '@/lib/cms/types';
import {
  cmsCreate,
  cmsDelete,
  cmsGetCollection,
  cmsUpdate,
} from '@/lib/admin/client';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { Plus, Trash2, ArrowUp, ArrowDown, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminNavigationPage() {
  const [items, setItems] = useState<CmsNavigationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CmsNavigationItem | null>(null);
  const [newLabel, setNewLabel] = useState('');
  const [newHref, setNewHref] = useState('/');
  const [newExternal, setNewExternal] = useState(false);

  const load = async () => {
    try {
      setItems(await cmsGetCollection<CmsNavigationItem[]>('navigation'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load navigation');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    cmsGetCollection<CmsNavigationItem[]>('navigation')
      .then((data) => {
        if (active) setItems(data);
      })
      .catch((err) => {
        if (active) toast.error(err instanceof Error ? err.message : 'Failed to load navigation');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim() || !newHref.trim()) return;
    setSaving(true);
    try {
      await cmsCreate('navigation', {
        label: newLabel.trim(),
        href: newHref.trim(),
        isExternal: newExternal,
        enabled: true,
        displayOrder: items.length + 1,
      });
      setNewLabel('');
      setNewHref('/');
      setNewExternal(false);
      toast.success('Navigation link added');
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Invalid navigation URL');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveItem = async (item: CmsNavigationItem) => {
    setSaving(true);
    try {
      await cmsUpdate('navigation', item.id, {
        label: item.label,
        href: item.href,
        isExternal: item.isExternal,
        enabled: item.enabled,
        displayOrder: item.displayOrder,
      });
      toast.success(`Updated "${item.label}"`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Invalid URL or save failed');
    } finally {
      setSaving(false);
    }
  };

  const moveOrder = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const a = items[idx];
    const b = items[target];
    await Promise.all([
      cmsUpdate('navigation', a.id, { displayOrder: target + 1 }),
      cmsUpdate('navigation', b.id, { displayOrder: idx + 1 }),
    ]);
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-semibold text-slate-900">
          Navigation Management
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage header links, order, visibility, and external links. Internal routes
          are validated to prevent broken links.
        </p>
      </div>

      {/* Add Link */}
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap gap-3 items-end"
      >
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Label *
          </label>
          <input
            required
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="e.g. Experiences"
            className="w-full px-3 py-2 border rounded-xl text-sm"
          />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium text-slate-600 mb-1">
            URL / Route *
          </label>
          <input
            required
            value={newHref}
            onChange={(e) => setNewHref(e.target.value)}
            placeholder="/stay or https://..."
            className="w-full px-3 py-2 border rounded-xl text-sm font-mono"
          />
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-700 pb-2.5">
          <input
            type="checkbox"
            checked={newExternal}
            onChange={(e) => setNewExternal(e.target.checked)}
          />
          External
        </label>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1A1A1A] text-white text-sm rounded-xl hover:bg-[#6A7B62]"
        >
          <Plus className="w-4 h-4" /> Add Link
        </button>
      </form>

      {/* Existing Links */}
      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {loading ? (
          <div className="p-10 text-center text-slate-500">Loading navigation...</div>
        ) : (
          items.map((item, idx) => (
            <div
              key={item.id}
              className="p-4 flex flex-wrap items-center gap-3"
            >
              <div className="flex flex-col gap-0.5">
                <button
                  type="button"
                  onClick={() => moveOrder(idx, -1)}
                  disabled={idx === 0}
                  className="p-0.5 text-slate-400 hover:text-slate-800 disabled:opacity-25"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveOrder(idx, 1)}
                  disabled={idx === items.length - 1}
                  className="p-0.5 text-slate-400 hover:text-slate-800 disabled:opacity-25"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                value={item.label}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((x) =>
                      x.id === item.id ? { ...x, label: e.target.value } : x
                    )
                  )
                }
                className="px-3 py-1.5 border rounded-lg text-sm font-medium w-40"
              />
              <input
                value={item.href}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((x) =>
                      x.id === item.id ? { ...x, href: e.target.value } : x
                    )
                  )
                }
                className="px-3 py-1.5 border rounded-lg text-sm font-mono flex-1 min-w-[160px]"
              />
              <label className="flex items-center gap-1.5 text-xs">
                <input
                  type="checkbox"
                  checked={item.enabled}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x) =>
                        x.id === item.id ? { ...x, enabled: e.target.checked } : x
                      )
                    )
                  }
                />
                Visible
              </label>
              <button
                type="button"
                onClick={() => handleSaveItem(item)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs bg-slate-900 text-white rounded-lg"
              >
                <Save className="w-3.5 h-3.5" /> Save
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(item)}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Navigation Link"
        description={`Remove "${deleteTarget?.label}" from website navigation?`}
        loading={saving}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setSaving(true);
          try {
            await cmsDelete('navigation', deleteTarget.id);
            toast.success('Removed');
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
