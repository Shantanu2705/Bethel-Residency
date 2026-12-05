'use client';

import { useEffect, useState } from 'react';
import type { CmsWebsiteContent } from '@/lib/cms/types';
import { cmsGetCollection, cmsUpdate } from '@/lib/admin/client';
import { MediaUploader } from '@/components/admin/MediaUploader';
import { Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminWebsiteContentPage() {
  const [content, setContent] = useState<CmsWebsiteContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    cmsGetCollection<CmsWebsiteContent>('websiteContent')
      .then(setContent)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content) return;
    setSaving(true);
    try {
      await cmsUpdate('websiteContent', 'main', content as unknown as Record<string, unknown>);
      toast.success('Website content saved & live site updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !content) {
    return (
      <div className="bg-white rounded-2xl border p-12 text-center text-slate-500">
        Loading website content...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-slate-900">
            Website Content CMS
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Edit homepage hero, welcome story, About, Wellness, and section banners.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1A1A1A] text-white text-sm font-medium rounded-xl hover:bg-[#6A7B62] disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Publishing...' : 'Save & Publish'}
        </button>
      </div>

      {/* Hero Section */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-semibold text-lg text-slate-900 border-b pb-2">
          Homepage Hero
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Top Tagline
            </label>
            <input
              value={content.heroTagline}
              onChange={(e) =>
                setContent({ ...content, heroTagline: e.target.value })
              }
              className="w-full px-3 py-2 border rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Rotating Headlines (one per line)
            </label>
            <textarea
              rows={3}
              value={content.heroHeadlines.join('\n')}
              onChange={(e) =>
                setContent({
                  ...content,
                  heroHeadlines: e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="w-full px-3 py-2 border rounded-xl text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Hero Description
          </label>
          <textarea
            rows={2}
            value={content.heroDescription}
            onChange={(e) =>
              setContent({ ...content, heroDescription: e.target.value })
            }
            className="w-full px-3 py-2 border rounded-xl text-sm"
          />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <input
            placeholder="Primary CTA Text"
            value={content.heroPrimaryCtaText}
            onChange={(e) =>
              setContent({ ...content, heroPrimaryCtaText: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="Primary CTA URL"
            value={content.heroPrimaryCtaHref}
            onChange={(e) =>
              setContent({ ...content, heroPrimaryCtaHref: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="Secondary CTA Text"
            value={content.heroSecondaryCtaText}
            onChange={(e) =>
              setContent({ ...content, heroSecondaryCtaText: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="Secondary CTA URL"
            value={content.heroSecondaryCtaHref}
            onChange={(e) =>
              setContent({ ...content, heroSecondaryCtaHref: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MediaUploader
            label="Hero Background Video"
            folder="website"
            mediaType="video"
            multiple={false}
            urls={content.heroVideo ? [content.heroVideo] : []}
            onChange={(urls) =>
              setContent({ ...content, heroVideo: urls[0] || '' })
            }
          />
          <MediaUploader
            label="Hero Fallback Image"
            folder="website"
            mediaType="image"
            multiple={false}
            urls={content.heroImage ? [content.heroImage] : []}
            onChange={(urls) =>
              setContent({ ...content, heroImage: urls[0] || '' })
            }
          />
        </div>
      </section>

      {/* Welcome & About Section */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-semibold text-lg text-slate-900 border-b pb-2">
          Welcome &amp; About Us
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            placeholder="Welcome Heading"
            value={content.welcomeHeading}
            onChange={(e) =>
              setContent({ ...content, welcomeHeading: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="Welcome Highlight"
            value={content.welcomeHighlight}
            onChange={(e) =>
              setContent({ ...content, welcomeHighlight: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
        </div>
        <textarea
          rows={2}
          placeholder="Welcome Paragraph 1"
          value={content.welcomeParagraph1}
          onChange={(e) =>
            setContent({ ...content, welcomeParagraph1: e.target.value })
          }
          className="w-full px-3 py-2 border rounded-xl text-sm"
        />
        <textarea
          rows={2}
          placeholder="Welcome Paragraph 2"
          value={content.welcomeParagraph2}
          onChange={(e) =>
            setContent({ ...content, welcomeParagraph2: e.target.value })
          }
          className="w-full px-3 py-2 border rounded-xl text-sm"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <textarea
            rows={2}
            placeholder="Mission Statement"
            value={content.aboutMission}
            onChange={(e) =>
              setContent({ ...content, aboutMission: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <textarea
            rows={2}
            placeholder="Vision Statement"
            value={content.aboutVision}
            onChange={(e) =>
              setContent({ ...content, aboutVision: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <MediaUploader
            label="Welcome Section Photo"
            folder="website"
            multiple={false}
            urls={content.welcomeImage ? [content.welcomeImage] : []}
            onChange={(urls) =>
              setContent({ ...content, welcomeImage: urls[0] || '' })
            }
          />
          <MediaUploader
            label="About Page Photo"
            folder="website"
            multiple={false}
            urls={content.aboutImage ? [content.aboutImage] : []}
            onChange={(urls) =>
              setContent({ ...content, aboutImage: urls[0] || '' })
            }
          />
        </div>
      </section>

      {/* Section Headings */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-semibold text-lg text-slate-900 border-b pb-2">
          Section Headings &amp; Wellness
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            placeholder="Dining Page Heading"
            value={content.diningHeroTitle}
            onChange={(e) =>
              setContent({ ...content, diningHeroTitle: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="Dining Page Subtitle"
            value={content.diningHeroSubtitle}
            onChange={(e) =>
              setContent({ ...content, diningHeroSubtitle: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="Celebrate Page Heading"
            value={content.celebrateHeroTitle}
            onChange={(e) =>
              setContent({ ...content, celebrateHeroTitle: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="Travel Guide Heading"
            value={content.travelHeroTitle}
            onChange={(e) =>
              setContent({ ...content, travelHeroTitle: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="Wellness Heading"
            value={content.wellnessTitle}
            onChange={(e) =>
              setContent({ ...content, wellnessTitle: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
          <input
            placeholder="Wellness Subtitle"
            value={content.wellnessSubtitle}
            onChange={(e) =>
              setContent({ ...content, wellnessSubtitle: e.target.value })
            }
            className="px-3 py-2 border rounded-xl text-sm"
          />
        </div>
      </section>
    </form>
  );
}
