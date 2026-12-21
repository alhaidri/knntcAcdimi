import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission, ROLE_PRESETS } from '@/lib/admin-auth'

// PUT /api/admin/sub-admins/[id] - Update sub-admin
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = checkAuth(request)
  if (!auth) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }
  if (!hasPermission(auth, 'sub_admins')) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { id } = await params
    const body = await request.json()
    const { username, password, fullName, role, courseId, permissions } = body

    // Verify sub-admin exists
    const existing = await db.subAdmin.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Sub-admin not found' }, { status: 404 })
    }

    // Validate role if provided
    if (role && role !== 'course_editor' && role !== 'content_editor') {
      return NextResponse.json(
        { success: false, error: 'Role must be course_editor or content_editor' },
        { status: 400 }
      )
    }

    // Check username uniqueness if changing
    if (username && username !== existing.username) {
      const duplicate = await db.subAdmin.findUnique({ where: { username } })
      if (duplicate) {
        return NextResponse.json(
          { success: false, error: 'Username already exists' },
          { status: 400 }
        )
      }
    }

    // If courseId provided, verify course exists
    if (courseId) {
      const course = await db.course.findUnique({ where: { id: courseId } })
      if (!course) {
        return NextResponse.json(
          { success: false, error: 'Course not found' },
          { status: 400 }
        )
      }
    }

    // Validate and prepare permissions
    let permissionsValue: string | null | undefined = undefined
    if (permissions !== undefined) {
      if (Array.isArray(permissions) && permissions.length > 0) {
        const allValidKeys = new Set<string>([
          'courses:create', 'courses:edit', 'courses:delete', 'courses:publish',
          'modules:create', 'modules:edit', 'modules:delete',
          'lessons:create', 'lessons:edit', 'lessons:delete',
          'content:view', 'content:edit',
          'structure:manage', 'lessons:import',
        ])
        const validPermissions = permissions.filter((p: string) => allValidKeys.has(p))
        permissionsValue = JSON.stringify(validPermissions)
      } else {
        permissionsValue = null
      }
    }

    const updateData: Record<string, unknown> = {}
    if (username) updateData.username = username
    if (password) updateData.password = password
    if (fullName !== undefined) updateData.fullName = fullName || null
    if (role) updateData.role = role
    if (courseId !== undefined) updateData.courseId = courseId || null
    if (permissionsValue !== undefined) updateData.permissions = permissionsValue

    const updated = await db.subAdmin.update({
      where: { id },
      data: updateData,
    })

    // Resolve permissions for response
    let resolvedPerms: string[] = []
    if (updated.permissions) {
      try { resolvedPerms = JSON.parse(updated.permissions) } catch { /* */ }
    }
    if (resolvedPerms.length === 0) {
      const r = (updated.role || 'course_editor') as 'course_editor' | 'content_editor'
      resolvedPerms = ROLE_PRESETS[r] || []
    }

    return NextResponse.json({ success: true, data: { ...updated, resolvedPermissions: resolvedPerms } })
  } catch (error) {
    console.error('Failed to update sub-admin:', error)
    return NextResponse.json({ success: false, error: 'Failed to update sub-admin' }, { status: 500 })
  }
}

// DELETE /api/admin/sub-admins/[id] - Delete sub-admin
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = checkAuth(request)
  if (!auth) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }
  if (!hasPermission(auth, 'sub_admins')) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { id } = await params

    const existing = await db.subAdmin.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Sub-admin not found' }, { status: 404 })
    }

    await db.subAdmin.delete({ where: { id } })

    return NextResponse.json({ success: true, message: 'Sub-admin deleted' })
  } catch (error) {
    console.error('Failed to delete sub-admin:', error)
    return NextResponse.json({ success: false, error: 'Failed to delete sub-admin' }, { status: 500 })
  }
}
