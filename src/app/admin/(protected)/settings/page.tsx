'use client';

import { useEffect, useState } from 'react';
import type { CmsSiteSettings } from '@/lib/cms/types';
import { cmsGetCollection, cmsUpdate } from '@/lib/admin/client';
import { MediaUploader } from '@/components/admin/MediaUploader';
import { Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<CmsSiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    cmsGetCollection<CmsSiteSettings>('settings')
      .then(setSettings)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      await cmsUpdate('settings', 'site', {
        ...settings,
        taxRatePercent: Number(settings.taxRatePercent),
      });
      toast.success('Site settings saved');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return (
      <div className="bg-white rounded-2xl border p-12 text-center text-slate-500">
        Loading site settings...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-slate-900">
            Website Settings
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Brand identity, contact info, GST/business registration, currency, and
            announcement banner.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1A1A1A] text-white text-sm font-medium rounded-xl hover:bg-[#6A7B62] disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-semibold text-slate-900 border-b pb-2">
          Brand &amp; Contact
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            required
            placeholder="Website Name *"
            value={settings.siteName}
            onChange={(e) =>
              setSettings({ ...settings, siteName: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="Tagline"
            value={settings.tagline}
            onChange={(e) =>
              setSettings({ ...settings, tagline: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            required
            placeholder="Contact Email *"
            value={settings.contactEmail}
            onChange={(e) =>
              setSettings({ ...settings, contactEmail: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            required
            placeholder="Contact Phone *"
            value={settings.contactPhone}
            onChange={(e) =>
              setSettings({ ...settings, contactPhone: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            placeholder="Address Line 1"
            value={settings.addressLine1}
            onChange={(e) =>
              setSettings({ ...settings, addressLine1: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="Address Line 2"
            value={settings.addressLine2}
            onChange={(e) =>
              setSettings({ ...settings, addressLine2: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="Address Line 3"
            value={settings.addressLine3}
            onChange={(e) =>
              setSettings({ ...settings, addressLine3: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
        </div>
        <MediaUploader
          label="Website Logo"
          folder="website"
          multiple={false}
          urls={settings.logoUrl ? [settings.logoUrl] : []}
          onChange={(urls) =>
            setSettings({ ...settings, logoUrl: urls[0] || '/logo.jpeg' })
          }
        />
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-semibold text-slate-900 border-b pb-2">
          Business, Tax &amp; Footer
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Currency</label>
            <input
              value={settings.currency}
              onChange={(e) =>
                setSettings({ ...settings, currency: e.target.value })
              }
              className="w-full px-3 py-2 border rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Symbol</label>
            <input
              value={settings.currencySymbol}
              onChange={(e) =>
                setSettings({ ...settings, currencySymbol: e.target.value })
              }
              className="w-full px-3 py-2 border rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">GST (%)</label>
            <input
              type="number"
              min="0"
              max="40"
              value={settings.taxRatePercent}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  taxRatePercent: Number(e.target.value),
                })
              }
              className="w-full px-3 py-2 border rounded-xl text-sm"
            />
          </div>
          <input
            placeholder="Trade Reg. No"
            value={settings.tradeRegNo}
            onChange={(e) =>
              setSettings({ ...settings, tradeRegNo: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="MSME No"
            value={settings.msmeNo}
            onChange={(e) =>
              setSettings({ ...settings, msmeNo: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="GSTIN"
            value={settings.gstNo}
            onChange={(e) => setSettings({ ...settings, gstNo: e.target.value })}
            className="px-3 py-2 border rounded-xl text-sm"
          />
        </div>
        <input
          placeholder="Copyright Text"
          value={settings.copyrightText}
          onChange={(e) =>
            setSettings({ ...settings, copyrightText: e.target.value })
          }
          className="w-full px-3 py-2 border rounded-xl text-sm"
        />
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-semibold text-slate-900 border-b pb-2">
          Announcement Banner &amp; Social
        </h2>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={settings.announcementEnabled}
            onChange={(e) =>
              setSettings({
                ...settings,
                announcementEnabled: e.target.checked,
              })
            }
          />
          Show top announcement banner on public website
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            placeholder="Announcement Text"
            value={settings.announcementText}
            onChange={(e) =>
              setSettings({ ...settings, announcementText: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="Announcement Link (e.g. /booking)"
            value={settings.announcementLink ?? ''}
            onChange={(e) =>
              setSettings({ ...settings, announcementLink: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="WhatsApp URL"
            value={settings.socialLinks?.whatsapp ?? ''}
            onChange={(e) =>
              setSettings({
                ...settings,
                socialLinks: {
                  ...settings.socialLinks,
                  whatsapp: e.target.value,
                },
              })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="Instagram URL"
            value={settings.socialLinks?.instagram ?? ''}
            onChange={(e) =>
              setSettings({
                ...settings,
                socialLinks: {
                  ...settings.socialLinks,
                  instagram: e.target.value,
                },
              })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
        </div>
      </section>
    </form>
  );
}
