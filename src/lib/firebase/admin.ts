import { initializeApp, getApps, cert, type App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage, type Storage } from 'firebase-admin/storage';

function cleanEnvValue(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let val = raw.trim();
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1).trim();
  }
  return val || undefined;
}

function cleanPrivateKey(raw: string | undefined): string | undefined {
  const val = cleanEnvValue(raw);
  if (!val) return undefined;
  return val.replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n');
}

const projectId =
  cleanEnvValue(process.env.FIREBASE_ADMIN_PROJECT_ID) ||
  cleanEnvValue(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID);
const clientEmail = cleanEnvValue(process.env.FIREBASE_ADMIN_CLIENT_EMAIL);
const privateKey = cleanPrivateKey(process.env.FIREBASE_ADMIN_PRIVATE_KEY);

const storageBucket =
  cleanEnvValue(process.env.FIREBASE_STORAGE_BUCKET) ||
  cleanEnvValue(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET) ||
  (projectId ? `${projectId}.firebasestorage.app` : undefined);

function getAdminApp(): App {
  const existing = getApps()[0];
  if (existing) return existing;

  const missing: string[] = [];
  if (!projectId) missing.push('FIREBASE_ADMIN_PROJECT_ID');
  if (!clientEmail) missing.push('FIREBASE_ADMIN_CLIENT_EMAIL');
  if (!privateKey) missing.push('FIREBASE_ADMIN_PRIVATE_KEY');

  if (missing.length > 0) {
    throw new Error(
      `Missing Firebase Admin environment variables on server: ${missing.join(', ')}. Add them in Vercel Project Settings → Environment Variables.`
    );
  }

  return initializeApp({
    credential: cert({
      projectId,
      clientEmail,
      privateKey,
    }),
    storageBucket,
  });
}

function createLazyService<T extends object>(factory: (app: App) => T): T {
  let instance: T | null = null;
  const getInstance = (): T => {
    if (!instance) {
      instance = factory(getAdminApp());
    }
    return instance;
  };

  return new Proxy({} as T, {
    get(_target, prop) {
      const real = getInstance();
      const value = Reflect.get(real, prop, real);
      return typeof value === 'function' ? value.bind(real) : value;
    },
  });
}

const adminDb = createLazyService<Firestore>((app) => getFirestore(app));
const adminAuth = createLazyService<Auth>((app) => getAuth(app));
const adminStorage = createLazyService<Storage>((app) => getStorage(app));

export { adminDb, adminAuth, adminStorage, storageBucket };
