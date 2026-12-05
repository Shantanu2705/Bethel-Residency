'use client';

import { useEffect, useState } from 'react';
import type { CmsVideoItem } from '@/lib/cms/types';
import {
  cmsCreate,
  cmsDelete,
  cmsGetCollection,
  cmsUpdate,
} from '@/lib/admin/client';
import { MediaUploader } from '@/components/admin/MediaUploader';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminVideosPage() {
  const [videos, setVideos] = useState<CmsVideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<(Omit<CmsVideoItem, 'id'> & { id?: string }) | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsVideoItem | null>(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setVideos(await cmsGetCollection<CmsVideoItem[]>('videos'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load videos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    cmsGetCollection<CmsVideoItem[]>('videos')
      .then((data) => {
        if (active) setVideos(data);
      })
      .catch((err) => {
        if (active) toast.error(err instanceof Error ? err.message : 'Failed to load videos');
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
    if (!editing || !editing.title.trim() || !editing.videoUrl.trim()) {
      toast.error('Video title and video file/URL are required.');
      return;
    }
    setSaving(true);
    try {
      if (editing.id) {
        await cmsUpdate('videos', editing.id, editing as Record<string, unknown>);
      } else {
        await cmsCreate('videos', editing as Record<string, unknown>);
      }
      toast.success('Video saved');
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
            Video Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Upload promotional, hero, room, and event videos with poster thumbnails.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: '',
              description: '',
              videoUrl: '',
              posterUrl: '',
              category: 'general',
              autoplay: false,
              loop: true,
              muted: true,
              featured: false,
              status: 'published',
              displayOrder: videos.length + 1,
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1A1A1A] text-white text-sm font-medium rounded-xl hover:bg-[#6A7B62]"
        >
          <Plus className="w-4 h-4" /> Add Video
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border p-12 text-center text-slate-500">
          Loading videos...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {videos.map((v) => (
            <div
              key={v.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
            >
              <video
                src={v.videoUrl}
                poster={v.posterUrl || undefined}
                controls
                muted
                playsInline
                className="w-full h-52 object-cover bg-black"
              />
              <div className="p-5 space-y-2">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="font-semibold text-slate-900">{v.title}</h3>
                    <p className="text-xs text-slate-500 uppercase">
                      {v.category} · {v.status}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setEditing(v)}
                      className="p-1.5 text-slate-700 hover:bg-slate-100 rounded-lg"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(v)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-600">{v.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-lg">
                {editing.id ? 'Edit Video' : 'Add Video'}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <input
                required
                placeholder="Video Title *"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full px-3 py-2 border rounded-xl text-sm"
              />
              <textarea
                rows={2}
                placeholder="Description"
                value={editing.description}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
                className="w-full px-3 py-2 border rounded-xl text-sm"
              />
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    category: e.target.value as CmsVideoItem['category'],
                  })
                }
                className="w-full px-3 py-2 border rounded-xl text-sm bg-white"
              >
                <option value="hero">Hero</option>
                <option value="rooms">Rooms</option>
                <option value="dining">Dining</option>
                <option value="celebration">Celebration</option>
                <option value="travel">Travel</option>
                <option value="wellness">Wellness</option>
                <option value="general">General</option>
              </select>

              <MediaUploader
                label="Video File *"
                folder="videos"
                mediaType="video"
                multiple={false}
                urls={editing.videoUrl ? [editing.videoUrl] : []}
                onChange={(urls) =>
                  setEditing({ ...editing, videoUrl: urls[0] || '' })
                }
              />

              <MediaUploader
                label="Poster Thumbnail Image"
                folder="videos"
                mediaType="image"
                multiple={false}
                urls={editing.posterUrl ? [editing.posterUrl] : []}
                onChange={(urls) =>
                  setEditing({ ...editing, posterUrl: urls[0] || '' })
                }
              />

              <div className="flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.muted}
                    onChange={(e) =>
                      setEditing({ ...editing, muted: e.target.checked })
                    }
                  />
                  Muted
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.loop}
                    onChange={(e) =>
                      setEditing({ ...editing, loop: e.target.checked })
                    }
                  />
                  Loop
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.autoplay}
                    onChange={(e) =>
                      setEditing({ ...editing, autoplay: e.target.checked })
                    }
                  />
                  Autoplay
                </label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      status: e.target.value as 'published' | 'draft',
                    })
                  }
                  className="px-2 py-1 border rounded-lg bg-white text-xs"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div className="flex justify-end gap-2">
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
                  {saving ? 'Saving...' : 'Save Video'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Video"
        description={`Delete "${deleteTarget?.title}"?`}
        loading={saving}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setSaving(true);
          try {
            await cmsDelete('videos', deleteTarget.id);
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
