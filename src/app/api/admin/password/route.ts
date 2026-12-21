import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission } from '@/lib/admin-auth'

// PUT /api/admin/password - Change admin password
export async function PUT(request: NextRequest) {
  const auth = checkAuth(request)
  if (!auth) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }
  if (!hasPermission(auth, 'password')) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await request.json()
    const { currentPassword, newPassword } = body

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { success: false, error: 'Current password and new password are required' },
        { status: 400 }
      )
    }

    // Get the first (main) admin
    const admin = await db.admin.findFirst()
    if (!admin) {
      return NextResponse.json({ success: false, error: 'Admin not found' }, { status: 404 })
    }

    // Verify current password
    if (admin.password !== currentPassword) {
      return NextResponse.json(
        { success: false, error: 'Current password is incorrect' },
        { status: 401 }
      )
    }

    // Update password
    await db.admin.update({
      where: { id: admin.id },
      data: { password: newPassword },
    })

    return NextResponse.json({ success: true, message: 'Password updated successfully' })
  } catch (error) {
    console.error('Failed to change password:', error)
    return NextResponse.json({ success: false, error: 'Failed to change password' }, { status: 500 })
  }
}
