import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission, ROLE_PRESETS, GranularPermission } from '@/lib/admin-auth'

// GET /api/admin/sub-admins - List all sub-admins
export async function GET(request: NextRequest) {
  const auth = checkAuth(request)
  if (!auth) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }
  if (!hasPermission(auth, 'sub_admins')) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  try {
    const subAdmins = await db.subAdmin.findMany({
      include: { course: { select: { title: true } } },
      orderBy: { createdAt: 'desc' },
    })

    // Resolve permissions for each sub-admin
    const resolved = subAdmins.map(sa => {
      let permissions: string[] | null = null
      if (sa.permissions) {
        try {
          const parsed = JSON.parse(sa.permissions)
          if (Array.isArray(parsed) && parsed.length > 0) permissions = parsed
        } catch { /* fall back */ }
      }
      if (!permissions) {
        const role = sa.role as 'course_editor' | 'content_editor'
        permissions = ROLE_PRESETS[role] || []
      }
      return { ...sa, resolvedPermissions: permissions }
    })

    return NextResponse.json(resolved)
  } catch (error) {
    console.error('Failed to fetch sub-admins:', error)
    return NextResponse.json({ success: false, error: 'Failed to fetch sub-admins' }, { status: 500 })
  }
}

// POST /api/admin/sub-admins - Create sub-admin
export async function POST(request: NextRequest) {
  const auth = checkAuth(request)
  if (!auth) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }
  if (!hasPermission(auth, 'sub_admins')) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await request.json()
    const { username, password, fullName, role, courseId, permissions } = body

    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: 'Username and password are required' },
        { status: 400 }
      )
    }

    if (role && role !== 'course_editor' && role !== 'content_editor') {
      return NextResponse.json(
        { success: false, error: 'Role must be course_editor or content_editor' },
        { status: 400 }
      )
    }

    // Validate permissions array
    const validPermissions: string[] = []
    if (Array.isArray(permissions) && permissions.length > 0) {
      const allValidKeys = new Set<string>()
      for (const group of [
        'courses:create', 'courses:edit', 'courses:delete', 'courses:publish',
        'modules:create', 'modules:edit', 'modules:delete',
        'lessons:create', 'lessons:edit', 'lessons:delete',
        'content:view', 'content:edit',
        'structure:manage', 'lessons:import',
      ]) {
        allValidKeys.add(group)
      }
      for (const p of permissions) {
        if (allValidKeys.has(p)) validPermissions.push(p)
      }
    }

    // Check if username already exists
    const existing = await db.subAdmin.findUnique({ where: { username } })
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Username already exists' },
        { status: 400 }
      )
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

    const subAdmin = await db.subAdmin.create({
      data: {
        username,
        password,
        fullName: fullName || null,
        role: role || 'course_editor',
        courseId: courseId || null,
        permissions: validPermissions.length > 0 ? JSON.stringify(validPermissions) : null,
      },
    })

    return NextResponse.json({ success: true, data: subAdmin }, { status: 201 })
  } catch (error) {
    console.error('Failed to create sub-admin:', error)
    return NextResponse.json({ success: false, error: 'Failed to create sub-admin' }, { status: 500 })
  }
}
