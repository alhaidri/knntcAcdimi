import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission } from '@/lib/admin-auth'

// GET /api/admin/2fa/status - Get 2FA status for main admin
export async function GET(request: NextRequest) {
  const auth = checkAuth(request)
  if (!auth) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }
  if (!hasPermission(auth, '2fa')) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  try {
    const admin = await db.admin.findFirst()
    if (!admin) {
      return NextResponse.json({ success: false, error: 'Admin not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      enabled: admin.twoFactorEnabled,
      secret: admin.twoFactorSecret || undefined,
    })
  } catch (error) {
    console.error('Failed to get 2FA status:', error)
    return NextResponse.json({ success: false, error: 'Failed to get 2FA status' }, { status: 500 })
  }
}
