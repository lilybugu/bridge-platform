import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getTrainerProfile } from '@/lib/actions/trainer'
import { getCourse, getCourseStudents } from '@/lib/actions/courses'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ArrowLeft, Users, Mail, Phone, MapPin, Award, Clock } from 'lucide-react'

export default async function CourseStudentsPage({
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
  const studentsResult = await getCourseStudents(params.id)

  if (courseResult.error || !courseResult.course) {
    redirect('/trainer/courses')
  }

  const course = courseResult.course
  const students = studentsResult.students || []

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
            <div>
              <h1 className="text-2xl font-bold text-gray-900">学员管理</h1>
              <p className="text-sm text-gray-600">{course.title}</p>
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
                <p className="mt-2 text-3xl font-bold text-gray-900">{students.length}</p>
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
                <p className="mt-2 text-3xl font-bold text-blue-600">
                  {students.filter((s) => s.enrollment_status === 'in_progress').length}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">已完成</p>
                <p className="mt-2 text-3xl font-bold text-green-600">
                  {students.filter((s) => s.enrollment_status === 'completed').length}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <Award className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">已退出</p>
                <p className="mt-2 text-3xl font-bold text-red-600">
                  {students.filter((s) => s.enrollment_status === 'dropped').length}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                <Users className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* 学员列表 */}
        {students.length === 0 ? (
          <Card className="p-12">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                <Users className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="mb-2 text-lg font-medium text-gray-900">还没有学员</h3>
              <p className="text-sm text-gray-600">
                等待学员报名参加此课程
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {students.map((enrollment: any) => {
              const profile = enrollment.jobseeker_profiles
              const user = profile?.users

              return (
                <Card key={enrollment.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="mb-2 flex items-center gap-3">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {user?.full_name || '未知用户'}
                        </h3>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            enrollment.enrollment_status === 'completed'
                              ? 'bg-green-100 text-green-700'
                              : enrollment.enrollment_status === 'in_progress'
                              ? 'bg-blue-100 text-blue-700'
                              : enrollment.enrollment_status === 'dropped'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {enrollment.enrollment_status === 'completed'
                            ? '已完成'
                            : enrollment.enrollment_status === 'in_progress'
                            ? '学习中'
                            : enrollment.enrollment_status === 'dropped'
                            ? '已退出'
                            : '已报名'}
                        </span>
                      </div>

                      <div className="space-y-2 text-sm text-gray-600">
                        {user?.email && (
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            <span>{user.email}</span>
                          </div>
                        )}

                        {user?.phone && (
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4" />
                            <span>{user.phone}</span>
                          </div>
                        )}

                        {profile?.location && (
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>{profile.location}</span>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex items-center gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">报名时间：</span>
                          <span className="font-medium text-gray-900">
                            {new Date(enrollment.enrolled_at).toLocaleDateString('zh-CN')}
                          </span>
                        </div>

                        {enrollment.progress_percentage !== undefined && (
                          <div>
                            <span className="text-gray-600">学习进度：</span>
                            <span className="font-medium text-teal-600">
                              {enrollment.progress_percentage}%
                            </span>
                          </div>
                        )}

                        {enrollment.final_score !== undefined && (
                          <div>
                            <span className="text-gray-600">最终成绩：</span>
                            <span className="font-medium text-teal-600">
                              {enrollment.final_score}分
                            </span>
                          </div>
                        )}
                      </div>

                      {profile?.skills && profile.skills.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          <span className="text-sm text-gray-600">技能：</span>
                          {profile.skills.slice(0, 5).map((skill: string) => (
                            <span
                              key={skill}
                              className="rounded-full bg-teal-100 px-2 py-1 text-xs text-teal-700"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

