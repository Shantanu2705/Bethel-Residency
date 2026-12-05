import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase/admin';
import {
  AdminAuthError,
  requireAdminApiSession,
} from '@/lib/auth/admin-session';
import {
  getAllEnquiries,
  getAllRooms,
  readCollectionDirect,
  readSiteSettingsDirect,
  readWebsiteContentDirect,
  revalidateCmsPaths,
  seedMissingDefaults,
} from '@/lib/cms/server';
import {
  DEFAULT_CELEBRATIONS,
  DEFAULT_DINING_CATEGORIES,
  DEFAULT_DINING_EXPERIENCES,
  DEFAULT_GALLERY,
  DEFAULT_MENU_ITEMS,
  DEFAULT_NAVIGATION,
  DEFAULT_ROOMS,
  DEFAULT_SEO_ENTRIES,
  DEFAULT_TESTIMONIALS,
  DEFAULT_TRAVEL_PACKAGES,
  DEFAULT_VIDEOS,
} from '@/lib/cms/defaults';
import { deleteStorageAssetIfUnreferenced } from '@/lib/cms/storage';
import {
  isValidUrlOrRelativePath,
  KNOWN_PUBLIC_ROUTES,
  sanitizePlainText,
  sanitizeRichText,
  slugify,
} from '@/lib/security/sanitize';

const COLLECTION_ALLOWLIST = new Set([
  'rooms',
  'diningCategories',
  'dining',
  'menuItems',
  'celebrations',
  'travelPackages',
  'gallery',
  'videos',
  'testimonials',
  'navigation',
  'pricing',
  'seo',
  'websiteContent',
  'settings',
  'enquiries',
  'bookings',
  'admins',
]);

async function readAdminCollection(collection: string) {
  switch (collection) {
    case 'rooms':
      return await readCollectionDirect('rooms', DEFAULT_ROOMS);
    case 'diningCategories':
      return await readCollectionDirect('diningCategories', DEFAULT_DINING_CATEGORIES);
    case 'dining':
      return await readCollectionDirect('dining', DEFAULT_DINING_EXPERIENCES);
    case 'menuItems':
      return await readCollectionDirect('menuItems', DEFAULT_MENU_ITEMS);
    case 'celebrations':
      return await readCollectionDirect('celebrations', DEFAULT_CELEBRATIONS);
    case 'travelPackages':
      return await readCollectionDirect('travelPackages', DEFAULT_TRAVEL_PACKAGES);
    case 'gallery':
      return await readCollectionDirect('gallery', DEFAULT_GALLERY);
    case 'videos':
      return await readCollectionDirect('videos', DEFAULT_VIDEOS);
    case 'testimonials':
      return await readCollectionDirect('testimonials', DEFAULT_TESTIMONIALS);
    case 'navigation':
      return await readCollectionDirect('navigation', DEFAULT_NAVIGATION);
    case 'pricing':
      return await readCollectionDirect('pricing', []);
    case 'seo':
      return await readCollectionDirect('seo', DEFAULT_SEO_ENTRIES);
    case 'websiteContent':
      return await readWebsiteContentDirect();
    case 'settings':
      return await readSiteSettingsDirect();
    case 'enquiries':
      return await getAllEnquiries();
    case 'bookings': {
      const snap = await adminDb
        .collection('bookings')
        .orderBy('createdAt', 'desc')
        .limit(200)
        .get();
      return snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          createdAt:
            data.createdAt?.toDate?.().toISOString() ?? data.createdAt ?? '',
          updatedAt:
            data.updatedAt?.toDate?.().toISOString() ?? data.updatedAt ?? '',
          paidAt: data.paidAt?.toDate?.().toISOString() ?? data.paidAt ?? null,
        };
      });
    }
    case 'admins': {
      const snap = await adminDb.collection('admins').get();
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }
    default:
      return null;
  }
}

async function validateNavigationUrl(href: string, isExternal: boolean): Promise<boolean> {
  if (!isValidUrlOrRelativePath(href)) return false;
  if (isExternal) {
    return href.startsWith('https://') || href.startsWith('http://');
  }
  const cleanPath = href.split('#')[0].split('?')[0] || '/';
  if (KNOWN_PUBLIC_ROUTES.has(cleanPath)) return true;
  if (cleanPath.startsWith('/stay/')) {
    const slug = cleanPath.replace('/stay/', '');
    const rooms = await getAllRooms();
    return rooms.some((r) => (r.slug === slug || r.id === slug) && r.status === 'published');
  }
  return false;
}

