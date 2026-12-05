'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export function SeedDefaultsButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSeed = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || 'Could not initialize defaults');
        return;
      }
      if (data.seededCollections?.length > 0) {
        toast.success(
          `Initialized ${data.seededCollections.length} CMS collection(s) in Firestore`
        );
      } else {
        toast.success('All CMS collections are already initialized in Firestore');
      }
      router.refresh();
    } catch {
      toast.error('Network error while initializing CMS');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSeed}
      disabled={loading}
      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 disabled:opacity-50"
    >
      <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
      {loading ? 'Syncing...' : 'Sync Defaults to Firestore'}
    </button>
  );
}
