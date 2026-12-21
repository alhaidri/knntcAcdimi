import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const certifications = await db.certification.findMany({
      orderBy: [
        { order: 'asc' },
      ],
    })
    return NextResponse.json(certifications)
  } catch (error) {
    console.error('Failed to fetch certifications:', error)
    return NextResponse.json(
      { error: 'Failed to fetch certifications' },
      { status: 500 }
    )
  }
}
