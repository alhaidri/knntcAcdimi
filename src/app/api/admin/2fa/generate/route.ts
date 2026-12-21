import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission } from '@/lib/admin-auth'
import { createHmac, randomBytes } from 'crypto'

// POST /api/admin/2fa/generate - Generate new 2FA secret
export async function POST(request: NextRequest) {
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

    // Generate a random 32-char hex string as secret
    const secret = randomBytes(16).toString('hex')

    await db.admin.update({
      where: { id: admin.id },
      data: {
        twoFactorSecret: secret,
        twoFactorEnabled: false,
      },
    })

    return NextResponse.json({
      success: true,
      secret,
      message: 'Secret generated. Please verify a code to enable 2FA.',
    })
  } catch (error) {
    console.error('Failed to generate 2FA secret:', error)
    return NextResponse.json({ success: false, error: 'Failed to generate 2FA secret' }, { status: 500 })
  }
}