function sanitizeDocumentPayload(
  collection: string,
  raw: Record<string, unknown>
): Record<string, unknown> {
  const clean: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(raw)) {
    if (key === 'id' || key === 'createdAt' || key === 'createdBy') continue;

    if (typeof value === 'string') {
      if (key === 'detailedDescription' || key.startsWith('aboutBody') || key === 'description') {
        clean[key] = sanitizeRichText(value);
      } else {
        clean[key] = sanitizePlainText(value, 3000);
      }
    } else if (Array.isArray(value)) {
      clean[key] = value.map((item) => {
        if (typeof item === 'string') return sanitizePlainText(item, 500);
        if (item && typeof item === 'object') {
          const obj: Record<string, unknown> = {};
          for (const [ok, ov] of Object.entries(item as Record<string, unknown>)) {
            obj[ok] = typeof ov === 'string' ? sanitizePlainText(ov, 1000) : ov;
          }
          return obj;
        }
        return item;
      });
    } else {
      clean[key] = value;
    }
  }

  if (collection === 'rooms' && typeof clean.title === 'string') {
    const baseSlug =
      typeof clean.slug === 'string' && clean.slug.trim()
        ? slugify(clean.slug)
        : slugify(clean.title);
    clean.slug = baseSlug || `room-${Date.now()}`;
  }

  return clean;
}

