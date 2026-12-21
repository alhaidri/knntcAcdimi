import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q')?.trim();

    if (!q) {
      return NextResponse.json({
        writeups: [],
        courses: [],
        certifications: [],
        projects: [],
      });
    }

    const ci = { contains: q, mode: 'insensitive' as const };

    const [writeups, courses, certifications, projects] = await Promise.all([
      db.writeUp.findMany({
        where: {
          OR: [
            { title: ci },
            { titleAr: ci },
            { description: ci },
            { descriptionAr: ci },
          ],
        },
        take: 20,
      }),
      db.course.findMany({
        where: {
          OR: [
            { title: ci },
            { titleAr: ci },
            { description: ci },
            { descriptionAr: ci },
          ],
        },
        take: 20,
      }),
      db.certification.findMany({
        where: {
          OR: [
            { title: ci },
            { titleAr: ci },
            { issuer: ci },
          ],
        },
        take: 20,
      }),
      db.project.findMany({
        where: {
          OR: [
            { title: ci },
            { titleAr: ci },
            { description: ci },
            { descriptionAr: ci },
          ],
        },
        take: 20,
      }),
    ]);

    return NextResponse.json({ writeups, courses, certifications, projects });
  } catch (error) {
    console.error('Failed to search:', error);
    return NextResponse.json(
      { error: 'Failed to search' },
      { status: 500 },
    );
  }
}
