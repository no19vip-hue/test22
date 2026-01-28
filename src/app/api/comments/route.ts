import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const postId = searchParams.get('postId')

    const comments = await db.comment.findMany({
      where: postId ? { postId } : undefined,
      include: {
        author: {
          select: {
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(comments)
  } catch (error) {
    console.error('Error fetching comments:', error)
    return NextResponse.json(
      { error: 'فشل في جلب التعليقات' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, content, postId } = body

    if (!name || !content || !postId) {
      return NextResponse.json(
        { error: 'الاسم والمحتوى ومعرف المقال مطلوبة' },
        { status: 400 }
      )
    }

    const comment = await db.comment.create({
      data: {
        name,
        email,
        content,
        postId
      },
      include: {
        author: {
          select: {
            name: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json(comment, { status: 201 })
  } catch (error) {
    console.error('Error creating comment:', error)
    return NextResponse.json(
      { error: 'فشل في إنشاء التعليق' },
      { status: 500 }
    )
  }
}