export async function GET(request: NextRequest) {
  try {
    await requireAdminApiSession(request);
    const collection = request.nextUrl.searchParams.get('collection') || '';
    if (!COLLECTION_ALLOWLIST.has(collection)) {
      return NextResponse.json(
        { success: false, error: 'Invalid collection requested.' },
        { status: 400 }
      );
    }

    const data = await readAdminCollection(collection);
    return NextResponse.json({ success: true, data });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.status }
      );
    }
    console.error('[Admin CMS GET] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch CMS data.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdminApiSession(request);
    const body = await request.json();
    const collection = String(body.collection ?? '');
    const payload = (body.data ?? {}) as Record<string, unknown>;
    const customId = body.id ? sanitizePlainText(body.id, 120) : '';

    if (!COLLECTION_ALLOWLIST.has(collection)) {
      return NextResponse.json(
        { success: false, error: 'Invalid collection.' },
        { status: 400 }
      );
    }

    // Ensure collection isn't empty-unseeded before first mutation if it relies on defaults
    if (
      [
        'rooms',
        'diningCategories',
        'dining',
        'menuItems',
        'celebrations',
        'travelPackages',
        'navigation',
        'testimonials',
        'seo',
      ].includes(collection)
    ) {
      await seedMissingDefaults(admin.email);
    }

    if (collection === 'navigation') {
      const href = String(payload.href ?? '');
      const isExternal = Boolean(payload.isExternal);
      const ok = await validateNavigationUrl(href, isExternal);
      if (!ok) {
        return NextResponse.json(
          {
            success: false,
            error:
              'Invalid navigation URL. Internal links must point to an existing route or published room.',
          },
          { status: 400 }
        );
      }
    }

    if (collection === 'admins') {
      const email = sanitizePlainText(payload.email, 160).toLowerCase();
      const name = sanitizePlainText(payload.name, 100);
      const role = payload.role === 'editor' ? 'editor' : 'super_admin';
      if (!email || !email.includes('@')) {
        return NextResponse.json(
          { success: false, error: 'Valid administrator email is required.' },
          { status: 400 }
        );
      }

      let uid = '';
      try {
        const userRecord = await adminAuth.getUserByEmail(email);
        uid = userRecord.uid;
        await adminAuth.setCustomUserClaims(uid, { admin: true, role });
      } catch {
        uid = `invite-${slugify(email)}-${Date.now()}`;
      }

      const now = new Date().toISOString();
      await adminDb.collection('admins').doc(uid).set({
        uid,
        email,
        name: name || email.split('@')[0],
        role,
        active: true,
        createdAt: now,
        updatedAt: now,
        createdBy: admin.email,
      });

      return NextResponse.json({ success: true, id: uid });
    }

    const clean = sanitizeDocumentPayload(collection, payload);
    const now = new Date().toISOString();
    const docId =
      customId ||
      (typeof clean.slug === 'string' && clean.slug
        ? clean.slug
        : adminDb.collection(collection).doc().id);

    await adminDb
      .collection(collection)
      .doc(docId)
      .set({
        ...clean,
        id: docId,
        createdAt: now,
        updatedAt: now,
        createdBy: admin.email,
        updatedBy: admin.email,
      });

    revalidateCmsPaths(
      collection === 'rooms' && typeof clean.slug === 'string'
        ? [`/stay/${clean.slug}`]
        : []
    );

    return NextResponse.json({ success: true, id: docId });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.status }
      );
    }
    console.error('[Admin CMS POST] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to create CMS item.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireAdminApiSession(request);
    const body = await request.json();
    const collection = String(body.collection ?? '');
    const id = sanitizePlainText(body.id, 140);
    const payload = (body.data ?? {}) as Record<string, unknown>;

    if (!COLLECTION_ALLOWLIST.has(collection) || !id) {
      return NextResponse.json(
        { success: false, error: 'Collection and document id are required.' },
        { status: 400 }
      );
    }

    if (collection === 'navigation' && payload.href !== undefined) {
      const ok = await validateNavigationUrl(
        String(payload.href),
        Boolean(payload.isExternal)
      );
      if (!ok) {
        return NextResponse.json(
          {
            success: false,
            error:
              'Invalid navigation URL. Internal links must match a valid page or published room.',
          },
          { status: 400 }
        );
      }
    }

    if (collection === 'admins' && payload.active === false) {
      const adminsSnap = await adminDb
        .collection('admins')
        .where('active', '==', true)
        .get();
      if (adminsSnap.size <= 1 && adminsSnap.docs.some((d) => d.id === id)) {
        return NextResponse.json(
          {
            success: false,
            error: 'Cannot deactivate the last remaining administrator.',
          },
          { status: 400 }
        );
      }
    }

    const clean = sanitizeDocumentPayload(collection, payload);
    const now = new Date().toISOString();

    await adminDb
      .collection(collection)
      .doc(id)
      .set(
        {
          ...clean,
          updatedAt: now,
          updatedBy: admin.email,
        },
        { merge: true }
      );

    revalidateCmsPaths(
      collection === 'rooms' && typeof clean.slug === 'string'
        ? [`/stay/${clean.slug}`]
        : []
    );

    return NextResponse.json({ success: true, id });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.status }
      );
    }
    console.error('[Admin CMS PATCH] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to update CMS item.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const admin = await requireAdminApiSession(request);
    const body = await request.json();
    const collection = String(body.collection ?? '');
    const id = sanitizePlainText(body.id, 140);

    if (!COLLECTION_ALLOWLIST.has(collection) || !id) {
      return NextResponse.json(
        { success: false, error: 'Collection and document id are required.' },
        { status: 400 }
      );
    }

    if (collection === 'admins') {
      if (id === admin.uid) {
        return NextResponse.json(
          { success: false, error: 'You cannot delete your own active admin access.' },
          { status: 400 }
        );
      }
      const activeSnap = await adminDb
        .collection('admins')
        .where('active', '==', true)
        .get();
      if (activeSnap.size <= 1 && activeSnap.docs.some((d) => d.id === id)) {
        return NextResponse.json(
          { success: false, error: 'Cannot remove the final administrator.' },
          { status: 400 }
        );
      }
      if (!id.startsWith('invite-')) {
        await adminAuth.setCustomUserClaims(id, { admin: false, role: null }).catch(() => {});
      }
    }

    const docRef = adminDb.collection(collection).doc(id);
    const snap = await docRef.get();
    const existing = snap.exists ? snap.data() : undefined;

    await docRef.delete();

    // Safely remove orphaned Firebase Storage media if not referenced elsewhere
    if (existing) {
      const urlsToCheck: Array<{ url: string; storagePath?: string }> = [];
      if (typeof existing.url === 'string') {
        urlsToCheck.push({ url: existing.url, storagePath: existing.storagePath });
      }
      if (typeof existing.videoUrl === 'string') {
        urlsToCheck.push({ url: existing.videoUrl, storagePath: existing.storagePath });
      }
      if (typeof existing.featuredImage === 'string') {
        urlsToCheck.push({ url: existing.featuredImage });
      }
      if (Array.isArray(existing.images)) {
        for (const img of existing.images) {
          if (typeof img === 'string') urlsToCheck.push({ url: img });
        }
      }

      for (const asset of urlsToCheck) {
        await deleteStorageAssetIfUnreferenced({
          url: asset.url,
          storagePath: asset.storagePath,
          excludeCollection: collection,
          excludeDocId: id,
        });
      }
    }

    revalidateCmsPaths();
    return NextResponse.json({ success: true, id });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.status }
      );
    }
    console.error('[Admin CMS DELETE] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to delete CMS item.' },
      { status: 500 }
    );
  }
}
