import { redirect } from 'next/navigation'
import { getTrainerProfile } from '@/lib/actions/trainer'
import { getCourse } from '@/lib/actions/courses'
import { CourseForm } from '@/components/course-form'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default async function EditCoursePage({
  params,
}: {
  params: { id: string }
}) {
  const profileResult = await getTrainerProfile()

  if (profileResult.error) {
    redirect('/login')
  }

  if (profileResult.user?.user_type !== 'trainer') {
    redirect('/dashboard')
  }

  const courseResult = await getCourse(params.id)

  if (courseResult.error || !courseResult.course) {
    redirect('/trainer/courses')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/trainer/courses">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                返回课程列表
              </Button>
            </Link>
            <div className="h-6 w-px bg-gray-300" />
            <h1 className="text-2xl font-bold text-gray-900">编辑课程</h1>
          </div>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-4xl">
          <CourseForm mode="edit" course={courseResult.course} />
        </div>
      </div>
    </div>
  )
}

