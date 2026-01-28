import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const posts = await db.post.findMany({
      where: {
        published: true
      },
      include: {
        author: {
          select: {
            name: true,
            email: true
          }
        },
        category: {
          select: {
            id: true,
            nameAr: true
          }
        },
        _count: {
          select: {
            comments: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(posts)
  } catch (error) {
    console.error('Error fetching posts:', error)
    return NextResponse.json(
      { error: 'فشل في جلب المقالات' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { titleAr, excerptAr, coverImage, categoryId, authorId } = body

    if (!titleAr || !authorId) {
      return NextResponse.json(
        { error: 'العنوان ومعرف المؤشر مطلوبان' },
        { status: 400 }
      )
    }

    // Generate slug from title
    const slug = titleAr
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')

    // Get or create author
    let author = await db.user.findFirst()
    if (!author) {
      author = await db.user.create({
        data: {
          email: 'author@blog.com',
          name: 'الكاتب'
        }
      })
    }

    const post = await db.post.create({
      data: {
        titleAr,
        title: titleAr, // English placeholder
        excerptAr,
        excerpt: excerptAr || '', // English placeholder
        contentAr: excerptAr || '', // For demo, using excerpt as content
        content: excerptAr || '', // English placeholder
        coverImage: coverImage || null,
        slug,
        published: true,
        authorId: author.id,
        categoryId: categoryId || null
      },
      include: {
        author: {
          select: {
            name: true,
            email: true
          }
        },
        category: {
          select: {
            id: true,
            nameAr: true
          }
        }
      }
    })

    return NextResponse.json(post, { status: 201 })
  } catch (error) {
    console.error('Error creating post:', error)
    return NextResponse.json(
      { error: 'فشل في إنشاء المقال' },
      { status: 500 }
    )
  }
}
