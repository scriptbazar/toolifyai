
import { NextResponse } from 'next/server';

export async function POST() {
  try {
    // Clear the session cookie via NextResponse (Next.js 16 compatible)
    const response = NextResponse.json({ success: true });
    response.cookies.set('session', '', {
      maxAge: -1,
      path: '/',
    });
    return response;
  } catch (error) {
    console.error('Session logout error:', error);
    return NextResponse.json({ error: 'Failed to clear session' }, { status: 500 });
  }
}
