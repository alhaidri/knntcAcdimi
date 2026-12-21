import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission, hasGranularPermission } from '@/lib/admin-auth'

// PUT /api/admin/visibility — auth required
// Body: { type: 'course' | 'module' | 'lesson', id: string, published: boolean }
export async function PUT(request: NextRequest) {
  try {
    const auth = checkAuth(request)
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    if (!hasPermission(auth, 'visibility')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    if (!hasGranularPermission(auth, 'courses:publish')) {
      return NextResponse.json({ error: 'No permission to publish/unpublish' }, { status: 403 })
    }

    const body = await request.json()
    const { type, id, published } = body

    if (!type || !id || published === undefined) {
      return NextResponse.json(
        { error: 'type, id, and published are required' },
        { status: 400 }
      )
    }

    if (type === 'course') {
      const existing = await db.course.findUnique({ where: { id } })
      if (!existing) {
        return NextResponse.json(
          { error: 'Course not found' },
          { status: 404 }
        )
      }
      const updated = await db.course.update({
        where: { id },
        data: { published },
      })
      return NextResponse.json(updated)
    }

    if (type === 'module') {
      const existing = await db.courseModule.findUnique({ where: { id } })
      if (!existing) {
        return NextResponse.json(
          { error: 'Module not found' },
          { status: 404 }
        )
      }
      const updated = await db.courseModule.update({
        where: { id },
        data: { published },
      })
      return NextResponse.json(updated)
    }

    if (type === 'lesson') {
      const existing = await db.lesson.findUnique({ where: { id } })
      if (!existing) {
        return NextResponse.json(
          { error: 'Lesson not found' },
          { status: 404 }
        )
      }
      const updated = await db.lesson.update({
        where: { id },
        data: { published },
      })
      return NextResponse.json(updated)
    }

    return NextResponse.json(
      { error: 'Invalid type. Must be course, module, or lesson' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Failed to update visibility:', error)
    return NextResponse.json(
      { error: 'Failed to update visibility' },
      { status: 500 }
    )
  }
}
