import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { generateToken, verifyTempToken } from '@/lib/admin-auth'
import { generateTOTP } from '@/lib/totp'

// POST /api/admin/2fa/verify-login - Verify 2FA during login
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { tempToken, code } = body

    if (!tempToken || !code) {
      return NextResponse.json(
        { success: false, error: 'tempToken and code are required' },
        { status: 400 }
      )
    }

    // Verify temp token and get adminId
    const adminId = verifyTempToken(tempToken)
    if (!adminId) {
      return NextResponse.json(
        { success: false, error: 'Invalid or expired temporary token' },
        { status: 401 }
      )
    }

    // Get admin with secret
    const admin = await db.admin.findUnique({ where: { id: adminId } })
    if (!admin || !admin.twoFactorSecret) {
      return NextResponse.json(
        { success: false, error: 'Admin or 2FA secret not found' },
        { status: 401 }
      )
    }

    // Verify TOTP code
    const expectedCode = generateTOTP(admin.twoFactorSecret)
    if (code !== expectedCode) {
      return NextResponse.json(
        { success: false, error: 'Invalid code' },
        { status: 400 }
      )
    }

    // Generate real token
    const token = generateToken()

    return NextResponse.json({ success: true, token })
  } catch (error) {
    console.error('Failed to verify 2FA login:', error)
    return NextResponse.json(
      { success: false, error: '2FA verification failed' },
      { status: 500 }
    )
  }
}
