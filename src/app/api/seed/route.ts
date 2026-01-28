import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST() {
  try {
    // Create or get user
    let user = await db.user.findFirst()
    if (!user) {
      user = await db.user.create({
        data: {
          email: 'author@blog.com',
          name: 'الكاتب'
        }
      })
    }

    // Create categories
    const techCategory = await db.category.upsert({
      where: { slug: 'tech' },
      update: {},
      create: {
        name: 'Technology',
        nameAr: 'التكنولوجيا',
        slug: 'tech'
      }
    })

    const lifeCategory = await db.category.upsert({
      where: { slug: 'life' },
      update: {},
      create: {
        name: 'Lifestyle',
        nameAr: 'أسلوب الحياة',
        slug: 'life'
      }
    })

    const travelCategory = await db.category.upsert({
      where: { slug: 'travel' },
      update: {},
      create: {
        name: 'Travel',
        nameAr: 'السفر',
        slug: 'travel'
      }
    })

    // Create sample posts
    const samplePosts = [
      {
        titleAr: 'مقدمة في برمجة الويب الحديثة',
        title: 'Introduction to Modern Web Development',
        excerptAr: 'تتطور تقنيات الويب باستمرار، وفي هذا المقال سنتعرف على أحدث التقنيات والأدوات التي يحتاجها المطورون لبناء تطبيقات ويب عصرية. سنتناول React و Next.js وغيرها من الأطر العملية.',
        excerpt: 'Web development technologies are constantly evolving...',
        contentAr: 'تتطور تقنيات الويب باستمرار، وفي هذا المقال سنتعرف على أحدث التقنيات والأدوات التي يحتاجها المطورون لبناء تطبيقات ويب عصرية.\n\n## إطار عمل React\nReact هو مكتبة JavaScript مفتوحة المصدر لبناء واجهات المستخدم، وهي واحدة من أكثر المكتبات شعبية في العالم.\n\n## Next.js\nNext.js هو إطار عمل مبني على React يوفر ميزات إضافية مثل العرض من جانب الخادم والتوجيه.',
        content: 'Web development technologies are constantly evolving...',
        slug: 'intro-modern-web-dev',
        coverImage: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800',
        categoryId: techCategory.id
      },
      {
        titleAr: 'أفضل الممارسات للحياة اليومية',
        title: 'Best Practices for Daily Life',
        excerptAr: 'في هذا المقال، سنتعرف على أفضل الممارسات التي يمكن أن تساعدك على تحسين جودة حياتك اليومية وزيادة إنتاجيتك وسعادتك.',
        excerpt: 'In this article, we will explore best practices...',
        contentAr: 'في هذا المقال، سنتعرف على أفضل الممارسات التي يمكن أن تساعدك على تحسين جودة حياتك اليومية.\n\n## النوم الجيد\nالحصول على قسط كافٍ من النوم ضروري للصحة والإنتاجية.\n\n## التمارين الرياضية\nممارسة الرياضة بانتظام تحسن الصحة الجسدية والعقلية.',
        content: 'In this article, we will explore best practices...',
        slug: 'best-practices-daily-life',
        coverImage: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800',
        categoryId: lifeCategory.id
      },
      {
        titleAr: 'رحلتي إلى باريس: نصائح للمسافرين',
        title: 'My Journey to Paris: Tips for Travelers',
        excerptAr: 'شاركت تجربتي في السفر إلى باريس، العاصمة الفرنسية الرائعة. سأشارك معكم النصائح والمعلومات المفيدة لكل من يخطط لزيارة هذه المدينة الساحرة.',
        excerpt: 'I share my experience traveling to Paris...',
        contentAr: 'شاركت تجربتي في السفر إلى باريس، العاصمة الفرنسية الرائعة.\n\n## أفضل الأوقات للزيارة\nأفضل وقت لزيارة باريس هو في الربيع والخريف.\n\n## الأماكن السياحية\nلا تفوت زيارة برج إيفيل ومتحف اللوفر.',
        content: 'I share my experience traveling to Paris...',
        slug: 'journey-to-paris',
        coverImage: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800',
        categoryId: travelCategory.id
      },
      {
        titleAr: 'كيف تبدأ في تعلم البرمجة',
        title: 'How to Start Learning Programming',
        excerptAr: 'تعلم البرمجة مهارة قيمة في العصر الحديث. في هذا المقال، سأشارك معكم الخطوات العملية للبدء في رحلة تعلم البرمجة.',
        excerpt: 'Learning programming is a valuable skill...',
        contentAr: 'تعلم البرمجة مهارة قيمة في العصر الحديث.\n\n## اختر لغة البرمجة المناسبة\nابدأ بلغة سهلة مثل Python أو JavaScript.\n\n## التدريب العملي\nأهم شيء هو التدريب العملي المستمر.',
        content: 'Learning programming is a valuable skill...',
        slug: 'how-to-start-programming',
        coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800',
        categoryId: techCategory.id
      },
      {
        titleAr: 'أسرار الإبداع والابتكار',
        title: 'Secrets of Creativity and Innovation',
        excerptAr: 'الإبداع مهارة يمكن تنميتها وتطويرها. سنتعرف في هذا المقال على الاستراتيجيات والتقنيات التي تساعد على زيادة الإبداع.',
        excerpt: 'Creativity is a skill that can be developed...',
        contentAr: 'الإبداع مهارة يمكن تنميتها وتطويرها.\n\n## مارس التفكير الحر\nخصص وقتاً يومياً للتفكير دون قيود.\n\n## تعلم من الآخرين\nاقرأ وتعلم من تجارب المبدعين.',
        content: 'Creativity is a skill that can be developed...',
        slug: 'secrets-of-creativity',
        coverImage: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800',
        categoryId: lifeCategory.id
      }
    ]

    // Create posts
    for (const postData of samplePosts) {
      await db.post.upsert({
        where: { slug: postData.slug },
        update: {},
        create: {
          ...postData,
          authorId: user.id,
          published: true
        }
      })
    }

    // Create some sample comments
    const firstPost = await db.post.findFirst({
      where: { slug: 'intro-modern-web-dev' }
    })

    if (firstPost) {
      await db.comment.create({
        data: {
          name: 'أحمد محمد',
          content: 'مقال رائع ومفيد جداً! شكراً على المشاركة.',
          postId: firstPost.id
        }
      })

      await db.comment.create({
        data: {
          name: 'سارة علي',
          email: 'sara@example.com',
          content: 'أود أن أرى المزيد من المقالات عن Next.js.',
          postId: firstPost.id
        }
      })
    }

    return NextResponse.json({
      message: 'تم إنشاء البيانات التجريبية بنجاح',
      postsCreated: samplePosts.length
    })
  } catch (error) {
    console.error('Error seeding database:', error)
    return NextResponse.json(
      { error: 'فشل في إنشاء البيانات التجريبية' },
      { status: 500 }
    )
  }
}
