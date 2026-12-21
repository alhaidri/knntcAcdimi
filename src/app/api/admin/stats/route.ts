import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { checkAuth, hasPermission } from '@/lib/admin-auth'

export async function GET(request: NextRequest) {
  try {
    const auth = checkAuth(request)
    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    if (!hasPermission(auth, 'stats')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [courses, modules, lessons, content, writeups, certifications, projects] = await Promise.all([
      db.course.count(),
      db.courseModule.count(),
      db.lesson.count(),
      db.lessonContent.count(),
      db.writeUp.count(),
      db.certification.count(),
      db.project.count(),
    ])

    return NextResponse.json({
      courses,
      modules,
      lessons,
      content,
      writeups,
      certifications,
      projects,
    })
  } catch (error) {
    console.error('Failed to fetch stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    )
  }
}
