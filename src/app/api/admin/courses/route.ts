import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission, hasGranularPermission } from '@/lib/admin-auth'

// GET /api/admin/courses — auth required, returns ALL courses (including unpublished)
export async function GET(request: NextRequest) {
  try {
    const auth = checkAuth(request)
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    if (!hasPermission(auth, 'courses:read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const courses = await db.course.findMany({
      where: !auth.isAdmin && auth.courseId ? { id: auth.courseId } : undefined,
      orderBy: [
        { order: 'asc' },
        { createdAt: 'desc' },
      ],
    })
    return NextResponse.json(courses)
  } catch (error) {
    console.error('Failed to fetch admin courses:', error)
    return NextResponse.json(
      { error: 'Failed to fetch courses' },
      { status: 500 }
    )
  }
}

// POST /api/admin/courses — auth required
export async function POST(request: NextRequest) {
  try {
    const auth = checkAuth(request)
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    if (!hasPermission(auth, 'courses:write')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    if (!hasGranularPermission(auth, 'courses:create')) {
      return NextResponse.json({ error: 'No permission to create courses' }, { status: 403 })
    }

    const body = await request.json()
    const {
      title,
      titleAr,
      description,
      descriptionAr,
      price,
      presenter,
      company,
      rating,
      students,
      certName,
      imageUrl,
      tags,
      order,
    } = body

    if (!title || !description) {
      return NextResponse.json(
        { error: 'Title and description are required' },
        { status: 400 }
      )
    }

    const course = await db.course.create({
      data: {
        title,
        titleAr: titleAr ?? null,
        description,
        descriptionAr: descriptionAr ?? null,
        price: price ?? 'FREE',
        presenter: presenter ?? null,
        company: company ?? null,
        rating: rating ?? null,
        students: students ?? null,
        certName: certName ?? null,
        imageUrl: imageUrl ?? null,
        tags: tags ?? null,
        order: order ?? 0,
      },
    })

    return NextResponse.json(course, { status: 201 })
  } catch (error) {
    console.error('Failed to create course:', error)
    return NextResponse.json(
      { error: 'Failed to create course' },
      { status: 500 }
    )
  }
}
