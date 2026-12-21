import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission } from '@/lib/admin-auth'

// GET /api/admin/certifications — auth required
export async function GET(request: NextRequest) {
  const auth = checkAuth(request)
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (!hasPermission(auth, 'certifications:write')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  try {
    const certifications = await db.certification.findMany({
      orderBy: { order: 'asc' },
    })
    return NextResponse.json(certifications)
  } catch (error) {
    console.error('Failed to fetch certifications:', error)
    return NextResponse.json(
      { error: 'Failed to fetch certifications' },
      { status: 500 }
    )
  }
}

// POST /api/admin/certifications — auth required
export async function POST(request: NextRequest) {
  try {
    const auth = checkAuth(request)
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    if (!hasPermission(auth, 'certifications:write')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const {
      title,
      titleAr,
      issuer,
      date,
      imageUrl,
      verifyUrl,
      order,
    } = body

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      )
    }

    const certification = await db.certification.create({
      data: {
        title,
        titleAr: titleAr ?? null,
        issuer: issuer ?? null,
        date: date ?? null,
        imageUrl: imageUrl ?? null,
        verifyUrl: verifyUrl ?? null,
        order: order ?? 0,
      },
    })

    return NextResponse.json(certification, { status: 201 })
  } catch (error) {
    console.error('Failed to create certification:', error)
    return NextResponse.json(
      { error: 'Failed to create certification' },
      { status: 500 }
    )
  }
}
