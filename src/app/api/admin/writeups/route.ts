import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission } from '@/lib/admin-auth'

// GET /api/admin/writeups — auth required
export async function GET(request: NextRequest) {
  const auth = checkAuth(request)
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (!hasPermission(auth, 'writeups:write')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  try {
    const writeups = await db.writeUp.findMany({
      orderBy: [
        { order: 'asc' },
        { createdAt: 'desc' },
      ],
    })
    return NextResponse.json(writeups)
  } catch (error) {
    console.error('Failed to fetch writeups:', error)
    return NextResponse.json(
      { error: 'Failed to fetch writeups' },
      { status: 500 }
    )
  }
}

// POST /api/admin/writeups — auth required
export async function POST(request: NextRequest) {
  try {
    const auth = checkAuth(request)
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    if (!hasPermission(auth, 'writeups:write')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const {
      title,
      titleAr,
      description,
      descriptionAr,
      type,
      date,
      tags,
      imageUrl,
      category,
      featured,
      order,
    } = body

    if (!title || !description) {
      return NextResponse.json(
        { error: 'Title and description are required' },
        { status: 400 }
      )
    }

    const writeup = await db.writeUp.create({
      data: {
        title,
        titleAr: titleAr ?? null,
        description,
        descriptionAr: descriptionAr ?? null,
        type: type ?? 'ARTICLE',
        date: date ?? null,
        tags: tags ?? null,
        imageUrl: imageUrl ?? null,
        category: category ?? null,
        featured: featured ?? false,
        order: order ?? 0,
      },
    })

    return NextResponse.json(writeup, { status: 201 })
  } catch (error) {
    console.error('Failed to create writeup:', error)
    return NextResponse.json(
      { error: 'Failed to create writeup' },
      { status: 500 }
    )
  }
}
