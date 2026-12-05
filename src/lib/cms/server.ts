import { cache } from 'react';
import { revalidatePath, revalidateTag, unstable_cache } from 'next/cache';
import type { Metadata } from 'next';
import { adminDb } from '@/lib/firebase/admin';
import {
  DEFAULT_CELEBRATIONS,
  DEFAULT_DINING_CATEGORIES,
  DEFAULT_DINING_EXPERIENCES,
  DEFAULT_GALLERY,
  DEFAULT_MENU_ITEMS,
  DEFAULT_NAVIGATION,
  DEFAULT_ROOMS,
  DEFAULT_SEO_ENTRIES,
  DEFAULT_SETTINGS,
  DEFAULT_TESTIMONIALS,
  DEFAULT_TRAVEL_PACKAGES,
  DEFAULT_VIDEOS,
  DEFAULT_WEBSITE_CONTENT,
} from './defaults';
import type {
  CmsCelebration,
  CmsDiningCategory,
  CmsDiningExperience,
  CmsEnquiry,
  CmsGalleryItem,
  CmsMenuItem,
  CmsNavigationItem,
  CmsPricingRule,
  CmsRoom,
  CmsSeoEntry,
  CmsSiteSettings,
  CmsTestimonial,
  CmsTravelPackage,
  CmsVideoItem,
  CmsWebsiteContent,
} from './types';

function serializeDoc<T>(doc: FirebaseFirestore.DocumentSnapshot): T {
  const raw = doc.data() || {};
  const result: Record<string, unknown> = { id: doc.id };
  for (const [k, v] of Object.entries(raw)) {
    if (v && typeof v === 'object' && 'toDate' in v && typeof v.toDate === 'function') {
      result[k] = (v.toDate() as Date).toISOString();
    } else {
      result[k] = v;
    }
  }
  return result as T;
}

export async function readCollectionDirect<T extends object>(
  collectionName: string,
  fallback: T[]
): Promise<T[]> {
  try {
    const snap = await adminDb.collection(collectionName).get();
    if (snap.empty) {
      return fallback;
    }
    const items = snap.docs.map((d) => serializeDoc<T>(d));
    return items.sort((a, b) => {
      const aOrder = (a as { displayOrder?: number }).displayOrder ?? 999;
      const bOrder = (b as { displayOrder?: number }).displayOrder ?? 999;
      return aOrder - bOrder;
    });
  } catch (err) {
    console.error(`[CMS] Failed reading ${collectionName}:`, err);
    return fallback;
  }
}

export async function readWebsiteContentDirect(): Promise<CmsWebsiteContent> {
  try {
    const snap = await adminDb.collection('websiteContent').doc('main').get();
    if (!snap.exists) return DEFAULT_WEBSITE_CONTENT;
    return {
      ...DEFAULT_WEBSITE_CONTENT,
      ...serializeDoc<Partial<CmsWebsiteContent>>(snap),
    };
  } catch {
    return DEFAULT_WEBSITE_CONTENT;
  }
}

