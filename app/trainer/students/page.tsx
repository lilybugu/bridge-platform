import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getTrainerProfile, getTrainerStudents } from '@/lib/actions/trainer'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Users, Mail, BookOpen, Award, TrendingUp } from 'lucide-react'

export default async function TrainerStudentsPage() {
  const profileResult = await getTrainerProfile()

  if (profileResult.error) {
    redirect('/login')
  }

  if (profileResult.user?.user_type !== 'trainer') {
    redirect('/dashboard')
  }

  const studentsResult = await getTrainerStudents()
  const enrollments = studentsResult.students || []

  // 统计数据
  const totalStudents = new Set(enrollments.map((e: any) => e.jobseeker_profiles?.user_id)).size
  const activeStudents = enrollments.filter((e: any) => e.enrollment_status === 'in_progress').length
  const completedCourses = enrollments.filter((e: any) => e.enrollment_status === 'completed').length

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/trainer/dashboard">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                返回Dashboard
              </Button>
            </Link>
            <div className="h-6 w-px bg-gray-300" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">学员管理</h1>
              <p className="text-sm text-gray-600">查看所有课程的学员</p>
            </div>
          </div>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="container mx-auto px-4 py-8">
        {/* 统计信息 */}
        <div className="mb-8 grid gap-6 md:grid-cols-4">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">总学员数</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">{totalStudents}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-100">
                <Users className="h-6 w-6 text-teal-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">学习中</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">{activeStudents}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                <BookOpen className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">已完成课程</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">{completedCourses}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <Award className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">总注册数</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">{enrollments.length}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* 学员列表 */}
        {enrollments.length === 0 ? (
          <Card className="p-12">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                <Users className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="mb-2 text-lg font-medium text-gray-900">还没有学员</h3>
              <p className="text-sm text-gray-600">
                等待学员报名参加您的课程
              </p>
            </div>
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      学员信息
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                      课程
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                      进度
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                      状态
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500">
                      报名时间
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                  {enrollments.map((enrollment: any) => {
                    const profile = enrollment.jobseeker_profiles
                    const user = profile?.users
                    const course = enrollment.training_courses

                    return (
                      <tr key={enrollment.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div>
                            <div className="font-medium text-gray-900">
                              {user?.full_name || '未设置姓名'}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <Mail className="h-3 w-3" />
                              {user?.email}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm">
                            <div className="font-medium text-gray-900">
                              {course?.title || '课程已删除'}
                            </div>
                            {course?.title_cn && (
                              <div className="text-gray-500">{course.title_cn}</div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-sm font-semibold text-gray-900">
                              {enrollment.progress_percentage || 0}%
                            </span>
                            <div className="h-2 w-24 rounded-full bg-gray-200">
                              <div
                                className="h-full rounded-full bg-teal-500"
                                style={{ width: `${enrollment.progress_percentage || 0}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {enrollment.enrollment_status === 'completed' ? (
                            <Badge className="bg-green-100 text-green-700">
                              <Award className="mr-1 h-3 w-3" />
                              已完成
                            </Badge>
                          ) : enrollment.enrollment_status === 'in_progress' ? (
                            <Badge className="bg-blue-100 text-blue-700">
                              学习中
                            </Badge>
                          ) : (
                            <Badge variant="secondary">未开始</Badge>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center text-sm text-gray-500">
                          {new Date(enrollment.enrolled_at).toLocaleDateString('zh-CN')}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}

