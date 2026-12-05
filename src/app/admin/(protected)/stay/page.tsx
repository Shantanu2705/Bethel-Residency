'use client';

import { useEffect, useState } from 'react';
import type { CmsRoom, PublishStatus } from '@/lib/cms/types';
import {
  cmsCreate,
  cmsDelete,
  cmsGetCollection,
  cmsUpdate,
} from '@/lib/admin/client';
import { MediaUploader } from '@/components/admin/MediaUploader';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { slugify } from '@/lib/security/sanitize';
import { Plus, Pencil, Trash2, Search, Star, X } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY_ROOM: Omit<CmsRoom, 'id'> = {
  title: '',
  slug: '',
  category: 'Deluxe',
  shortDescription: '',
  detailedDescription: '',
  price: 4500,
  discountedPrice: null,
  priceUnit: 'per night',
  maxOccupancy: 2,
  adults: 2,
  children: 0,
  bedType: 'King Bed',
  roomSize: '300 sq ft',
  numberOfBeds: 1,
  facilities: ['Air Conditioning', 'En-suite Bathroom'],
  amenities: ['Free Wi-Fi', 'Tea & Coffee Maker'],
  images: [],
  videos: [],
  featuredImage: '',
  availabilityStatus: 'available',
  featured: false,
  status: 'published',
  displayOrder: 1,
};

