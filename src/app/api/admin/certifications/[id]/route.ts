import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission } from '@/lib/admin-auth'

// PUT /api/admin/certifications/[id] — auth required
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
    if (!hasPermission(auth, 'certifications:write')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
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

    const existing = await db.certification.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Certification not found' },
        { status: 404 }
      )
    }

    const certification = await db.certification.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(titleAr !== undefined && { titleAr }),
        ...(issuer !== undefined && { issuer }),
        ...(date !== undefined && { date }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(verifyUrl !== undefined && { verifyUrl }),
        ...(order !== undefined && { order }),
      },
    })

    return NextResponse.json(certification)
  } catch (error) {
    console.error('Failed to update certification:', error)
    return NextResponse.json(
      { error: 'Failed to update certification' },
      { status: 500 }
    )
  }
}

// DELETE /api/admin/certifications/[id] — auth required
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
    if (!hasPermission(auth, 'certifications:write')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const existing = await db.certification.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Certification not found' },
        { status: 404 }
      )
    }

    await db.certification.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete certification:', error)
    return NextResponse.json(
      { error: 'Failed to delete certification' },
      { status: 500 }
    )
  }
}