export async function readSiteSettingsDirect(): Promise<CmsSiteSettings> {
  try {
    const snap = await adminDb.collection('settings').doc('site').get();
    if (!snap.exists) return DEFAULT_SETTINGS;
    return {
      ...DEFAULT_SETTINGS,
      ...serializeDoc<Partial<CmsSiteSettings>>(snap),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function cachedCollection<T extends object>(
  collectionName: string,
  fallback: T[]
) {
  const fn = unstable_cache(
    async () => readCollectionDirect<T>(collectionName, fallback),
    [`cms-collection-${collectionName}`],
    { tags: ['cms', `cms:${collectionName}`], revalidate: 300 }
  );
  return cache(fn);
}

export function resolveEffectivePrice(params: {
  price: number;
  discountedPrice?: number | null;
  discountStartDate?: string | null;
  discountEndDate?: string | null;
  weekdayPrice?: number | null;
  weekendPrice?: number | null;
  seasonalPrices?: Array<{
    label: string;
    startDate: string;
    endDate: string;
    price: number;
  }>;
  pricingRule?: CmsPricingRule | null;
}): {
  effectivePrice: number;
  originalPrice: number;
  hasDiscount: boolean;
  label?: string;
} {
  const today = new Date();
  const todayIso = today.toISOString().split('T')[0];
  const dayOfWeek = today.getDay();
  const isWeekend = dayOfWeek === 5 || dayOfWeek === 6 || dayOfWeek === 0;

  let base = params.pricingRule?.basePrice ?? params.price;

  if (
    params.pricingRule?.seasonalPrice &&
    params.pricingRule.seasonalStartDate &&
    params.pricingRule.seasonalEndDate &&
    todayIso >= params.pricingRule.seasonalStartDate &&
    todayIso <= params.pricingRule.seasonalEndDate
  ) {
    base = params.pricingRule.seasonalPrice;
  } else if (Array.isArray(params.seasonalPrices)) {
    const activeSeason = params.seasonalPrices.find(
      (s) => todayIso >= s.startDate && todayIso <= s.endDate
    );
    if (activeSeason) {
      base = activeSeason.price;
    }
  }

  const weekendPrice = params.pricingRule?.weekendPrice ?? params.weekendPrice;
  const weekdayPrice = params.pricingRule?.weekdayPrice ?? params.weekdayPrice;
  if (isWeekend && typeof weekendPrice === 'number' && weekendPrice > 0) {
    base = weekendPrice;
  } else if (!isWeekend && typeof weekdayPrice === 'number' && weekdayPrice > 0) {
    base = weekdayPrice;
  }

  const discount = params.pricingRule?.discountedPrice ?? params.discountedPrice;
  const start = params.pricingRule?.discountStartDate ?? params.discountStartDate;
  const end = params.pricingRule?.discountEndDate ?? params.discountEndDate;

  const withinDiscountWindow =
    (!start || todayIso >= start) && (!end || todayIso <= end);

  if (
    typeof discount === 'number' &&
    discount > 0 &&
    discount < base &&
    withinDiscountWindow
  ) {
    return {
      effectivePrice: discount,
      originalPrice: base,
      hasDiscount: true,
      label: params.pricingRule?.seasonalLabel || 'Special Offer',
    };
  }

  return {
    effectivePrice: base,
    originalPrice: base,
    hasDiscount: false,
  };
}

export const getAllPricingRules = cachedCollection<CmsPricingRule>('pricing', []);
export const getAllRooms = cachedCollection<CmsRoom>('rooms', DEFAULT_ROOMS);
export const getAllDiningCategories = cachedCollection<CmsDiningCategory>(
  'diningCategories',
  DEFAULT_DINING_CATEGORIES
);
export const getAllDiningExperiences = cachedCollection<CmsDiningExperience>(
  'dining',
  DEFAULT_DINING_EXPERIENCES
);
export const getAllMenuItems = cachedCollection<CmsMenuItem>(
  'menuItems',
  DEFAULT_MENU_ITEMS
);
export const getAllCelebrations = cachedCollection<CmsCelebration>(
  'celebrations',
  DEFAULT_CELEBRATIONS
);
export const getAllTravelPackages = cachedCollection<CmsTravelPackage>(
  'travelPackages',
  DEFAULT_TRAVEL_PACKAGES
);
export const getAllGallery = cachedCollection<CmsGalleryItem>(
  'gallery',
  DEFAULT_GALLERY
);
export const getAllVideos = cachedCollection<CmsVideoItem>(
  'videos',
  DEFAULT_VIDEOS
);
export const getAllTestimonials = cachedCollection<CmsTestimonial>(
  'testimonials',
  DEFAULT_TESTIMONIALS
);
export const getNavigationItems = cachedCollection<CmsNavigationItem>(
  'navigation',
  DEFAULT_NAVIGATION
);
export const getAllSeoEntries = cachedCollection<CmsSeoEntry>(
  'seo',
  DEFAULT_SEO_ENTRIES
);

export const getPublishedRooms = cache(async (): Promise<CmsRoom[]> => {
  const [rooms, rules] = await Promise.all([
    getAllRooms(),
    getAllPricingRules(),
  ]);

  return rooms
    .filter((r) => r.status === 'published' && r.availabilityStatus !== 'sold_out')
    .map((room) => {
      const rule = rules.find(
        (pr) => pr.targetType === 'room' && pr.targetId === room.id && pr.enabled
      );
      const resolved = resolveEffectivePrice({
        price: room.price,
        discountedPrice: room.discountedPrice,
        discountStartDate: room.discountStartDate,
        discountEndDate: room.discountEndDate,
        weekdayPrice: room.weekdayPrice,
        weekendPrice: room.weekendPrice,
        seasonalPrices: room.seasonalPrices,
        pricingRule: rule,
      });
      return {
        ...room,
        price: resolved.originalPrice,
        discountedPrice: resolved.hasDiscount ? resolved.effectivePrice : null,
      };
    });
});

export const getRoomBySlug = cache(
  async (slug: string): Promise<CmsRoom | null> => {
    const rooms = await getAllRooms();
    const found = rooms.find((r) => r.slug === slug || r.id === slug);
    if (!found || found.status === 'archived' || found.status === 'draft') {
      return null;
    }
    const rules = await getAllPricingRules();
    const rule = rules.find(
      (pr) => pr.targetType === 'room' && pr.targetId === found.id && pr.enabled
    );
    const resolved = resolveEffectivePrice({
      price: found.price,
      discountedPrice: found.discountedPrice,
      discountStartDate: found.discountStartDate,
      discountEndDate: found.discountEndDate,
      weekdayPrice: found.weekdayPrice,
      weekendPrice: found.weekendPrice,
      seasonalPrices: found.seasonalPrices,
      pricingRule: rule,
    });
    return {
      ...found,
      price: resolved.originalPrice,
      discountedPrice: resolved.hasDiscount ? resolved.effectivePrice : null,
    };
  }
);

export const getWebsiteContent = cache(
  unstable_cache(
    async (): Promise<CmsWebsiteContent> => {
      try {
        const snap = await adminDb.collection('websiteContent').doc('main').get();
        if (!snap.exists) return DEFAULT_WEBSITE_CONTENT;
        return {
          ...DEFAULT_WEBSITE_CONTENT,
          ...serializeDoc<Partial<CmsWebsiteContent>>(snap),
        };
      } catch {
        return DEFAULT_WEBSITE_CONTENT;
      }
    },
    ['cms-doc-websiteContent-main'],
    { tags: ['cms', 'cms:websiteContent'], revalidate: 300 }
  )
);

export const getSiteSettings = cache(
  unstable_cache(
    async (): Promise<CmsSiteSettings> => {
      try {
        const snap = await adminDb.collection('settings').doc('site').get();
        if (!snap.exists) return DEFAULT_SETTINGS;
        return {
          ...DEFAULT_SETTINGS,
          ...serializeDoc<Partial<CmsSiteSettings>>(snap),
        };
      } catch {
        return DEFAULT_SETTINGS;
      }
    },
    ['cms-doc-settings-site'],
    { tags: ['cms', 'cms:settings'], revalidate: 300 }
  )
);

export function getPublicSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
    'https://bethelresidency.com';
  return raw.replace(/\/+$/, '');
}

export const getPageMetadata = cache(async (pageKey: string): Promise<Metadata> => {
  const [entries, settings] = await Promise.all([
    getAllSeoEntries(),
    getSiteSettings(),
  ]);
  const entry = entries.find((e) => e.id === pageKey);
  const title = entry?.seoTitle || settings.defaultSeoTitle;
  const description = entry?.metaDescription || settings.defaultSeoDescription;
  const ogImage = entry?.ogImage || settings.defaultOgImage;
  const canonical = entry?.canonicalUrl || entry?.path || '/';

  return {
    title,
    description,
    keywords: entry?.focusKeywords || undefined,
    alternates: {
      canonical,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      siteName: settings.siteName,
      title,
      description,
      url: canonical,
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630, alt: title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
});

export async function getAllEnquiries(): Promise<CmsEnquiry[]> {
  try {
    const snap = await adminDb
      .collection('enquiries')
      .orderBy('createdAt', 'desc')
      .limit(200)
      .get();
    return snap.docs.map((d) => serializeDoc<CmsEnquiry>(d));
  } catch (err) {
    console.error('[CMS] Failed reading enquiries:', err);
    return [];
  }
}

export async function getAdminDashboardStats() {
  const [
    rooms,
    dining,
    menuItems,
    celebrations,
    travelPackages,
    enquiries,
    gallery,
    videos,
    bookingsSnap,
  ] = await Promise.all([
    readCollectionDirect<CmsRoom>('rooms', DEFAULT_ROOMS),
    readCollectionDirect<CmsDiningExperience>('dining', DEFAULT_DINING_EXPERIENCES),
    readCollectionDirect<CmsMenuItem>('menuItems', DEFAULT_MENU_ITEMS),
    readCollectionDirect<CmsCelebration>('celebrations', DEFAULT_CELEBRATIONS),
    readCollectionDirect<CmsTravelPackage>('travelPackages', DEFAULT_TRAVEL_PACKAGES),
    getAllEnquiries(),
    readCollectionDirect<CmsGalleryItem>('gallery', DEFAULT_GALLERY),
    readCollectionDirect<CmsVideoItem>('videos', DEFAULT_VIDEOS),
    adminDb.collection('bookings').orderBy('createdAt', 'desc').limit(100).get().catch(() => null),
  ]);

  const bookings = bookingsSnap ? bookingsSnap.docs.map((d) => d.data()) : [];

  return {
    totalRooms: rooms.length,
    publishedRooms: rooms.filter((r) => r.status === 'published').length,
    unpublishedRooms: rooms.filter((r) => r.status !== 'published').length,
    totalDining: dining.length + menuItems.length,
    publishedMenuItems: menuItems.filter((m) => m.status === 'published').length,
    totalCelebrations: celebrations.length,
    totalTravelPackages: travelPackages.length,
    totalGallery: gallery.length,
    totalVideos: videos.length,
    totalEnquiries: enquiries.length,
    unreadEnquiries: enquiries.filter((e) => e.status === 'new').length,
    totalBookings: bookings.length,
    confirmedBookings: bookings.filter((b) => b.status === 'confirmed').length,
    recentEnquiries: enquiries.slice(0, 5),
    recentRooms: rooms.slice(0, 4),
  };
}

export async function seedMissingDefaults(adminEmail = 'system'): Promise<{
  seededCollections: string[];
}> {
  const seededCollections: string[] = [];

  async function seedCollection<T extends { id: string }>(
    name: string,
    items: T[]
  ) {
    const snap = await adminDb.collection(name).limit(1).get();
    if (!snap.empty) return;
    const batch = adminDb.batch();
    const now = new Date().toISOString();
    for (const item of items) {
      const ref = adminDb.collection(name).doc(item.id);
      batch.set(ref, {
        ...item,
        createdAt: now,
        updatedAt: now,
        createdBy: adminEmail,
        updatedBy: adminEmail,
      });
    }
    await batch.commit();
    seededCollections.push(name);
  }

  await seedCollection('rooms', DEFAULT_ROOMS);
  await seedCollection('diningCategories', DEFAULT_DINING_CATEGORIES);
  await seedCollection('dining', DEFAULT_DINING_EXPERIENCES);
  await seedCollection('menuItems', DEFAULT_MENU_ITEMS);
  await seedCollection('celebrations', DEFAULT_CELEBRATIONS);
  await seedCollection('travelPackages', DEFAULT_TRAVEL_PACKAGES);
  await seedCollection('gallery', DEFAULT_GALLERY);
  await seedCollection('videos', DEFAULT_VIDEOS);
  await seedCollection('navigation', DEFAULT_NAVIGATION);
  await seedCollection('testimonials', DEFAULT_TESTIMONIALS);
  await seedCollection('seo', DEFAULT_SEO_ENTRIES);

  const contentSnap = await adminDb.collection('websiteContent').doc('main').get();
  if (!contentSnap.exists) {
    await adminDb
      .collection('websiteContent')
      .doc('main')
      .set({ ...DEFAULT_WEBSITE_CONTENT, updatedAt: new Date().toISOString(), updatedBy: adminEmail });
    seededCollections.push('websiteContent');
  }

  const settingsSnap = await adminDb.collection('settings').doc('site').get();
  if (!settingsSnap.exists) {
    await adminDb
      .collection('settings')
      .doc('site')
      .set({ ...DEFAULT_SETTINGS, updatedAt: new Date().toISOString(), updatedBy: adminEmail });
    seededCollections.push('settings');
  }

  return { seededCollections };
}

export function revalidateCmsPaths(extraPaths: string[] = []): void {
  try {
    revalidateTag('cms', 'max');
  } catch {
    // ignore outside request lifecycle
  }

  const basePaths = [
    '/',
    '/stay',
    '/dining',
    '/celebrate',
    '/travel-guide',
    '/about',
    '/wellness',
    '/gallery',
    '/contact',
    '/booking',
    '/sitemap.xml',
  ];

  const all = new Set([...basePaths, ...extraPaths]);
  for (const p of all) {
    try {
      revalidatePath(p);
    } catch {
      // ignore if called outside request context
    }
  }
  try {
    revalidatePath('/', 'layout');
  } catch {
    // ignore
  }
}
