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
    if (!hasPermission(auth, 'modules:write')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    if (!hasGranularPermission(auth, 'modules:edit')) {
      return NextResponse.json({ error: 'No permission to edit modules' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const { title, titleAr, description, order } = body

    const existing = await db.courseModule.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Module not found' },
        { status: 404 }
      )
    }

    const updatedModule = await db.courseModule.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(titleAr !== undefined && { titleAr }),
        ...(description !== undefined && { description }),
        ...(order !== undefined && { order }),
      },
    })

    return NextResponse.json(updatedModule)
  } catch (error) {
    console.error('Failed to update module:', error)
    return NextResponse.json(
      { error: 'Failed to update module' },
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
    if (!hasPermission(auth, 'modules:write')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    if (!hasGranularPermission(auth, 'modules:delete')) {
      return NextResponse.json({ error: 'No permission to delete modules' }, { status: 403 })
    }

    const { id } = await params

    const existing = await db.courseModule.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Module not found' },
        { status: 404 }
      )
    }

    // Cascade delete will handle lessons and content
    await db.courseModule.delete({ where: { id } })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete module:', error)
    return NextResponse.json(
      { error: 'Failed to delete module' },
      { status: 500 }
    )
  }
}
