import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    ok: true,
    node: process.version,
    env: {
      firebaseConfigured: Boolean(
        (process.env.FIREBASE_ADMIN_PROJECT_ID ||
          process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) &&
          process.env.FIREBASE_ADMIN_CLIENT_EMAIL &&
          process.env.FIREBASE_ADMIN_PRIVATE_KEY
      ),
      iciciConfigured: Boolean(process.env.ICICI_PG_MERCHANT_ID),
    },
  });
}
