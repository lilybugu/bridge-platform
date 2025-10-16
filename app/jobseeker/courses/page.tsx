import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getMyCourses } from '@/lib/actions/learning'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  BookOpen,
  Video,
  MapPin,
  Clock,
  Award,
  TrendingUp,
  CheckCircle,
  PlayCircle,
} from 'lucide-react'

export default async function MyCoursesPage() {
  const result = await getMyCourses()

  if (result.error) {
    redirect('/login')
  }

  const enrollments = result.enrollments || []

  // 按状态分组
  const inProgress = enrollments.filter(
    (e: any) => e.enrollment_status === 'in_progress'
  )
  const enrolled = enrollments.filter(
    (e: any) => e.enrollment_status === 'enrolled'
  )
  const completed = enrollments.filter(
    (e: any) => e.enrollment_status === 'completed'
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  ← 返回Dashboard
                </Button>
              </Link>
              <div className="h-6 w-px bg-gray-300" />
              <h1 className="text-2xl font-bold text-gray-900">我的课程</h1>
            </div>
            <Link href="/courses">
              <Button className="gap-2 bg-gradient-to-r from-teal-500 to-cyan-600">
                <BookOpen className="h-4 w-4" />
                浏览更多课程
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="container mx-auto px-4 py-8">
        {/* 统计卡片 */}
        <div className="mb-8 grid gap-6 md:grid-cols-3">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">学习中</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {inProgress.length}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                <PlayCircle className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">已报名</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {enrolled.length}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-100">
                <BookOpen className="h-6 w-6 text-teal-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">已完成</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {completed.length}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* 课程列表 */}
        {enrollments.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
              <BookOpen className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              还没有报名课程
            </h3>
            <p className="mb-6 text-sm text-gray-600">
              浏览课程列表，开始您的学习之旅
            </p>
            <Link href="/courses">
              <Button className="gap-2 bg-gradient-to-r from-teal-500 to-cyan-600">
                <BookOpen className="h-4 w-4" />
                浏览课程
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-8">
            {/* 学习中的课程 */}
            {inProgress.length > 0 && (
              <div>
                <h2 className="mb-4 text-xl font-semibold text-gray-900">
                  学习中 ({inProgress.length})
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {inProgress.map((enrollment: any) => (
                    <CourseCard key={enrollment.id} enrollment={enrollment} />
                  ))}
                </div>
              </div>
            )}

            {/* 已报名的课程 */}
            {enrolled.length > 0 && (
              <div>
                <h2 className="mb-4 text-xl font-semibold text-gray-900">
                  已报名 ({enrolled.length})
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {enrolled.map((enrollment: any) => (
                    <CourseCard key={enrollment.id} enrollment={enrollment} />
                  ))}
                </div>
              </div>
            )}

            {/* 已完成的课程 */}
            {completed.length > 0 && (
              <div>
                <h2 className="mb-4 text-xl font-semibold text-gray-900">
                  已完成 ({completed.length})
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {completed.map((enrollment: any) => (
                    <CourseCard key={enrollment.id} enrollment={enrollment} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function CourseCard({ enrollment }: { enrollment: any }) {
  const course = enrollment.training_courses

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-lg">
      <div className="p-6">
        {/* 课程标题 */}
        <h3 className="mb-2 text-lg font-semibold text-gray-900">
          {course.title}
        </h3>
        {course.title_cn && (
          <p className="mb-3 text-sm text-gray-600">{course.title_cn}</p>
        )}

        {/* 课程信息 */}
        <div className="mb-4 flex flex-wrap gap-2 text-sm text-gray-600">
          <span className="flex items-center gap-1">
            {course.course_type === 'online' ? (
              <Video className="h-4 w-4" />
            ) : (
              <MapPin className="h-4 w-4" />
            )}
            {course.course_type === 'online'
              ? '线上'
              : course.course_type === 'offline'
              ? '线下'
              : '混合'}
          </span>
          {course.duration_hours && (
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {course.duration_hours}小时
            </span>
          )}
          {course.has_certificate && (
            <span className="flex items-center gap-1">
              <Award className="h-4 w-4" />
              证书
            </span>
          )}
        </div>

        {/* 进度条 */}
        <div className="mb-4">
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="text-gray-600">学习进度</span>
            <span className="font-medium text-teal-600">
              {enrollment.progress_percentage}%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full bg-gradient-to-r from-teal-500 to-cyan-600 transition-all"
              style={{ width: `${enrollment.progress_percentage}%` }}
            />
          </div>
        </div>

        {/* 培训机构 */}
        <p className="mb-4 text-sm text-gray-600">
          {course.trainer_profiles?.organization_name || '未知机构'}
        </p>

        {/* 操作按钮 */}
        <div className="flex gap-2">
          {enrollment.enrollment_status === 'completed' ? (
            <>
              <Link
                href={`/jobseeker/courses/${course.id}/learn`}
                className="flex-1"
              >
                <Button variant="outline" className="w-full" size="sm">
                  查看课程
                </Button>
              </Link>
              {course.has_certificate && (
                <Button
                  className="flex-1 gap-2 bg-gradient-to-r from-teal-500 to-cyan-600"
                  size="sm"
                >
                  <Award className="h-4 w-4" />
                  证书
                </Button>
              )}
            </>
          ) : (
            <Link
              href={`/jobseeker/courses/${course.id}/learn`}
              className="flex-1"
            >
              <Button
                className="w-full gap-2 bg-gradient-to-r from-teal-500 to-cyan-600"
                size="sm"
              >
                <PlayCircle className="h-4 w-4" />
                {enrollment.enrollment_status === 'in_progress'
                  ? '继续学习'
                  : '开始学习'}
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  )
}

