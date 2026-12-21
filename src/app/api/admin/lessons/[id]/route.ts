import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission, hasGranularPermission } from '@/lib/admin-auth'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    if (!hasGranularPermission(auth, 'lessons:edit')) {
      return NextResponse.json({ error: 'No permission to edit lessons' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const { title, titleAr, description, duration, order } = body

    const existing = await db.lesson.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Lesson not found' },
        { status: 404 }
      )
    }

    const lesson = await db.lesson.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(titleAr !== undefined && { titleAr }),
        ...(description !== undefined && { description }),
        ...(duration !== undefined && { duration }),
        ...(order !== undefined && { order }),
      },
    })

    return NextResponse.json(lesson)
  } catch (error) {
    console.error('Failed to update lesson:', error)
    return NextResponse.json(
      { error: 'Failed to update lesson' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    if (!hasGranularPermission(auth, 'lessons:delete')) {
      return NextResponse.json({ error: 'No permission to delete lessons' }, { status: 403 })
    }

    const { id } = await params

    const existing = await db.lesson.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Lesson not found' },
        { status: 404 }
      )
    }

    // Cascade delete will handle content
    await db.lesson.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete lesson:', error)
    return NextResponse.json(
      { error: 'Failed to delete lesson' },
      { status: 500 }
    )
  }
}
