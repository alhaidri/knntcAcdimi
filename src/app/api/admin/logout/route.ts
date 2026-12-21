import { NextRequest, NextResponse } from 'next/server'
import { checkAuth, revokeToken } from '@/lib/admin-auth'

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  const token = authHeader?.replace('Bearer ', '')
  if (!token) return NextResponse.json({ error: 'No token' }, { status: 400 })

  const auth = checkAuth(request)
  if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  revokeToken(token)

  return NextResponse.json({ success: true })
}
