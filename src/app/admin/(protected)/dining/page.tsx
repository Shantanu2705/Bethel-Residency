'use client';

import { useEffect, useState } from 'react';
import type {
  CmsDiningCategory,
  CmsDiningExperience,
  CmsMenuItem,
} from '@/lib/cms/types';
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

export default function AdminDiningPage() {
  const [tab, setTab] = useState<'experiences' | 'menu' | 'categories'>('menu');
  const [experiences, setExperiences] = useState<CmsDiningExperience[]>([]);
  const [menuItems, setMenuItems] = useState<CmsMenuItem[]>([]);
  const [categories, setCategories] = useState<CmsDiningCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const [editExp, setEditExp] = useState<(Omit<CmsDiningExperience, 'id'> & { id?: string }) | null>(null);
  const [editMenu, setEditMenu] = useState<(Omit<CmsMenuItem, 'id'> & { id?: string }) | null>(null);
  const [editCat, setEditCat] = useState<(Omit<CmsDiningCategory, 'id'> & { id?: string }) | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    collection: string;
    id: string;
    label: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    try {
      const [exp, menu, cats] = await Promise.all([
        cmsGetCollection<CmsDiningExperience[]>('dining'),
        cmsGetCollection<CmsMenuItem[]>('menuItems'),
        cmsGetCollection<CmsDiningCategory[]>('diningCategories'),
      ]);
      setExperiences(exp);
      setMenuItems(menu);
      setCategories(cats);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load dining');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      cmsGetCollection<CmsDiningExperience[]>('dining'),
      cmsGetCollection<CmsMenuItem[]>('menuItems'),
      cmsGetCollection<CmsDiningCategory[]>('diningCategories'),
    ])
      .then(([exp, menu, cats]) => {
        if (!active) return;
        setExperiences(exp);
        setMenuItems(menu);
        setCategories(cats);
      })
      .catch((err) => {
        if (active) toast.error(err instanceof Error ? err.message : 'Failed to load dining');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const saveExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editExp || !editExp.title.trim()) return;
    setSaving(true);
    try {
      const slug = slugify(editExp.slug || editExp.title);
      const payload = {
        ...editExp,
        slug,
        featuredImage: editExp.featuredImage || editExp.images[0] || '',
      };
      if (editExp.id) {
        await cmsUpdate('dining', editExp.id, payload);
      } else {
        await cmsCreate('dining', payload, slug);
      }
      toast.success('Dining experience saved');
      setEditExp(null);
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const saveMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editMenu || !editMenu.name.trim()) return;
    setSaving(true);
    try {
      const cat = categories.find((c) => c.id === editMenu.categoryId);
      const payload = {
        ...editMenu,
        categoryName: cat?.name || editMenu.categoryName || 'General',
        price: Number(editMenu.price),
        discountedPrice: editMenu.discountedPrice
          ? Number(editMenu.discountedPrice)
          : null,
      };
      if (editMenu.id) {
        await cmsUpdate('menuItems', editMenu.id, payload);
      } else {
        await cmsCreate('menuItems', payload, slugify(editMenu.name));
      }
      toast.success('Menu item saved');
      setEditMenu(null);
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editCat || !editCat.name.trim()) return;
    setSaving(true);
    try {
      const slug = slugify(editCat.slug || editCat.name);
      const payload = { ...editCat, slug };
      if (editCat.id) {
        await cmsUpdate('diningCategories', editCat.id, payload);
      } else {
        await cmsCreate('diningCategories', payload, slug);
      }
      toast.success('Category saved');
      setEditCat(null);
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await cmsDelete(deleteTarget.collection, deleteTarget.id);
      toast.success('Deleted successfully');
      setDeleteTarget(null);
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-slate-900">
            Dining Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage dining spaces, menu categories, dishes, and prices.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (tab === 'menu') {
              setEditMenu({
                name: '',
                categoryId: categories[0]?.id || 'breakfast',
                categoryName: categories[0]?.name || 'Breakfast',
                description: '',
                price: 350,
                discountedPrice: null,
                priceUnit: 'per plate',
                dietaryTag: 'veg',
                available: true,
                featured: false,
                status: 'published',
                displayOrder: menuItems.length + 1,
              });
            } else if (tab === 'experiences') {
              setEditExp({
                title: '',
                slug: '',
                category: 'Multi-Cuisine Dining',
                description: '',
                timings: '7:30 AM – 10:30 PM',
                price: null,
                priceUnit: 'per person',
                images: [],
                videos: [],
                featuredImage: '',
                featured: false,
                available: true,
                status: 'published',
                displayOrder: experiences.length + 1,
              });
            } else {
              setEditCat({
                name: '',
                slug: '',
                description: '',
                displayOrder: categories.length + 1,
                status: 'published',
              });
            }
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1A1A1A] text-white text-sm font-medium rounded-xl hover:bg-[#6A7B62]"
        >
          <Plus className="w-4 h-4" />
          Add{' '}
          {tab === 'menu'
            ? 'Menu Item'
            : tab === 'experiences'
              ? 'Dining Experience'
              : 'Category'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-1">
        {(
          [
            ['menu', `Menu Items (${menuItems.length})`],
            ['experiences', `Dining Spaces (${experiences.length})`],
            ['categories', `Categories (${categories.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 text-sm font-medium rounded-t-xl transition-colors ${
              tab === key
                ? 'bg-white border border-b-white border-slate-200 text-slate-900 -mb-px'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          Loading dining catalog...
        </div>
      ) : tab === 'menu' ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <th className="py-3 px-5">Dish</th>
                <th className="py-3 px-5">Category</th>
                <th className="py-3 px-5">Price</th>
                <th className="py-3 px-5">Availability</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {menuItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-5">
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500 line-clamp-1">
                      {item.description}
                    </p>
                  </td>
                  <td className="py-3.5 px-5 text-slate-700">
                    {item.categoryName}
                  </td>
                  <td className="py-3.5 px-5 font-medium">
                    ₹{Number(item.discountedPrice || item.price).toLocaleString('en-IN')}{' '}
                    <span className="text-xs text-slate-400">/{item.priceUnit}</span>
                  </td>
                  <td className="py-3.5 px-5">
                    <button
                      type="button"
                      onClick={async () => {
                        await cmsUpdate('menuItems', item.id, {
                          available: !item.available,
                        });
                        await loadAll();
                        toast.success('Availability updated');
                      }}
                      className={`px-2.5 py-1 text-xs font-medium rounded-full ${
                        item.available
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.available ? 'Available' : 'Unavailable'}
                    </button>
                  </td>
                  <td className="py-3.5 px-5 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => setEditMenu(item)}
                      className="p-1.5 text-slate-700 hover:bg-slate-100 rounded-lg"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          collection: 'menuItems',
                          id: item.id,
                          label: item.name,
                        })
                      }
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === 'experiences' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {experiences.map((exp) => (
            <div
              key={exp.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
            >
              {exp.featuredImage && (
                <img
                  src={exp.featuredImage}
                  alt={exp.title}
                  className="w-full h-44 object-cover"
                />
              )}
              <div className="p-5 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-serif text-lg text-slate-900">
                      {exp.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {exp.category} · {exp.timings}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 text-xs rounded-full bg-emerald-100 text-emerald-800 capitalize">
                    {exp.status}
                  </span>
                </div>
                <p className="text-sm text-slate-600">{exp.description}</p>
                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditExp(exp)}
                    className="px-3 py-1.5 text-xs bg-slate-900 text-white rounded-lg"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        collection: 'dining',
                        id: exp.id,
                        label: exp.title,
                      })
                    }
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="p-4 flex items-center justify-between gap-4"
            >
              <div>
                <p className="font-semibold text-slate-900">{cat.name}</p>
                <p className="text-xs text-slate-500">{cat.description}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditCat(cat)}
                  className="p-1.5 text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({
                      collection: 'diningCategories',
                      id: cat.id,
                      label: cat.name,
                    })
                  }
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Menu Modal */}
      {editMenu && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-lg">
                {editMenu.id ? 'Edit Menu Item' : 'Add Menu Item'}
              </h3>
              <button type="button" onClick={() => setEditMenu(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveMenu} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Dish Name *</label>
                <input
                  required
                  value={editMenu.name}
                  onChange={(e) => setEditMenu({ ...editMenu, name: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Category *</label>
                  <select
                    value={editMenu.categoryId}
                    onChange={(e) =>
                      setEditMenu({ ...editMenu, categoryId: e.target.value })
                    }
                    className="w-full px-3 py-2 border rounded-xl text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={editMenu.price}
                    onChange={(e) =>
                      setEditMenu({ ...editMenu, price: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border rounded-xl text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description *</label>
                <textarea
                  rows={2}
                  required
                  value={editMenu.description}
                  onChange={(e) =>
                    setEditMenu({ ...editMenu, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={editMenu.status}
                  onChange={(e) =>
                    setEditMenu({
                      ...editMenu,
                      status: e.target.value as 'published' | 'draft',
                    })
                  }
                  className="px-3 py-2 border rounded-xl text-sm bg-white"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={editMenu.available}
                    onChange={(e) =>
                      setEditMenu({ ...editMenu, available: e.target.checked })
                    }
                  />
                  Available
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditMenu(null)}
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
            </form>
          </div>
        </div>
      )}

      {/* Experience Modal */}
      {editExp && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-lg">
                {editExp.id ? 'Edit Dining Space' : 'Add Dining Space'}
              </h3>
              <button type="button" onClick={() => setEditExp(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={saveExperience} className="space-y-4">
              <input
                required
                placeholder="Title *"
                value={editExp.title}
                onChange={(e) => setEditExp({ ...editExp, title: e.target.value })}
                className="w-full px-3 py-2 border rounded-xl text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Category"
                  value={editExp.category}
                  onChange={(e) =>
                    setEditExp({ ...editExp, category: e.target.value })
                  }
                  className="px-3 py-2 border rounded-xl text-sm"
                />
                <input
                  placeholder="Timings"
                  value={editExp.timings}
                  onChange={(e) =>
                    setEditExp({ ...editExp, timings: e.target.value })
                  }
                  className="px-3 py-2 border rounded-xl text-sm"
                />
              </div>
              <textarea
                rows={3}
                required
                placeholder="Description *"
                value={editExp.description}
                onChange={(e) =>
                  setEditExp({ ...editExp, description: e.target.value })
                }
                className="w-full px-3 py-2 border rounded-xl text-sm"
              />
              <MediaUploader
                label="Dining Photographs"
                folder="dining"
                urls={editExp.images}
                featuredUrl={editExp.featuredImage}
                onChange={(urls, feat) =>
                  setEditExp({
                    ...editExp,
                    images: urls,
                    featuredImage: feat ?? editExp.featuredImage,
                  })
                }
                onSelectFeatured={(url) =>
                  setEditExp({ ...editExp, featuredImage: url })
                }
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditExp(null)}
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
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {editCat && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-semibold text-lg">
              {editCat.id ? 'Edit Category' : 'Add Category'}
            </h3>
            <form onSubmit={saveCategory} className="space-y-4">
              <input
                required
                placeholder="Category Name *"
                value={editCat.name}
                onChange={(e) => setEditCat({ ...editCat, name: e.target.value })}
                className="w-full px-3 py-2 border rounded-xl text-sm"
              />
              <textarea
                rows={2}
                placeholder="Description"
                value={editCat.description}
                onChange={(e) =>
                  setEditCat({ ...editCat, description: e.target.value })
                }
                className="w-full px-3 py-2 border rounded-xl text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditCat(null)}
                  className="px-4 py-2 text-sm bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-sm bg-slate-900 text-white rounded-xl"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Confirm Deletion"
        description={`Delete "${deleteTarget?.label}"? This action cannot be undone.`}
        loading={saving}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
