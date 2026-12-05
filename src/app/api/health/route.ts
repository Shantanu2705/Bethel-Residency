import { NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

export const dynamic = 'force-dynamic';

export async function GET() {
  const cwd = process.cwd();
  const checks: Record<string, unknown> = {
    cwd,
    node: process.version,
    vercel: Boolean(process.env.VERCEL),
    env: {
      firebaseProjectId: Boolean(
        process.env.FIREBASE_ADMIN_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
      ),
      firebaseClientEmail: Boolean(process.env.FIREBASE_ADMIN_CLIENT_EMAIL),
      firebasePrivateKey: Boolean(process.env.FIREBASE_ADMIN_PRIVATE_KEY),
      adminBootstrapEmails: Boolean(process.env.ADMIN_BOOTSTRAP_EMAILS),
      iciciMerchantId: Boolean(process.env.ICICI_PG_MERCHANT_ID),
    },
    hasNextNodeModules: fs.existsSync(path.join(cwd, '.next/node_modules')),
    nextNodeModulesEntries: fs.existsSync(path.join(cwd, '.next/node_modules'))
      ? fs.readdirSync(path.join(cwd, '.next/node_modules'))
      : [],
    hasFirebaseAdminDir: fs.existsSync(path.join(cwd, 'node_modules/firebase-admin')),
  };

  try {
    const mod = await import('firebase-admin/app');
    checks.esmImportApp = { ok: true, exports: Object.keys(mod) };
  } catch (err) {
    checks.esmImportApp = {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : undefined,
    };
  }

  try {
    const req = createRequire(import.meta.url);
    const mod = req('firebase-admin/app');
    checks.cjsRequireApp = { ok: true, exports: Object.keys(mod) };
  } catch (err) {
    checks.cjsRequireApp = {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : undefined,
    };
  }

  try {
    const adminMod = await import('@/lib/firebase/admin');
    checks.adminModule = {
      ok: true,
      hasAuth: Boolean(adminMod.adminAuth),
      hasDb: Boolean(adminMod.adminDb),
    };
  } catch (err) {
    checks.adminModule = {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : undefined,
    };
  }

  return NextResponse.json({ ok: true, checks });
}
