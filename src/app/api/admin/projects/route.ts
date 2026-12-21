import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission } from '@/lib/admin-auth'

// GET /api/admin/projects — auth required
export async function GET(request: NextRequest) {
  const auth = checkAuth(request)
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (!hasPermission(auth, 'projects:write')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  try {
    const projects = await db.project.findMany({
      orderBy: [
        { order: 'asc' },
        { createdAt: 'desc' },
      ],
    })
    return NextResponse.json(projects)
  } catch (error) {
    console.error('Failed to fetch projects:', error)
    return NextResponse.json(
      { error: 'Failed to fetch projects' },
      { status: 500 }
    )
  }
}

// POST /api/admin/projects — auth required
export async function POST(request: NextRequest) {
  try {
    const auth = checkAuth(request)
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    if (!hasPermission(auth, 'projects:write')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const {
      title,
      titleAr,
      description,
      descriptionAr,
      link,
      imageUrl,
      date,
      tags,
      order,
    } = body

    if (!title || !description) {
      return NextResponse.json(
        { error: 'Title and description are required' },
        { status: 400 }
      )
    }

    const project = await db.project.create({
      data: {
        title,
        titleAr: titleAr ?? null,
        description,
        descriptionAr: descriptionAr ?? null,
        link: link ?? null,
        imageUrl: imageUrl ?? null,
        date: date ?? null,
        tags: tags ?? null,
        order: order ?? 0,
      },
    })

    return NextResponse.json(project, { status: 201 })
  } catch (error) {
    console.error('Failed to create project:', error)
    return NextResponse.json(
      { error: 'Failed to create project' },
      { status: 500 }
    )
  }
}
