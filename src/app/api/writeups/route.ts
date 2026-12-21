import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const writeups = await db.writeUp.findMany({
      orderBy: [
        { order: 'asc' },
        { createdAt: 'desc' },
      ],
    })
    return NextResponse.json(writeups)
  } catch (error) {
    console.error('Failed to fetch writeups:', error)
    return NextResponse.json(
      { error: 'Failed to fetch writeups' },
      { status: 500 }
    )
  }
}
