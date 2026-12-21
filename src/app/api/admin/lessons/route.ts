import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission } from '@/lib/admin-auth'

export async function POST(request: NextRequest) {
  try {
    const auth = checkAuth(request)
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    if (!hasPermission(auth, 'lessons:write')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { moduleId, title, titleAr, description, duration, order } = body

    if (!moduleId || !title) {
      return NextResponse.json(
        { error: 'Module ID and title are required' },
        { status: 400 }
      )
    }

    // Verify the module exists
    const parentModule = await db.courseModule.findUnique({ where: { id: moduleId } })
    if (!parentModule) {
      return NextResponse.json(
        { error: 'Module not found' },
        { status: 404 }
      )
    }

    const lesson = await db.lesson.create({
      data: {
        moduleId,
        title,
        titleAr: titleAr ?? null,
        description: description ?? null,
        duration: duration ?? null,
        order: order ?? 0,
      },
    })

    return NextResponse.json(lesson, { status: 201 })
  } catch (error) {
    console.error('Failed to create lesson:', error)
    return NextResponse.json(
      { error: 'Failed to create lesson' },
      { status: 500 }
    )
  }
}
