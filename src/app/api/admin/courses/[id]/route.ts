import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission, hasGranularPermission } from '@/lib/admin-auth'

// GET /api/admin/courses/[id] — returns ALL modules/lessons (no published filter)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = checkAuth(request)
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    // If sub-admin has a courseId, only allow accessing that course
    if (!auth.isAdmin && auth.courseId && id !== auth.courseId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const course = await db.course.findUnique({
      where: { id },
      include: {
        modules: {
          orderBy: { order: 'asc' },
          include: {
            lessons: {
              orderBy: { order: 'asc' },
              include: {
                content: {
                  orderBy: { order: 'asc' },
                },
              },
            },
          },
        },
      },
    })

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }

    return NextResponse.json(course)
  } catch (error) {
    console.error('Failed to fetch admin course:', error)
    return NextResponse.json({ error: 'Failed to fetch course' }, { status: 500 })
  }
}

// PUT /api/admin/courses/[id] — Update course
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = checkAuth(request)
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (!hasPermission(auth, 'courses:write')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    if (!hasGranularPermission(auth, 'courses:edit')) {
      return NextResponse.json({ error: 'No permission to edit courses' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()

    // If sub-admin scoped to a course, only allow editing that course
    if (!auth.isAdmin && auth.courseId && id !== auth.courseId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const existing = await db.course.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }

    const { title, titleAr, description, descriptionAr, price, presenter, company, rating, students, certName, imageUrl, tags, order } = body

    if (title !== undefined && !title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }
    if (description !== undefined && !description) {
      return NextResponse.json({ error: 'Description is required' }, { status: 400 })
    }

    const updated = await db.course.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(titleAr !== undefined && { titleAr: titleAr || null }),
        ...(description !== undefined && { description }),
        ...(descriptionAr !== undefined && { descriptionAr: descriptionAr || null }),
        ...(price !== undefined && { price }),
        ...(presenter !== undefined && { presenter: presenter || null }),
        ...(company !== undefined && { company: company || null }),
        ...(rating !== undefined && { rating: rating ? parseFloat(rating) : null }),
        ...(students !== undefined && { students: students ? parseInt(students) : null }),
        ...(certName !== undefined && { certName: certName || null }),
        ...(imageUrl !== undefined && { imageUrl: imageUrl || null }),
        ...(tags !== undefined && { tags: tags || null }),
        ...(order !== undefined && { order: parseInt(order) || 0 }),
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Failed to update course:', error)
    return NextResponse.json({ error: 'Failed to update course' }, { status: 500 })
  }
}

// DELETE /api/admin/courses/[id] — Delete course (cascades to modules/lessons/content)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = checkAuth(request)
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (!hasPermission(auth, 'courses:write')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    if (!hasGranularPermission(auth, 'courses:delete')) {
      return NextResponse.json({ error: 'No permission to delete courses' }, { status: 403 })
    }

    const { id } = await params

    // If sub-admin scoped to a course, only allow deleting that course
    if (!auth.isAdmin && auth.courseId && id !== auth.courseId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const existing = await db.course.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }

    // Cascade delete will handle modules, lessons, and content
    await db.course.delete({ where: { id } })

    return NextResponse.json({ success: true, message: 'Course deleted' })
  } catch (error) {
    console.error('Failed to delete course:', error)
    return NextResponse.json({ error: 'Failed to delete course' }, { status: 500 })
  }
}
