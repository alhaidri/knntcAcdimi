import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission } from '@/lib/admin-auth'

// PUT /api/admin/writeups/[id] — auth required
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
    if (!hasPermission(auth, 'writeups:write')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params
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

    const existing = await db.writeUp.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Writeup not found' },
        { status: 404 }
      )
    }

    const writeup = await db.writeUp.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(titleAr !== undefined && { titleAr }),
        ...(description !== undefined && { description }),
        ...(descriptionAr !== undefined && { descriptionAr }),
        ...(type !== undefined && { type }),
        ...(date !== undefined && { date }),
        ...(tags !== undefined && { tags }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(category !== undefined && { category }),
        ...(featured !== undefined && { featured }),
        ...(order !== undefined && { order }),
      },
    })

    return NextResponse.json(writeup)
  } catch (error) {
    console.error('Failed to update writeup:', error)
    return NextResponse.json(
      { error: 'Failed to update writeup' },
      { status: 500 }
    )
  }
}

// DELETE /api/admin/writeups/[id] — auth required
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
    if (!hasPermission(auth, 'writeups:write')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { id } = await params

    const existing = await db.writeUp.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Writeup not found' },
        { status: 404 }
      )
    }

    await db.writeUp.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete writeup:', error)
    return NextResponse.json(
      { error: 'Failed to delete writeup' },
      { status: 500 }
    )
  }
}
