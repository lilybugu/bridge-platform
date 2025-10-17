import Link from 'next/link'
import { getPublicCourses } from '@/lib/actions/course-browse'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  BookOpen,
  Video,
  MapPin,
  Clock,
  Users,
  GraduationCap,
  DollarSign,
  ArrowLeft,
} from 'lucide-react'
import { CourseFilters } from '@/components/course-filters'
import { getCurrentUser } from '@/lib/actions/auth'

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  // 获取当前用户（如果已登录）
  const user = await getCurrentUser()

  // Await searchParams (Next.js 15 requirement)
  const params = await searchParams

  // 解析搜索参数
  const filters = {
    search: params.search as string | undefined,
    courseType: params.type as 'online' | 'offline' | 'hybrid' | undefined,
    difficultyLevel: params.difficulty as
      | 'beginner'
      | 'intermediate'
      | 'advanced'
      | undefined,
    skills: params.skills
      ? Array.isArray(params.skills)
        ? params.skills
        : [params.skills]
      : undefined,
  }

  const coursesResult = await getPublicCourses(filters)
  const courses = coursesResult.courses || []

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部横幅 */}
      <div className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white">
        <div className="container mx-auto px-4 py-12">
          {/* 返回按钮 */}
          {user && (
            <div className="mb-4">
              <Link href="/dashboard">
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2 text-white hover:bg-white/20 hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" />
                  返回Dashboard
                </Button>
              </Link>
            </div>
          )}
          <h1 className="mb-4 text-4xl font-bold">培训课程</h1>
          <p className="text-lg text-white/90">
            提升技能，获得认证，找到更好的工作机会
          </p>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-4">
          {/* 左侧过滤器 */}
          <div className="lg:col-span-1">
            <CourseFilters />
          </div>

          {/* 右侧课程列表 */}
          <div className="lg:col-span-3">
            {/* 结果统计 */}
            <div className="mb-6 flex items-center justify-between">
              <p className="text-gray-600">
                找到 <span className="font-semibold text-gray-900">{courses.length}</span> 个课程
              </p>
            </div>

            {/* 课程列表 */}
            {courses.length === 0 ? (
              <Card className="p-12">
                <div className="text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                    <GraduationCap className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="mb-2 text-lg font-medium text-gray-900">没有找到课程</h3>
                  <p className="text-sm text-gray-600">
                    尝试调整搜索条件或清除过滤器
                  </p>
                </div>
              </Card>
            ) : (
              <div className="space-y-6">
                {courses.map((course: any) => {
                  const trainer = course.trainer_profiles

                  return (
                    <Card key={course.id} className="overflow-hidden transition-shadow hover:shadow-lg">
                      <div className="p-6">
                        <div className="mb-4 flex items-start justify-between">
                          <div className="flex-1">
                            <Link href={`/courses/${course.id}`}>
                              <h3 className="mb-2 text-2xl font-semibold text-gray-900 hover:text-teal-600">
                                {course.title}
                              </h3>
                            </Link>
                            {course.title_cn && (
                              <p className="mb-2 text-sm text-gray-600">{course.title_cn}</p>
                            )}
                            <p className="mb-3 text-gray-700 line-clamp-2">
                              {course.description}
                            </p>
                          </div>
                        </div>

                        {/* 课程信息 */}
                        <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-gray-600">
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

                          {course.difficulty_level && (
                            <div className="flex items-center gap-1">
                              <BookOpen className="h-4 w-4" />
                              <span>
                                {course.difficulty_level === 'beginner'
                                  ? '初级'
                                  : course.difficulty_level === 'intermediate'
                                  ? '中级'
                                  : '高级'}
                              </span>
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

                          {course.has_certificate && (
                            <div className="flex items-center gap-1 text-teal-600">
                              <GraduationCap className="h-4 w-4" />
                              <span>颁发证书</span>
                            </div>
                          )}
                        </div>

                        {/* 技能标签 */}
                        {course.target_skills && course.target_skills.length > 0 && (
                          <div className="mb-4 flex flex-wrap gap-2">
                            {course.target_skills.slice(0, 6).map((skill: string) => (
                              <span
                                key={skill}
                                className="rounded-full bg-teal-100 px-3 py-1 text-xs font-medium text-teal-700"
                              >
                                {skill}
                              </span>
                            ))}
                            {course.target_skills.length > 6 && (
                              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                                +{course.target_skills.length - 6} 更多
                              </span>
                            )}
                          </div>
                        )}

                        {/* 底部信息 */}
                        <div className="flex items-center justify-between border-t pt-4">
                          <div>
                            <p className="text-sm text-gray-600">培训机构</p>
                            <p className="font-medium text-gray-900">
                              {trainer?.organization_name || '未知机构'}
                            </p>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              {course.price === 0 || course.price === null ? (
                                <p className="text-2xl font-bold text-green-600">免费</p>
                              ) : (
                                <div>
                                  <p className="text-sm text-gray-600">价格</p>
                                  <p className="text-2xl font-bold text-teal-600">
                                    {course.currency} {course.price?.toFixed(2)}
                                  </p>
                                </div>
                              )}
                            </div>

                            <Link href={`/courses/${course.id}`}>
                              <Button className="bg-gradient-to-r from-teal-500 to-cyan-600">
                                查看详情
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </div>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

