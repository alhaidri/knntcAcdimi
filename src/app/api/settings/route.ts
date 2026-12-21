import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { checkAuth, hasPermission } from '@/lib/admin-auth';

export async function GET() {
  try {
    const settings = await db.siteSettings.findMany();
    const flat: Record<string, string | null> = {};
    for (const s of settings) {
      flat[s.key] = s.value;
    }
    return NextResponse.json(flat);
  } catch (error) {
    console.error('Failed to fetch settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const auth = checkAuth(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!hasPermission(auth, 'settings')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body: Record<string, string> = await request.json();

    for (const [key, value] of Object.entries(body)) {
      await db.siteSettings.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to update settings:', error);
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 },
    );
  }
}
