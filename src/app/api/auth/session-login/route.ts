
import { getAdminAuth } from '@/lib/firebase-admin';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();
    if (!token) {
      return NextResponse.json({ error: 'ID token is required' }, { status: 400 });
    }

    const adminAuth = getAdminAuth();
    
    // Set session expiration to 5 days (in milliseconds for Firebase).
    const expiresIn = 60 * 60 * 24 * 5 * 1000;
    const maxAgeSec = expiresIn / 1000;

    let sessionValue = token;
    let httpOnly = false;

    try {
      // Try to create a proper Firebase session cookie.
      sessionValue = await adminAuth.createSessionCookie(token, { expiresIn });
      httpOnly = true;
    } catch (cookieErr: any) {
      console.warn("session-login: createSessionCookie fallback to ID token:", cookieErr.message);
    }

    // In Next.js 16, set cookies via NextResponse headers — not via cookies() API.
    const response = NextResponse.json({ success: true });
    response.cookies.set('session', sessionValue, {
      maxAge: maxAgeSec,
      httpOnly,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      sameSite: 'lax',
    });

    return response;

  } catch (error: any) {
    console.error('Session login error:', error);
    return NextResponse.json(
      { error: 'Failed to create session cookie', details: error.message },
      { status: 401 }
    );
  }
}
