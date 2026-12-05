import { adminDb, adminStorage, storageBucket } from '@/lib/firebase/admin';

const ALLOWED_FOLDERS = new Set([
  'rooms',
  'dining',
  'celebrations',
  'travel',
  'gallery',
  'videos',
  'website',
]);

export function sanitizeFolderName(folder: string): string {
  const clean = folder.toLowerCase().replace(/[^a-z0-9_-]/g, '');
  return ALLOWED_FOLDERS.has(clean) ? clean : 'general';
}

export async function uploadBufferToFirebaseStorage(params: {
  buffer: Buffer;
  contentType: string;
  originalName: string;
  folder: string;
}): Promise<{ url: string; storagePath: string }> {
  const folder = sanitizeFolderName(params.folder);
  const safeName = params.originalName
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '-')
    .replace(/-+/g, '-');
  const storagePath = `${folder}/${Date.now()}-${safeName}`;

  const bucket = adminStorage.bucket(storageBucket);
  const file = bucket.file(storagePath);

  await file.save(params.buffer, {
    metadata: {
      contentType: params.contentType,
      cacheControl: 'public, max-age=31536000',
    },
  });

  await file.makePublic();
  const url = `https://storage.googleapis.com/${bucket.name}/${storagePath}`;
  return { url, storagePath };
}

export function extractStoragePathFromUrl(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname === 'storage.googleapis.com') {
      const parts = parsed.pathname.replace(/^\/+/, '').split('/');
      if (parts.length > 1) {
        return parts.slice(1).join('/');
      }
    }
    if (parsed.hostname === 'firebasestorage.googleapis.com') {
      const match = parsed.pathname.match(/\/o\/(.+)$/);
      if (match) {
        return decodeURIComponent(match[1]);
      }
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Checks whether a media URL is still referenced across CMS collections before deleting it.
 */
export async function isMediaUrlReferenced(
  url: string,
  excludeCollection?: string,
  excludeDocId?: string
): Promise<boolean> {
  const collections = [
    'rooms',
    'dining',
    'celebrations',
    'travelPackages',
    'gallery',
    'videos',
    'websiteContent',
    'settings',
  ];

  for (const col of collections) {
    const snap = await adminDb.collection(col).get();
    for (const doc of snap.docs) {
      if (col === excludeCollection && doc.id === excludeDocId) continue;
      const serialized = JSON.stringify(doc.data());
      if (serialized.includes(url)) {
        return true;
      }
    }
  }

  return false;
}

export async function deleteStorageAssetIfUnreferenced(params: {
  url: string;
  storagePath?: string;
  excludeCollection?: string;
  excludeDocId?: string;
}): Promise<{ deleted: boolean; reason?: string }> {
  const targetPath = params.storagePath || extractStoragePathFromUrl(params.url);
  if (!targetPath) {
    return { deleted: false, reason: 'External URL (not in Firebase Storage)' };
  }

  const stillUsed = await isMediaUrlReferenced(
    params.url,
    params.excludeCollection,
    params.excludeDocId
  );

  if (stillUsed) {
    return {
      deleted: false,
      reason: 'Asset is still referenced elsewhere in the CMS',
    };
  }

  try {
    const bucket = adminStorage.bucket(storageBucket);
    await bucket.file(targetPath).delete({ ignoreNotFound: true });
    return { deleted: true };
  } catch (err) {
    console.error('[Storage] Failed to delete asset:', err);
    return { deleted: false, reason: 'Storage delete error' };
  }
}
