import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission } from '@/lib/admin-auth'

export async function POST(request: NextRequest) {
  try {
    const auth = checkAuth(request)
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    if (!hasPermission(auth, 'content:read')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { lessonId, blocks } = body

    if (!lessonId || !blocks || !Array.isArray(blocks)) {
      return NextResponse.json(
        { error: 'Lesson ID and blocks array are required' },
        { status: 400 }
      )
    }

    // Verify the lesson exists
    const lesson = await db.lesson.findUnique({ where: { id: lessonId } })
    if (!lesson) {
      return NextResponse.json(
        { error: 'Lesson not found' },
        { status: 404 }
      )
    }

    // Delete all existing content for this lesson
    await db.lessonContent.deleteMany({
      where: { lessonId },
    })

    // Create new content blocks
    if (blocks.length > 0) {
      await db.lessonContent.createMany({
        data: blocks.map((block: {
          type: string
          content?: string | null
          heading?: string | null
          code?: string | null
          language?: string | null
          imageUrl?: string | null
          linkUrl?: string | null
          linkText?: string | null
          order?: number | null
        }, index: number) => ({
          lessonId,
          type: block.type || 'text',
          content: block.content ?? null,
          heading: block.heading ?? null,
          code: block.code ?? null,
          language: block.language ?? null,
          imageUrl: block.imageUrl ?? null,
          linkUrl: block.linkUrl ?? null,
          linkText: block.linkText ?? null,
          order: block.order ?? index,
        })),
      })
    }

    // Return the updated content
    const content = await db.lessonContent.findMany({
      where: { lessonId },
      orderBy: { order: 'asc' },
    })

    return NextResponse.json(content)
  } catch (error) {
    console.error('Failed to set lesson content:', error)
    return NextResponse.json(
      { error: 'Failed to set lesson content' },
      { status: 500 }
    )
  }
}
