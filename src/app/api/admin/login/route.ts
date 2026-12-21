import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { generateToken, generateTempToken } from '@/lib/admin-auth'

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

    // Ensure an admin user exists (auto-seed if not)
    let admin = await db.admin.findUnique({ where: { username } })
    if (!admin) {
      // Check if any admin exists at all
      const adminCount = await db.admin.count()
      if (adminCount === 0) {
        // Create default admin user
        admin = await db.admin.create({
          data: {
            username: 'admin',
            password: 'admin123',
          },
        })
      }
    }

    // If the requested username doesn't match, try finding admin
    if (!admin) {
      admin = await db.admin.findUnique({ where: { username } })
    }

    if (!admin) {
      return NextResponse.json(
        { success: false, error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    // Plain text comparison (as specified)
    if (admin.password !== password) {
      return NextResponse.json(
        { success: false, error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    // Check if 2FA is enabled
    if (admin.twoFactorEnabled) {
      const tempToken = generateTempToken(admin.id)
      return NextResponse.json({
        success: true,
        requires2FA: true,
        tempToken,
      })
    }

    const token = generateToken()

    return NextResponse.json({ success: true, token })
  } catch (error) {
    console.error('Failed to login:', error)
    return NextResponse.json(
      { success: false, error: 'Login failed' },
      { status: 500 }
    )
  }
}
