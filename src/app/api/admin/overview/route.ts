import { NextRequest, NextResponse } from 'next/server';
import {
  AdminAuthError,
  requireAdminApiSession,
} from '@/lib/auth/admin-session';
import {
  getAdminDashboardStats,
  revalidateCmsPaths,
  seedMissingDefaults,
} from '@/lib/cms/server';

export async function GET(request: NextRequest) {
  try {
    await requireAdminApiSession(request);
    const stats = await getAdminDashboardStats();
    return NextResponse.json({ success: true, stats });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.status }
      );
    }
    console.error('[Admin Overview GET] Error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to load dashboard overview.' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdminApiSession(request);
    const result = await seedMissingDefaults(admin.email);
    revalidateCmsPaths();
    return NextResponse.json({
      success: true,
      seededCollections: result.seededCollections,
    });
  } catch (err) {
    if (err instanceof AdminAuthError) {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: err.status }
      );
    }
    console.error('[Admin Overview POST] Seed error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to seed default CMS content.' },
      { status: 500 }
    );
  }
}
