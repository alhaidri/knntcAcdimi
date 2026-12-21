import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { generateSubAdminToken, ROLE_PRESETS } from '@/lib/admin-auth'

// POST /api/admin/sub-admins/login - Sub-admin login
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, password } = body

    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: 'Username and password are required' },
        { status: 400 }
      )
    }

    const subAdmin = await db.subAdmin.findUnique({
      where: { username },
      include: { course: { select: { title: true } } },
    })
    if (!subAdmin) {
      return NextResponse.json(
        { success: false, error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    if (subAdmin.password !== password) {
      return NextResponse.json(
        { success: false, error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    // Resolve permissions: use stored granular permissions, or fall back to role preset
    let permissions: string[] | null = null
    if (subAdmin.permissions) {
      try {
        const parsed = JSON.parse(subAdmin.permissions)
        if (Array.isArray(parsed) && parsed.length > 0) {
          permissions = parsed
        }
      } catch {
        // Invalid JSON, fall back to role preset
      }
    }
    if (!permissions) {
      const role = subAdmin.role as 'course_editor' | 'content_editor'
      permissions = ROLE_PRESETS[role] || []
    }

    const token = generateSubAdminToken(
      subAdmin.id,
      subAdmin.role as 'course_editor' | 'content_editor',
      subAdmin.courseId,
      permissions,
    )

    return NextResponse.json({
      success: true,
      token,
      subAdmin: {
        id: subAdmin.id,
        username: subAdmin.username,
        fullName: subAdmin.fullName,
        role: subAdmin.role,
        courseId: subAdmin.courseId,
        courseTitle: subAdmin.course?.title || null,
        permissions,
      },
    })
  } catch (error) {
    console.error('Sub-admin login failed:', error)
    return NextResponse.json(
      { success: false, error: 'Login failed' },
      { status: 500 }
    )
  }
}
