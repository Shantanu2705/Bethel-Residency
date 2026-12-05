import { NextRequest, NextResponse } from 'next/server';
import { adminAuth } from '@/lib/firebase/admin';
import {
  ADMIN_SESSION_COOKIE,
  getAdminSession,
  resolveAuthorizedAdmin,
} from '@/lib/auth/admin-session';

export async function GET() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ authenticated: false, admin: null });
    }
    return NextResponse.json({ authenticated: true, admin: session });
  } catch (error) {
    console.error('[Admin Session] GET error:', error);
    return NextResponse.json(
      {
        authenticated: false,
        admin: null,
        error:
          error instanceof Error
            ? error.message
            : 'Session verification unavailable.',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const idToken = String(body.idToken ?? '').trim();
    const rememberMe = Boolean(body.rememberMe);

    if (!idToken) {
      return NextResponse.json(
        { success: false, error: 'Missing authentication token.' },
        { status: 400 }
      );
    }

    const decoded = await adminAuth.verifyIdToken(idToken, true);
    const admin = await resolveAuthorizedAdmin({
      uid: decoded.uid,
      email: decoded.email,
      name: decoded.name,
      claims: decoded,
    });

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          error:
            'This account is not authorized for administrator access.',
        },
        { status: 403 }
      );
    }

    const expiresInMs = rememberMe
      ? 5 * 24 * 60 * 60 * 1000 // 5 days
      : 12 * 60 * 60 * 1000; // 12 hours

    const sessionCookie = await adminAuth.createSessionCookie(idToken, {
      expiresIn: expiresInMs,
    });

    const response = NextResponse.json({
      success: true,
      admin,
    });

    response.cookies.set(ADMIN_SESSION_COOKIE, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      ...(rememberMe ? { maxAge: Math.floor(expiresInMs / 1000) } : {}),
    });

    return response;
  } catch (error) {
    console.error('[Admin Session] Login error:', error);
    const message =
      error instanceof Error
        ? error.message
        : 'Authentication verification failed.';
    const isConfigErr = message.includes('Missing Firebase Admin');
    return NextResponse.json(
      { success: false, error: message },
      { status: isConfigErr ? 500 : 401 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return response;
}
