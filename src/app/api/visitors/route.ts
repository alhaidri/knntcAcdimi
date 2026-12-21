import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const alreadyCounted = cookieStore.has('visitor_counted');

    if (!alreadyCounted) {
      await db.visitorCounter.upsert({
        where: { id: 'main' },
        update: { count: { increment: 1 } },
        create: { id: 'main', count: 1 },
      });
    }

    const counter = await db.visitorCounter.upsert({
      where: { id: 'main' },
      update: {},
      create: { id: 'main', count: 0 },
    });

    const response = NextResponse.json({ count: counter.count });

    if (!alreadyCounted) {
      response.cookies.set('visitor_counted', '1', {
        maxAge: 60 * 60 * 24,
        path: '/',
      });
    }

    return response;
  } catch (error) {
    console.error('Failed to fetch visitor count:', error);
    return NextResponse.json(
      { error: 'Failed to fetch visitor count' },
      { status: 500 },
    );
  }
}
