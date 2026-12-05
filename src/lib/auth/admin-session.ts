import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { adminAuth, adminDb } from '@/lib/firebase/admin';

export const ADMIN_SESSION_COOKIE = 'admin_session';

export interface AdminSession {
  uid: string;
  email: string;
  name: string;
  role: 'super_admin' | 'editor';
}

export class AdminAuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

function getBootstrapEmails(): Set<string> {
  const raw = process.env.ADMIN_BOOTSTRAP_EMAILS || '';
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );
}

export async function resolveAuthorizedAdmin(params: {
  uid: string;
  email?: string;
  name?: string;
  claims?: Record<string, unknown>;
}): Promise<AdminSession | null> {
  const email = (params.email || '').toLowerCase().trim();
  const uidRef = adminDb.collection('admins').doc(params.uid);
  const uidSnap = await uidRef.get();

  if (uidSnap.exists) {
    const data = uidSnap.data()!;
    if (data.active === false) {
      return null;
    }
    const role: 'super_admin' | 'editor' =
      data.role === 'editor' ? 'editor' : 'super_admin';

    if (params.claims?.admin !== true || params.claims?.role !== role) {
      await adminAuth.setCustomUserClaims(params.uid, { admin: true, role });
    }

    return {
      uid: params.uid,
      email: (data.email as string) || email,
      name: (data.name as string) || params.name || email.split('@')[0] || 'Admin',
      role,
    };
  }

  // Check if invited by email in admins collection
  if (email) {
    const emailQuery = await adminDb
      .collection('admins')
      .where('email', '==', email)
      .limit(1)
      .get();

    if (!emailQuery.empty) {
      const invitedDoc = emailQuery.docs[0];
      const invitedData = invitedDoc.data();
      if (invitedData.active === false) {
        return null;
      }
      const role: 'super_admin' | 'editor' =
        invitedData.role === 'editor' ? 'editor' : 'super_admin';
      const name =
        (invitedData.name as string) || params.name || email.split('@')[0] || 'Admin';

      // Bind doc to actual Firebase UID
      await uidRef.set({
        uid: params.uid,
        email,
        name,
        role,
        active: true,
        createdAt: invitedData.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      if (invitedDoc.id !== params.uid) {
        await invitedDoc.ref.delete();
      }
      await adminAuth.setCustomUserClaims(params.uid, { admin: true, role });
      return { uid: params.uid, email, name, role };
    }
  }

  // Check Firebase custom claim
  if (params.claims?.admin === true) {
    const role: 'super_admin' | 'editor' =
      params.claims?.role === 'editor' ? 'editor' : 'super_admin';
    const name = params.name || email.split('@')[0] || 'Administrator';
    await uidRef.set({
      uid: params.uid,
      email,
      name,
      role,
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    return { uid: params.uid, email, name, role };
  }

  // Check server-only bootstrap allowlist
  const bootstrapEmails = getBootstrapEmails();
  if (email && bootstrapEmails.has(email)) {
    const name = params.name || email.split('@')[0] || 'Administrator';
    await uidRef.set({
      uid: params.uid,
      email,
      name,
      role: 'super_admin',
      active: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    await adminAuth.setCustomUserClaims(params.uid, {
      admin: true,
      role: 'super_admin',
    });
    return { uid: params.uid, email, name, role: 'super_admin' };
  }

  return null;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    if (!sessionCookie) return null;

    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    return await resolveAuthorizedAdmin({
      uid: decoded.uid,
      email: decoded.email,
      name: decoded.name,
      claims: decoded,
    });
  } catch {
    return null;
  }
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }
  return session;
}

export async function requireAdminApiSession(
  request?: Request
): Promise<AdminSession> {
  if (request) {
    const authHeader = request.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      const idToken = authHeader.slice(7).trim();
      try {
        const decoded = await adminAuth.verifyIdToken(idToken, true);
        const admin = await resolveAuthorizedAdmin({
          uid: decoded.uid,
          email: decoded.email,
          name: decoded.name,
          claims: decoded,
        });
        if (!admin) {
          throw new AdminAuthError('Forbidden: administrator access required.', 403);
        }
        return admin;
      } catch (err) {
        if (err instanceof AdminAuthError) throw err;
        throw new AdminAuthError('Invalid or expired authentication token.', 401);
      }
    }
  }

  const session = await getAdminSession();
  if (!session) {
    throw new AdminAuthError('Unauthorized: please sign in as administrator.', 401);
  }
  return session;
}
