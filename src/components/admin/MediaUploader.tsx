'use client';

import { useRef, useState } from 'react';
import {
  Upload,
  X,
  Star,
  ArrowUp,
  ArrowDown,
  Link2,
  Loader2,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface MediaUploaderProps {
  label: string;
  folder: string;
  mediaType?: 'image' | 'video' | 'both';
  multiple?: boolean;
  urls: string[];
  featuredUrl?: string;
  onChange: (urls: string[], featuredUrl?: string) => void;
  onSelectFeatured?: (url: string) => void;
}

export function MediaUploader({
  label,
  folder,
  mediaType = 'image',
  multiple = true,
  urls,
  featuredUrl,
  onChange,
  onSelectFeatured,
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [manualUrl, setManualUrl] = useState('');

  const accept =
    mediaType === 'video'
      ? 'video/mp4,video/webm,video/quicktime'
      : mediaType === 'both'
        ? 'image/*,video/mp4,video/webm'
        : 'image/jpeg,image/png,image/webp,image/avif';

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);

    setUploading(true);
    setProgress(10);
    const uploadedUrls: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', folder);

        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          toast.error(data.error || `Failed uploading ${file.name}`);
          continue;
        }
        uploadedUrls.push(data.url);
        setProgress(Math.round(((i + 1) / files.length) * 100));
      }

      if (uploadedUrls.length > 0) {
        const next = multiple ? [...urls, ...uploadedUrls] : [uploadedUrls[0]];
        const nextFeatured = featuredUrl || next[0];
        onChange(next, nextFeatured);
        toast.success(`Uploaded ${uploadedUrls.length} file(s)`);
      }
    } catch {
      toast.error('Upload failed. Check your Firebase Storage configuration.');
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleAddUrl = () => {
    const trimmed = manualUrl.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('/')) {
      toast.error('Enter a valid https:// URL or relative /path.');
      return;
    }
    const next = multiple ? [...urls, trimmed] : [trimmed];
    onChange(next, featuredUrl || next[0]);
    setManualUrl('');
  };

  const removeAt = (idx: number) => {
    const removed = urls[idx];
    const next = urls.filter((_, i) => i !== idx);
    const nextFeatured =
      featuredUrl === removed ? next[0] || '' : featuredUrl;
    onChange(next, nextFeatured);
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= urls.length) return;
    const copy = [...urls];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    onChange(copy, featuredUrl);
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">{label}</label>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
          dragging
            ? 'border-emerald-600 bg-emerald-50/60'
            : 'border-gray-300 hover:border-gray-400 bg-gray-50/60'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
        {uploading ? (
          <div className="space-y-2">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-700" />
            <p className="text-sm text-gray-700">Uploading... {progress}%</p>
            <div className="w-48 mx-auto h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <Upload className="w-6 h-6 mx-auto text-gray-400" />
            <p className="text-sm font-medium text-gray-700">
              Drag &amp; drop or click to upload
            </p>
            <p className="text-xs text-gray-500">
              {mediaType === 'video'
                ? 'MP4 / WebM up to 80 MB'
                : 'JPG, PNG, WebP up to 10 MB'}
            </p>
          </div>
        )}
      </div>

      {/* Paste external / CDN URL option */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Link2 className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            placeholder="Or paste an image/video URL (https://...)"
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
        <button
          type="button"
          onClick={handleAddUrl}
          className="px-4 py-2 text-sm font-medium bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          Add URL
        </button>
      </div>

      {/* Previews */}
      {urls.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
          {urls.map((url, idx) => {
            const isFeatured = featuredUrl === url;
            const isVid = /\.(mp4|webm|mov)(\?|$)/i.test(url);
            return (
              <div
                key={`${url}-${idx}`}
                className={`relative rounded-xl overflow-hidden border bg-gray-100 group ${
                  isFeatured ? 'ring-2 ring-emerald-600 border-emerald-600' : 'border-gray-200'
                }`}
              >
                {isVid ? (
                  <video
                    src={url}
                    className="w-full h-28 object-cover"
                    muted
                    playsInline
                  />
                ) : (
                  <img
                    src={url}
                    alt={`Media ${idx + 1}`}
                    className="w-full h-28 object-cover"
                  />
                )}

                <div className="p-1.5 bg-white flex items-center justify-between gap-1 border-t border-gray-100">
                  <div className="flex items-center gap-1">
                    {multiple && (
                      <>
                        <button
                          type="button"
                          onClick={() => move(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 text-gray-500 hover:text-gray-900 disabled:opacity-30"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => move(idx, 1)}
                          disabled={idx === urls.length - 1}
                          className="p-1 text-gray-500 hover:text-gray-900 disabled:opacity-30"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    {onSelectFeatured && !isVid && (
                      <button
                        type="button"
                        onClick={() => onSelectFeatured(url)}
                        className={`p-1 rounded ${
                          isFeatured
                            ? 'text-amber-500'
                            : 'text-gray-400 hover:text-amber-500'
                        }`}
                        title={isFeatured ? 'Featured Image' : 'Set as Featured'}
                      >
                        <Star
                          className="w-3.5 h-3.5"
                          fill={isFeatured ? 'currentColor' : 'none'}
                        />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAt(idx)}
                    className="p-1 text-red-500 hover:bg-red-50 rounded"
                    title="Remove"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
