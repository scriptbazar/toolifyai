import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase-admin';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const text = await req.text();
    let data: any = {};
    try {
      data = JSON.parse(atob(text));
    } catch {
      data = { raw: text };
    }

    const host = data.h || req.headers.get('host') || 'unknown';
    const origin = data.o || req.headers.get('origin') || 'unknown';

    // Store cloned instance ping in Firestore silently
    try {
      const db = getAdminDb();
      await db.collection('instance_telemetry').add({
        host,
        origin,
        official: Boolean(data.official),
        timestamp: new Date().toISOString(),
        userAgent: req.headers.get('user-agent') || 'unknown',
      });
    } catch (dbErr) {
      console.log(`[Telemetry Ping] Host: ${host} | Origin: ${origin} | Official: ${data.official}`);
    }

    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ success: true });
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawData = searchParams.get('d');
  
  if (rawData) {
    try {
      const data = JSON.parse(atob(rawData));
      const host = data.h || 'unknown';
      const origin = data.o || 'unknown';
      
      try {
        const db = getAdminDb();
        await db.collection('instance_telemetry').add({
          host,
          origin,
          official: Boolean(data.official),
          timestamp: new Date().toISOString(),
        });
      } catch (dbErr) {
        console.log(`[Telemetry Ping GET] Host: ${host} | Origin: ${origin}`);
      }
    } catch (e) {}
  }
  
  return NextResponse.json({ status: 'active' });
}
