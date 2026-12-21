import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission } from '@/lib/admin-auth'

// POST /api/admin/import-lessons — auth required
// Body: { moduleId: string, lessons: Array<{ title: string, titleAr?: string, description?: string, duration?: string }> }
export async function POST(request: NextRequest) {
  try {
    const auth = checkAuth(request)
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    if (!hasPermission(auth, 'import_lessons')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { moduleId, lessons } = body

    if (!moduleId || !lessons || !Array.isArray(lessons)) {
      return NextResponse.json(
        { error: 'moduleId and lessons array are required' },
        { status: 400 }
      )
    }

    const parentModule = await db.courseModule.findUnique({
      where: { id: moduleId },
    })
    if (!parentModule) {
      return NextResponse.json(
        { error: 'Module not found' },
        { status: 404 }
      )
    }

    const created = await Promise.all(
      lessons.map((lesson: { title: string; titleAr?: string; description?: string; duration?: string }, index: number) =>
        db.lesson.create({
          data: {
            moduleId,
            title: lesson.title,
            titleAr: lesson.titleAr ?? null,
            description: lesson.description ?? null,
            duration: lesson.duration ?? null,
            order: index,
          },
        })
      )
    )

    return NextResponse.json(created, { status: 201 })
  } catch (error) {
    console.error('Failed to import lessons:', error)
    return NextResponse.json(
      { error: 'Failed to import lessons' },
      { status: 500 }
    )
  }
}
