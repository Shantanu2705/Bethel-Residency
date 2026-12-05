import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    ok: true,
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
  });
}