export default function AdminStayManagementPage() {
  const [rooms, setRooms] = useState<CmsRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PublishStatus>('all');
  const [editingRoom, setEditingRoom] = useState<(Omit<CmsRoom, 'id'> & { id?: string }) | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CmsRoom | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [amenityInput, setAmenityInput] = useState('');
  const [facilityInput, setFacilityInput] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);

  const loadRooms = async () => {
    try {
      const data = await cmsGetCollection<CmsRoom[]>('rooms');
      setRooms(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load rooms');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    cmsGetCollection<CmsRoom[]>('rooms')
      .then((data) => {
        if (active) setRooms(data);
      })
      .catch((err) => {
        if (active) toast.error(err instanceof Error ? err.message : 'Failed to load rooms');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openNew = () => {
    setSlugTouched(false);
    setEditingRoom({
      ...EMPTY_ROOM,
      displayOrder: rooms.length + 1,
    });
  };

  const openEdit = (room: CmsRoom) => {
    setSlugTouched(true);
    setEditingRoom({ ...room });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoom) return;

    if (!editingRoom.title.trim()) {
      toast.error('Room Name is required.');
      return;
    }
    if (!editingRoom.shortDescription.trim()) {
      toast.error('Short Description is required.');
      return;
    }
    if (!editingRoom.price || editingRoom.price <= 0) {
      toast.error('Please enter a valid Room Price.');
      return;
    }
    const featured = editingRoom.featuredImage || editingRoom.images[0] || '';
    if (!featured) {
      toast.error('Please upload or add at least one Featured Image.');
      return;
    }

    const payload: Record<string, unknown> = {
      ...editingRoom,
      slug: slugify(editingRoom.slug || editingRoom.title),
      featuredImage: featured,
      images:
        editingRoom.images.length > 0 ? editingRoom.images : [featured],
      price: Number(editingRoom.price),
      discountedPrice: editingRoom.discountedPrice
        ? Number(editingRoom.discountedPrice)
        : null,
      maxOccupancy: Number(editingRoom.maxOccupancy),
      adults: Number(editingRoom.adults),
      children: Number(editingRoom.children),
      numberOfBeds: Number(editingRoom.numberOfBeds),
      displayOrder: Number(editingRoom.displayOrder),
    };

    setSaving(true);
    try {
      if (editingRoom.id) {
        await cmsUpdate('rooms', editingRoom.id, payload);
        toast.success('Room updated and live site refreshed');
      } else {
        await cmsCreate('rooms', payload, String(payload.slug));
        toast.success('New room created');
      }
      setEditingRoom(null);
      await loadRooms();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save room');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await cmsDelete('rooms', deleteTarget.id);
      toast.success('Room deleted');
      setDeleteTarget(null);
      await loadRooms();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setDeleting(false);
    }
  };

  const quickToggleStatus = async (room: CmsRoom) => {
    const nextStatus: PublishStatus =
      room.status === 'published' ? 'draft' : 'published';
    try {
      await cmsUpdate('rooms', room.id, { status: nextStatus });
      setRooms((prev) =>
        prev.map((r) => (r.id === room.id ? { ...r, status: nextStatus } : r))
      );
      toast.success(`Room marked as ${nextStatus}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Status update failed');
    }
  };

  const filtered = rooms.filter((r) => {
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    const q = search.toLowerCase();
    const matchesQuery =
      !q ||
      r.title.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      r.slug.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-slate-900">
            Stay Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Add, edit, price, reorder, publish, or archive accommodations.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1A1A1A] text-white text-sm font-medium rounded-xl hover:bg-[#6A7B62] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add New Room
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search rooms by name, category, or slug..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | PublishStatus)}
          className="px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="unavailable">Unavailable</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Rooms Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          Loading rooms...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          No rooms match your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((room) => (
            <div
              key={room.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col"
            >
              <div className="relative h-48 bg-slate-100">
                <img
                  src={room.featuredImage || room.images?.[0]}
                  alt={room.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span
                    className={`px-2.5 py-1 text-xs font-semibold rounded-full capitalize ${
                      room.status === 'published'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800/85 text-white'
                    }`}
                  >
                    {room.status}
                  </span>
                  {room.featured && (
                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-400 text-black flex items-center gap-1">
                      <Star className="w-3 h-3" fill="currentColor" /> Featured
                    </span>
                  )}
                </div>
                <div className="absolute bottom-3 right-3 bg-black/80 text-white px-3 py-1 rounded-lg text-sm font-medium">
                  ₹{Number(room.discountedPrice || room.price).toLocaleString('en-IN')}{' '}
                  <span className="text-xs text-gray-300">/ {room.priceUnit}</span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-xl text-slate-900">{room.title}</h3>
                    <p className="text-xs text-slate-500">
                      /{room.slug} · {room.category} · Max {room.maxOccupancy} guests ·{' '}
                      {room.roomSize}
                    </p>
                  </div>
                  <span className="text-xs text-slate-400">#{room.displayOrder}</span>
                </div>
                <p className="text-sm text-slate-600 mt-3 line-clamp-2 flex-1">
                  {room.shortDescription}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 mt-5 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => quickToggleStatus(room)}
                    className="text-xs font-medium px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
                  >
                    {room.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(room)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-700"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(room)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                      title="Delete Room"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Room Add / Edit Modal */}
      {editingRoom && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                {editingRoom.id ? `Edit Room: ${editingRoom.title}` : 'Add New Room'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingRoom(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Room Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingRoom.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setEditingRoom((prev) =>
                        prev
                          ? {
                              ...prev,
                              title,
                              slug: slugTouched ? prev.slug : slugify(title),
                            }
                          : prev
                      );
                    }}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Room Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingRoom.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setEditingRoom({ ...editingRoom, slug: slugify(e.target.value) });
                    }}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Room Category *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingRoom.category}
                    onChange={(e) =>
                      setEditingRoom({ ...editingRoom, category: e.target.value })
                    }
                    placeholder="Deluxe, Suite, Standard AC..."
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Price (₹) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={editingRoom.price}
                      onChange={(e) =>
                        setEditingRoom({
                          ...editingRoom,
                          price: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Discount (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editingRoom.discountedPrice ?? ''}
                      onChange={(e) =>
                        setEditingRoom({
                          ...editingRoom,
                          discountedPrice: e.target.value
                            ? Number(e.target.value)
                            : null,
                        })
                      }
                      placeholder="Optional"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Unit
                    </label>
                    <input
                      type="text"
                      value={editingRoom.priceUnit}
                      onChange={(e) =>
                        setEditingRoom({
                          ...editingRoom,
                          priceUnit: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Max Occupancy *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={editingRoom.maxOccupancy}
                    onChange={(e) =>
                      setEditingRoom({
                        ...editingRoom,
                        maxOccupancy: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Adults
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={editingRoom.adults}
                    onChange={(e) =>
                      setEditingRoom({
                        ...editingRoom,
                        adults: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Children
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editingRoom.children}
                    onChange={(e) =>
                      setEditingRoom({
                        ...editingRoom,
                        children: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Beds
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={editingRoom.numberOfBeds}
                    onChange={(e) =>
                      setEditingRoom({
                        ...editingRoom,
                        numberOfBeds: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Bed Type
                  </label>
                  <input
                    type="text"
                    value={editingRoom.bedType}
                    onChange={(e) =>
                      setEditingRoom({ ...editingRoom, bedType: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Room Size
                  </label>
                  <input
                    type="text"
                    value={editingRoom.roomSize}
                    onChange={(e) =>
                      setEditingRoom({ ...editingRoom, roomSize: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Short Description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={editingRoom.shortDescription}
                  onChange={(e) =>
                    setEditingRoom({
                      ...editingRoom,
                      shortDescription: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Detailed Description
                </label>
                <textarea
                  rows={4}
                  value={editingRoom.detailedDescription}
                  onChange={(e) =>
                    setEditingRoom({
                      ...editingRoom,
                      detailedDescription: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              {/* Facilities & Amenities */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Room Facilities
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={facilityInput}
                      onChange={(e) => setFacilityInput(e.target.value)}
                      placeholder="Add facility..."
                      className="flex-1 px-3 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!facilityInput.trim()) return;
                        setEditingRoom({
                          ...editingRoom,
                          facilities: [
                            ...editingRoom.facilities,
                            facilityInput.trim(),
                          ],
                        });
                        setFacilityInput('');
                      }}
                      className="px-3 py-2 bg-slate-900 text-white rounded-xl text-xs font-medium"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {editingRoom.facilities.map((f, i) => (
                      <span
                        key={`${f}-${i}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 rounded-full text-xs"
                      >
                        {f}
                        <button
                          type="button"
                          onClick={() =>
                            setEditingRoom({
                              ...editingRoom,
                              facilities: editingRoom.facilities.filter(
                                (_, idx) => idx !== i
                              ),
                            })
                          }
                          className="text-slate-400 hover:text-red-600"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Amenities
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={amenityInput}
                      onChange={(e) => setAmenityInput(e.target.value)}
                      placeholder="Add amenity..."
                      className="flex-1 px-3 py-2 border border-slate-300 rounded-xl text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!amenityInput.trim()) return;
                        setEditingRoom({
                          ...editingRoom,
                          amenities: [
                            ...editingRoom.amenities,
                            amenityInput.trim(),
                          ],
                        });
                        setAmenityInput('');
                      }}
                      className="px-3 py-2 bg-slate-900 text-white rounded-xl text-xs font-medium"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {editingRoom.amenities.map((a, i) => (
                      <span
                        key={`${a}-${i}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-full text-xs"
                      >
                        {a}
                        <button
                          type="button"
                          onClick={() =>
                            setEditingRoom({
                              ...editingRoom,
                              amenities: editingRoom.amenities.filter(
                                (_, idx) => idx !== i
                              ),
                            })
                          }
                          className="text-emerald-600 hover:text-red-600"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <MediaUploader
                label="Room Images * (Star icon sets Featured Image)"
                folder="rooms"
                mediaType="image"
                multiple
                urls={editingRoom.images}
                featuredUrl={editingRoom.featuredImage}
                onChange={(urls, feat) =>
                  setEditingRoom({
                    ...editingRoom,
                    images: urls,
                    featuredImage: feat ?? editingRoom.featuredImage,
                  })
                }
                onSelectFeatured={(url) =>
                  setEditingRoom({ ...editingRoom, featuredImage: url })
                }
              />

              <MediaUploader
                label="Room Videos (Optional)"
                folder="videos"
                mediaType="video"
                multiple
                urls={editingRoom.videos}
                onChange={(urls) =>
                  setEditingRoom({ ...editingRoom, videos: urls })
                }
              />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Availability
                  </label>
                  <select
                    value={editingRoom.availabilityStatus}
                    onChange={(e) =>
                      setEditingRoom({
                        ...editingRoom,
                        availabilityStatus: e.target.value as CmsRoom['availabilityStatus'],
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                  >
                    <option value="available">Available</option>
                    <option value="limited">Limited</option>
                    <option value="sold_out">Sold Out</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Publish Status
                  </label>
                  <select
                    value={editingRoom.status}
                    onChange={(e) =>
                      setEditingRoom({
                        ...editingRoom,
                        status: e.target.value as PublishStatus,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="unavailable">Unavailable</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={editingRoom.displayOrder}
                    onChange={(e) =>
                      setEditingRoom({
                        ...editingRoom,
                        displayOrder: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <label className="flex items-center gap-2 pt-5 cursor-pointer text-sm font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={editingRoom.featured}
                    onChange={(e) =>
                      setEditingRoom({
                        ...editingRoom,
                        featured: e.target.checked,
                      })
                    }
                    className="accent-emerald-600 w-4 h-4"
                  />
                  Featured Room
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingRoom(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 text-sm font-medium text-white bg-[#1A1A1A] rounded-xl hover:bg-[#6A7B62] disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Room"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? Unreferenced media files will also be removed from Storage.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
