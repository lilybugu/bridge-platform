import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getTrainerProfile, getTrainerStats, getTrainerCourses } from '@/lib/actions/trainer'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { TrainerLogoutButton } from '@/components/trainer-logout-button'
import {
  BookOpen,
  Users,
  Award,
  TrendingUp,
  Plus,
  Settings,
  Building2,
  GraduationCap,
  BarChart3,
} from 'lucide-react'

export default async function TrainerDashboardPage() {
  const profileResult = await getTrainerProfile()

  if (profileResult.error) {
    redirect('/login')
  }

  // 检查用户类型
  if (profileResult.user?.user_type !== 'trainer') {
    redirect('/dashboard')
  }

  // 获取统计数据
  const statsResult = await getTrainerStats()
  const coursesResult = await getTrainerCourses()

  const stats = statsResult.stats || {
    totalCourses: 0,
    activeCourses: 0,
    totalStudents: 0,
    certificatesIssued: 0,
  }

  const courses = coursesResult.courses || []

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部横幅 */}
      <div className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                  <Building2 className="h-8 w-8" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold">
                    {profileResult.profile?.organization_name || '培训机构'}
                  </h1>
                  <p className="mt-1 text-teal-100">
                    {profileResult.user?.email}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <Link href="/trainer/profile">
                <Button variant="secondary" className="gap-2">
                  <Settings className="h-4 w-4" />
                  编辑资料
                </Button>
              </Link>
              <Link href="/trainer/courses/new">
                <Button className="gap-2 bg-white text-teal-600 hover:bg-gray-100">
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
        <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">总课程数</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {stats.totalCourses}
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
                <p className="text-sm font-medium text-gray-600">活跃课程</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {stats.activeCourses}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-100">
                <TrendingUp className="h-6 w-6 text-cyan-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">总学员数</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {stats.totalStudents}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">已颁发证书</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {stats.certificatesIssued}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
                <Award className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* 课程列表 */}
        <Card className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">我的课程</h2>
            <Link href="/trainer/courses">
              <Button variant="outline" size="sm">
                查看全部
              </Button>
            </Link>
          </div>

          {courses.length === 0 ? (
            <div className="py-12 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                <GraduationCap className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="mb-2 text-lg font-medium text-gray-900">
                还没有课程
              </h3>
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
          ) : (
            <div className="space-y-4">
              {courses.slice(0, 5).map((course) => (
                <div
                  key={course.id}
                  className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-medium text-gray-900">{course.title}</h3>
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          course.status === 'active'
                            ? 'bg-green-100 text-green-700'
                            : course.status === 'draft'
                            ? 'bg-gray-100 text-gray-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {course.status === 'active'
                          ? '活跃'
                          : course.status === 'draft'
                          ? '草稿'
                          : '已关闭'}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <BookOpen className="h-4 w-4" />
                        {course.course_type === 'online'
                          ? '线上课程'
                          : course.course_type === 'offline'
                          ? '线下课程'
                          : '混合课程'}
                      </span>
                      {course.duration_hours && (
                        <span>{course.duration_hours} 小时</span>
                      )}
                      {course.current_participants > 0 && (
                        <span className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {course.current_participants} 学员
                        </span>
                      )}
                    </div>
                  </div>
                  <Link href={`/trainer/courses/${course.id}/edit`}>
                    <Button variant="outline" size="sm">
                      管理
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* 快速操作 */}
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <Card className="p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-teal-100">
              <BookOpen className="h-6 w-6 text-teal-600" />
            </div>
            <h3 className="mb-2 font-semibold text-gray-900">课程管理</h3>
            <p className="mb-4 text-sm text-gray-600">
              创建、编辑和管理您的培训课程
            </p>
            <Link href="/trainer/courses">
              <Button variant="outline" size="sm" className="w-full">
                进入课程管理
              </Button>
            </Link>
          </Card>

          <Card className="p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
              <Users className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="mb-2 font-semibold text-gray-900">学员管理</h3>
            <p className="mb-4 text-sm text-gray-600">
              查看学员列表、学习进度和成绩
            </p>
            <Link href="/trainer/students">
              <Button variant="outline" size="sm" className="w-full">
                查看学员
              </Button>
            </Link>
          </Card>

          <Card className="p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
              <BarChart3 className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="mb-2 font-semibold text-gray-900">数据统计</h3>
            <p className="mb-4 text-sm text-gray-600">
              查看课程数据和学员统计
            </p>
            <Link href="/trainer/analytics">
              <Button variant="outline" size="sm" className="w-full">
                查看统计
              </Button>
            </Link>
          </Card>

          {/* 证书管理 - 步骤19已跳过，暂时隐藏 */}
          {/* <Card className="p-6">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
              <Award className="h-6 w-6 text-amber-600" />
            </div>
            <h3 className="mb-2 font-semibold text-gray-900">证书管理</h3>
            <p className="mb-4 text-sm text-gray-600">
              颁发和管理学员的技能认证证书
            </p>
            <Link href="/trainer/certificates">
              <Button variant="outline" size="sm" className="w-full">
                管理证书
              </Button>
            </Link>
          </Card> */}
        </div>
      </div>
    </div>
  )
}

