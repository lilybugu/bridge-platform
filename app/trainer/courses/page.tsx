import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getTrainerProfile, getTrainerCourses } from '@/lib/actions/trainer'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  BookOpen,
  Plus,
  Users,
  Clock,
  MapPin,
  Video,
  Edit,
  Eye,
  GraduationCap,
} from 'lucide-react'
import { TrainerLogoutButton } from '@/components/trainer-logout-button'

export default async function TrainerCoursesPage() {
  const profileResult = await getTrainerProfile()

  if (profileResult.error) {
    redirect('/login')
  }

  if (profileResult.user?.user_type !== 'trainer') {
    redirect('/dashboard')
  }

  const coursesResult = await getTrainerCourses()
  const courses = coursesResult.courses || []

  // 统计数据
  const stats = {
    total: courses.length,
    active: courses.filter((c) => c.status === 'active').length,
    draft: courses.filter((c) => c.status === 'draft').length,
    inactive: courses.filter((c) => c.status === 'inactive').length,
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/trainer/dashboard">
                <Button variant="ghost" size="sm">
                  ← 返回Dashboard
                </Button>
              </Link>
              <div className="h-6 w-px bg-gray-300" />
              <h1 className="text-2xl font-bold text-gray-900">课程管理</h1>
            </div>
            <div className="flex gap-3">
              <Link href="/trainer/courses/new">
                <Button className="gap-2 bg-gradient-to-r from-teal-500 to-cyan-600">
                  <Plus className="h-4 w-4" />
                  创建课程
                </Button>
              </Link>
              <TrainerLogoutButton />
            </div>
          </div>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="container mx-auto px-4 py-8">
        {/* 统计卡片 */}
        <div className="mb-8 grid gap-6 md:grid-cols-4">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">总课程数</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-100">
                <BookOpen className="h-6 w-6 text-teal-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">已发布</p>
                <p className="mt-2 text-3xl font-bold text-green-600">{stats.active}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <Eye className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">草稿</p>
                <p className="mt-2 text-3xl font-bold text-gray-600">{stats.draft}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                <Edit className="h-6 w-6 text-gray-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">已下架</p>
                <p className="mt-2 text-3xl font-bold text-red-600">{stats.inactive}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                <BookOpen className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* 课程列表 */}
        {courses.length === 0 ? (
          <Card className="p-12">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                <GraduationCap className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="mb-2 text-lg font-medium text-gray-900">还没有课程</h3>
              <p className="mb-6 text-sm text-gray-600">
                创建您的第一个培训课程，开始招收学员
              </p>
              <Link href="/trainer/courses/new">
                <Button className="gap-2 bg-gradient-to-r from-teal-500 to-cyan-600">
                  <Plus className="h-4 w-4" />
                  创建课程
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {courses.map((course) => (
              <Card key={course.id} className="p-6 transition-shadow hover:shadow-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="mb-2 flex items-center gap-3">
                      <h3 className="text-xl font-semibold text-gray-900">
                        {course.title}
                      </h3>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          course.status === 'active'
                            ? 'bg-green-100 text-green-700'
                            : course.status === 'draft'
                            ? 'bg-gray-100 text-gray-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {course.status === 'active'
                          ? '已发布'
                          : course.status === 'draft'
                          ? '草稿'
                          : '已下架'}
                      </span>
                    </div>

                    {course.title_cn && (
                      <p className="mb-2 text-sm text-gray-600">{course.title_cn}</p>
                    )}

                    <p className="mb-4 text-sm text-gray-700 line-clamp-2">
                      {course.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        {course.course_type === 'online' ? (
                          <Video className="h-4 w-4" />
                        ) : (
                          <MapPin className="h-4 w-4" />
                        )}
                        <span>
                          {course.course_type === 'online'
                            ? '线上课程'
                            : course.course_type === 'offline'
                            ? '线下课程'
                            : '混合课程'}
                        </span>
                      </div>

                      {course.duration_hours && (
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          <span>{course.duration_hours} 小时</span>
                        </div>
                      )}

                      {course.current_participants !== undefined && (
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          <span>
                            {course.current_participants}
                            {course.max_participants && `/${course.max_participants}`} 学员
                          </span>
                        </div>
                      )}

                      {course.price !== undefined && (
                        <div className="font-medium text-teal-600">
                          {course.price === 0
                            ? '免费'
                            : `${course.currency} ${course.price.toFixed(2)}`}
                        </div>
                      )}
                    </div>

                    {course.target_skills && course.target_skills.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {course.target_skills.slice(0, 5).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full bg-teal-100 px-2 py-1 text-xs text-teal-700"
                          >
                            {skill}
                          </span>
                        ))}
                        {course.target_skills.length > 5 && (
                          <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
                            +{course.target_skills.length - 5} 更多
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="ml-4 flex flex-col gap-2">
                    <Link href={`/trainer/courses/${course.id}/edit`}>
                      <Button variant="outline" size="sm" className="w-full gap-2">
                        <Edit className="h-4 w-4" />
                        编辑
                      </Button>
                    </Link>
                    <Link href={`/trainer/courses/${course.id}/students`}>
                      <Button variant="outline" size="sm" className="w-full gap-2">
                        <Users className="h-4 w-4" />
                        学员
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

