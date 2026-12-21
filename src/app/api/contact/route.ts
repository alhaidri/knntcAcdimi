import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, message } = body

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Name, email, and message are required' },
        { status: 400 }
      )
    }

    console.log('📩 Contact form submission:')
    console.log(`  Name: ${name}`)
    console.log(`  Email: ${email}`)
    console.log(`  Message: ${message}`)

    return NextResponse.json({ success: true, message: 'Message received successfully' })
  } catch (error) {
    console.error('Failed to process contact form:', error)
    return NextResponse.json(
      { error: 'Failed to process contact form' },
      { status: 500 }
    )
  }
}
