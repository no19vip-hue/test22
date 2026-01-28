'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Calendar, User, ArrowLeft, MessageCircle, Plus, BookOpen, Home, X, Send } from 'lucide-react'
import Link from 'next/link'

interface Post {
  id: string
  titleAr: string
  excerptAr: string | null
  coverImage: string | null
  createdAt: string
  author: {
    name: string | null
  }
  category: {
    nameAr: string | null
  } | null
  _count: {
    comments: number
  }
}

interface Category {
  id: string
  nameAr: string | null
  _count: {
    posts: number
  }
}

interface Comment {
  id: string
  name: string
  content: string
  email: string | null
  createdAt: string
}

export default function BlogHome() {
  const [posts, setPosts] = useState<Post[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [view, setView] = useState<'home' | 'post' | 'create'>('home')
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [newPost, setNewPost] = useState({ titleAr: '', excerptAr: '', coverImage: '', categoryId: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Comments state
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState({ name: '', email: '', content: '' })
  const [isSubmittingComment, setIsSubmittingComment] = useState(false)

  useEffect(() => {
    fetchPosts()
    fetchCategories()
  }, [])

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/posts')
      const data = await response.json()
      setPosts(data)
    } catch (error) {
      console.error('Error fetching posts:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories')
      const data = await response.json()
      setCategories(data)
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const fetchComments = async (postId: string) => {
    try {
      const response = await fetch(`/api/comments?postId=${postId}`)
      const data = await response.json()
      setComments(data)
    } catch (error) {
      console.error('Error fetching comments:', error)
    }
  }

  const filteredPosts = posts.filter(post => {
    const matchesSearch = searchQuery === '' ||
      post.titleAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (post.excerptAr && post.excerptAr.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesCategory = !selectedCategory || post.category?.id === selectedCategory
    return matchesSearch && matchesCategory
  })

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newPost,
          authorId: 'default'
        })
      })

      if (response.ok) {
        await fetchPosts()
        setIsCreateDialogOpen(false)
        setNewPost({ titleAr: '', excerptAr: '', coverImage: '', categoryId: '' })
      }
    } catch (error) {
      console.error('Error creating post:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCreateCategory = async () => {
    const categoryName = prompt('أدخل اسم التصنيف الجديد:')
    if (!categoryName) return

    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nameAr: categoryName })
      })

      if (response.ok) {
        await fetchCategories()
      }
    } catch (error) {
      console.error('Error creating category:', error)
    }
  }

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPost) return

    setIsSubmittingComment(true)

    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newComment,
          postId: selectedPost.id
        })
      })

      if (response.ok) {
        await fetchComments(selectedPost.id)
        setNewComment({ name: '', email: '', content: '' })
      }
    } catch (error) {
      console.error('Error creating comment:', error)
    } finally {
      setIsSubmittingComment(false)
    }
  }

  // View: Post Details with Comments
  if (view === 'post' && selectedPost) {
    useEffect(() => {
      fetchComments(selectedPost.id)
    }, [selectedPost.id])

    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100">
        <Header />

        <main className="flex-1">
          <article className="max-w-4xl mx-auto px-4 py-8">
            <Button
              variant="ghost"
              onClick={() => setView('home')}
              className="mb-6"
            >
              <ArrowLeft className="ml-2 h-4 w-4" />
              العودة للرئيسية
            </Button>

            {selectedPost.coverImage && (
              <img
                src={selectedPost.coverImage}
                alt={selectedPost.titleAr}
                className="w-full h-64 md:h-96 object-cover rounded-lg mb-8 shadow-lg"
              />
            )}

            <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
              {selectedPost.category && (
                <Badge variant="secondary" className="mb-4">
                  {selectedPost.category.nameAr}
                </Badge>
              )}

              <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
                {selectedPost.titleAr}
              </h1>

              <div className="flex items-center gap-6 text-sm text-gray-600 mb-8 pb-6 border-b">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span>{selectedPost.author.name || 'مجهول'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>{formatDate(selectedPost.createdAt)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  <span>{comments.length} تعليق</span>
                </div>
              </div>

              <div className="prose prose-lg max-w-none">
                <div className="text-gray-800 leading-relaxed whitespace-pre-line">
                  {selectedPost.excerptAr || 'محتوى المقال...'}
                </div>
              </div>
            </div>

            {/* Comments Section */}
            <div className="bg-white rounded-lg shadow-lg p-8">
              <h2 className="text-2xl font-bold mb-6">التعليقات ({comments.length})</h2>

              {/* Comment Form */}
              <form onSubmit={handleSubmitComment} className="mb-8 pb-8 border-b">
                <h3 className="text-lg font-semibold mb-4">أضف تعليقك</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="comment-name">الاسم *</Label>
                      <Input
                        id="comment-name"
                        value={newComment.name}
                        onChange={(e) => setNewComment({ ...newComment, name: e.target.value })}
                        required
                        className="text-right"
                      />
                    </div>
                    <div>
                      <Label htmlFor="comment-email">البريد الإلكتروني</Label>
                      <Input
                        id="comment-email"
                        type="email"
                        value={newComment.email}
                        onChange={(e) => setNewComment({ ...newComment, email: e.target.value })}
                        className="text-right"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="comment-content">التعليق *</Label>
                    <Textarea
                      id="comment-content"
                      value={newComment.content}
                      onChange={(e) => setNewComment({ ...newComment, content: e.target.value })}
                      required
                      rows={4}
                      className="text-right"
                    />
                  </div>
                  <Button type="submit" disabled={isSubmittingComment}>
                    {isSubmittingComment ? 'جاري الإرسال...' : 'إرسال التعليق'}
                    <Send className="mr-2 h-4 w-4" />
                  </Button>
                </div>
              </form>

              {/* Comments List */}
              <div className="space-y-6">
                {comments.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">لا توجد تعليقات بعد. كن أول من يعلق!</p>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="border-b pb-6">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold">{comment.name}</h4>
                          <p className="text-sm text-gray-500">{formatDate(comment.createdAt)}</p>
                        </div>
                      </div>
                      <p className="text-gray-700 leading-relaxed">{comment.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </article>
        </main>

        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              مدونتي الشخصية
            </h1>
            <p className="text-xl md:text-2xl opacity-90 mb-8">
              شارك أفكارك وقصصك مع العالم
            </p>
            <Button
              size="lg"
              className="bg-white text-purple-600 hover:bg-gray-100"
              onClick={() => document.getElementById('posts')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <BookOpen className="ml-2 h-5 w-5" />
              اقرأ المقالات
            </Button>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Main Content */}
            <div className="flex-1">
              {/* Search Bar */}
              <div className="mb-8">
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <Input
                    type="text"
                    placeholder="ابحث عن مقال..."
                    className="pr-10 text-right"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {/* Posts Grid */}
              <div id="posts" className="space-y-6">
                {loading ? (
                  <div className="text-center py-12">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-purple-600 border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" />
                    <p className="mt-4 text-gray-600">جاري تحميل المقالات...</p>
                  </div>
                ) : filteredPosts.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-lg shadow">
                    <BookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">
                      لا توجد مقالات
                    </h3>
                    <p className="text-gray-500">
                      {searchQuery || selectedCategory
                        ? 'لم يتم العثور على نتائج'
                        : 'ابدأ بكتابة أول مقال'}
                    </p>
                  </div>
                ) : (
                  filteredPosts.map((post) => (
                    <Card
                      key={post.id}
                      className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => {
                        setSelectedPost(post)
                        setView('post')
                      }}
                    >
                      {post.coverImage && (
                        <div className="relative h-48 md:h-64 overflow-hidden">
                          <img
                            src={post.coverImage}
                            alt={post.titleAr}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <CardHeader>
                        <div className="flex items-center gap-2 mb-2">
                          {post.category && (
                            <Badge variant="secondary">
                              {post.category.nameAr}
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="text-xl md:text-2xl line-clamp-2">
                          {post.titleAr}
                        </CardTitle>
                        <CardDescription className="text-base line-clamp-3">
                          {post.excerptAr || 'بدون وصف...'}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1">
                              <User className="h-4 w-4" />
                              <span>{post.author.name || 'مجهول'}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              <span>{formatDate(post.createdAt)}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <MessageCircle className="h-4 w-4" />
                            <span>{post._count.comments}</span>
                          </div>
                        </div>
                      </CardContent>
                      <CardFooter>
                        <Button variant="outline" className="w-full">
                          اقرأ المزيد
                        </Button>
                      </CardFooter>
                    </Card>
                  ))
                )}
              </div>
            </div>

            {/* Sidebar */}
            <aside className="w-full lg:w-80 space-y-6">
              {/* Create Post Card */}
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Card className="cursor-pointer hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Plus className="h-5 w-5" />
                        إنشاء مقال جديد
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600 mb-4">
                        شارك أفكارك ومعرفتك مع القراء
                      </p>
                      <Button className="w-full">إنشاء مقال</Button>
                    </CardContent>
                  </Card>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>إنشاء مقال جديد</DialogTitle>
                    <DialogDescription>
                      املأ النموذج أدناه لإضافة مقال جديد إلى مدونتك
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreatePost}>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="title">عنوان المقال *</Label>
                        <Input
                          id="title"
                          value={newPost.titleAr}
                          onChange={(e) => setNewPost({ ...newPost, titleAr: e.target.value })}
                          required
                          className="text-right"
                          placeholder="أدخل عنوان المقال"
                        />
                      </div>
                      <div>
                        <Label htmlFor="excerpt">ملخص المقال *</Label>
                        <Textarea
                          id="excerpt"
                          value={newPost.excerptAr}
                          onChange={(e) => setNewPost({ ...newPost, excerptAr: e.target.value })}
                          required
                          rows={4}
                          className="text-right"
                          placeholder="اكتب ملخص المقال"
                        />
                      </div>
                      <div>
                        <Label htmlFor="cover">رابط الصورة</Label>
                        <Input
                          id="cover"
                          type="url"
                          value={newPost.coverImage}
                          onChange={(e) => setNewPost({ ...newPost, coverImage: e.target.value })}
                          className="text-right"
                          placeholder="https://example.com/image.jpg"
                        />
                      </div>
                      <div>
                        <Label htmlFor="category">التصنيف</Label>
                        <Select
                          value={newPost.categoryId}
                          onValueChange={(value) => setNewPost({ ...newPost, categoryId: value })}
                        >
                          <SelectTrigger className="text-right">
                            <SelectValue placeholder="اختر تصنيف" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((category) => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.nameAr}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter className="mt-6">
                      <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'جاري الإنشاء...' : 'إنشاء المقال'}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>

              {/* Categories */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>التصنيفات</CardTitle>
                  <Button variant="ghost" size="sm" onClick={handleCreateCategory}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Button
                      variant={selectedCategory === null ? 'default' : 'ghost'}
                      className="w-full justify-between"
                      onClick={() => setSelectedCategory(null)}
                    >
                      <span>جميع المقالات</span>
                      <Badge variant="secondary">{posts.length}</Badge>
                    </Button>
                    {categories.map((category) => (
                      <Button
                        key={category.id}
                        variant={selectedCategory === category.id ? 'default' : 'ghost'}
                        className="w-full justify-between"
                        onClick={() => setSelectedCategory(category.id)}
                      >
                        <span>{category.nameAr || category.id}</span>
                        <Badge variant="secondary">{category._count.posts}</Badge>
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* About Author */}
              <Card>
                <CardHeader>
                  <CardTitle>عن الكاتب</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-2xl font-bold">
                      ك
                    </div>
                    <h3 className="font-semibold mb-2">الكاتب</h3>
                    <p className="text-sm text-gray-600">
                      شغوف بكتابة المقالات ومشاركة الأفكار والمعرفة مع العالم
                    </p>
                  </div>
                </CardContent>
              </Card>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

function Header() {
  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <nav className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            مدونتي
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost">
                <Home className="ml-2 h-4 w-4" />
                الرئيسية
              </Button>
            </Link>
          </div>
        </div>
      </nav>
    </header>
  )
}

function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center">
          <h3 className="text-2xl font-bold mb-4">مدونتي الشخصية</h3>
          <p className="text-gray-400 mb-4">
            شارك أفكارك وقصصك مع العالم
          </p>
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} جميع الحقوق محفوظة
          </p>
        </div>
      </div>
    </footer>
  )
}
