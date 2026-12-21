import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission } from '@/lib/admin-auth'
import { generateTOTP } from '@/lib/totp'

// POST /api/admin/2fa/verify - Verify and enable 2FA
export async function POST(request: NextRequest) {
  const auth = checkAuth(request)
  if (!auth) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
  }
  if (!hasPermission(auth, '2fa')) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await request.json()
    const { code } = body

    if (!code) {
      return NextResponse.json(
        { success: false, error: 'Code is required' },
        { status: 400 }
      )
    }

    const admin = await db.admin.findFirst()
    if (!admin) {
      return NextResponse.json({ success: false, error: 'Admin not found' }, { status: 404 })
    }

    if (!admin.twoFactorSecret) {
      return NextResponse.json(
        { success: false, error: 'No 2FA secret found. Please generate a secret first.' },
        { status: 400 }
      )
    }

    const expectedCode = generateTOTP(admin.twoFactorSecret)

    if (code !== expectedCode) {
      return NextResponse.json(
        { success: false, error: 'Invalid code' },
        { status: 400 }
      )
    }

    await db.admin.update({
      where: { id: admin.id },
      data: { twoFactorEnabled: true },
    })

    return NextResponse.json({
      success: true,
      message: '2FA enabled successfully',
    })
  } catch (error) {
    console.error('Failed to verify 2FA:', error)
    return NextResponse.json({ success: false, error: 'Failed to verify 2FA' }, { status: 500 })
  }
}
