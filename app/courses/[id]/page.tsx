import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getPublicCourse, checkEnrollmentStatus } from '@/lib/actions/course-browse'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  BookOpen,
  Video,
  MapPin,
  Clock,
  Users,
  GraduationCap,
  Globe,
  Mail,
  Phone,
  Award,
  ArrowLeft,
} from 'lucide-react'
import { EnrollButton } from '@/components/enroll-button'

export default async function CourseDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const courseResult = await getPublicCourse(params.id)

  if (courseResult.error || !courseResult.course) {
    redirect('/courses')
  }

  const course = courseResult.course
  const trainer = course.trainer_profiles
  const enrollmentStatus = await checkEnrollmentStatus(params.id)

  // 检查是否已满员
  const isFull =
    course.max_participants &&
    course.current_participants &&
    course.current_participants >= course.max_participants

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <Link href="/courses">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              返回课程列表
            </Button>
          </Link>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* 左侧主要内容 */}
          <div className="lg:col-span-2">
            {/* 课程标题 */}
            <div className="mb-6">
              <h1 className="mb-2 text-4xl font-bold text-gray-900">{course.title}</h1>
              {course.title_cn && (
                <p className="text-xl text-gray-600">{course.title_cn}</p>
              )}
            </div>

            {/* 课程信息卡片 */}
            <div className="mb-6 flex flex-wrap gap-4">
              <div className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 shadow-sm">
                {course.course_type === 'online' ? (
                  <Video className="h-5 w-5 text-teal-600" />
                ) : (
                  <MapPin className="h-5 w-5 text-teal-600" />
                )}
                <span className="font-medium">
                  {course.course_type === 'online'
                    ? '线上课程'
                    : course.course_type === 'offline'
                    ? '线下课程'
                    : '混合课程'}
                </span>
              </div>

              {course.difficulty_level && (
                <div className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 shadow-sm">
                  <BookOpen className="h-5 w-5 text-teal-600" />
                  <span className="font-medium">
                    {course.difficulty_level === 'beginner'
                      ? '初级'
                      : course.difficulty_level === 'intermediate'
                      ? '中级'
                      : '高级'}
                  </span>
                </div>
              )}

              {course.duration_hours && (
                <div className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 shadow-sm">
                  <Clock className="h-5 w-5 text-teal-600" />
                  <span className="font-medium">{course.duration_hours} 小时</span>
                </div>
              )}

              {course.language && (
                <div className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 shadow-sm">
                  <Globe className="h-5 w-5 text-teal-600" />
                  <span className="font-medium">{course.language}</span>
                </div>
              )}

              {course.has_certificate && (
                <div className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 shadow-sm">
                  <Award className="h-5 w-5 text-teal-600" />
                  <span className="font-medium">颁发证书</span>
                </div>
              )}
            </div>

            {/* 课程描述 */}
            <Card className="mb-6 p-6">
              <h2 className="mb-4 text-2xl font-semibold text-gray-900">课程介绍</h2>
              <p className="whitespace-pre-wrap text-gray-700">{course.description}</p>
            </Card>

            {/* 学习技能 */}
            {course.target_skills && course.target_skills.length > 0 && (
              <Card className="mb-6 p-6">
                <h2 className="mb-4 text-2xl font-semibold text-gray-900">学习技能</h2>
                <div className="flex flex-wrap gap-3">
                  {course.target_skills.map((skill: string) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-teal-100 px-4 py-2 text-sm font-medium text-teal-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </Card>
            )}

            {/* 线下课程地点 */}
            {(course.course_type === 'offline' || course.course_type === 'hybrid') &&
              course.training_location && (
                <Card className="mb-6 p-6">
                  <h2 className="mb-4 text-2xl font-semibold text-gray-900">培训地点</h2>
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-1 h-5 w-5 text-teal-600" />
                    <p className="text-gray-700">{course.training_location}</p>
                  </div>
                </Card>
              )}

            {/* 证书信息 */}
            {course.has_certificate && course.certificate_name && (
              <Card className="mb-6 p-6">
                <h2 className="mb-4 text-2xl font-semibold text-gray-900">证书</h2>
                <div className="flex items-start gap-3">
                  <GraduationCap className="mt-1 h-5 w-5 text-teal-600" />
                  <div>
                    <p className="font-medium text-gray-900">{course.certificate_name}</p>
                    <p className="mt-1 text-sm text-gray-600">
                      完成课程后将获得此证书
                    </p>
                  </div>
                </div>
              </Card>
            )}
          </div>

          {/* 右侧边栏 */}
          <div className="lg:col-span-1">
            {/* 报名卡片 */}
            <Card className="sticky top-4 p-6">
              {/* 价格 */}
              <div className="mb-6 text-center">
                {course.price === 0 || course.price === null ? (
                  <p className="text-4xl font-bold text-green-600">免费</p>
                ) : (
                  <div>
                    <p className="text-sm text-gray-600">课程价格</p>
                    <p className="text-4xl font-bold text-teal-600">
                      {course.currency} {course.price?.toFixed(2)}
                    </p>
                  </div>
                )}
              </div>

              {/* 学员信息 */}
              <div className="mb-6 flex items-center justify-center gap-2 text-gray-600">
                <Users className="h-5 w-5" />
                <span>
                  {course.current_participants || 0}
                  {course.max_participants && `/${course.max_participants}`} 学员
                </span>
              </div>

              {/* 报名按钮 */}
              <EnrollButton
                courseId={params.id}
                enrolled={enrollmentStatus.enrolled}
                enrollmentStatus={enrollmentStatus.status}
                isFull={isFull}
              />

              {isFull && !enrollmentStatus.enrolled && (
                <p className="mt-3 text-center text-sm text-red-600">
                  课程已满员
                </p>
              )}
            </Card>

            {/* 培训机构信息 */}
            <Card className="mt-6 p-6">
              <h3 className="mb-4 text-lg font-semibold text-gray-900">培训机构</h3>
              <div className="space-y-3">
                <p className="font-medium text-gray-900">
                  {trainer?.organization_name || '未知机构'}
                </p>
                {trainer?.organization_name_cn && (
                  <p className="text-sm text-gray-600">{trainer.organization_name_cn}</p>
                )}

                {trainer?.contact_email && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="h-4 w-4" />
                    <a
                      href={`mailto:${trainer.contact_email}`}
                      className="hover:text-teal-600"
                    >
                      {trainer.contact_email}
                    </a>
                  </div>
                )}

                {trainer?.contact_phone && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="h-4 w-4" />
                    <span>{trainer.contact_phone}</span>
                  </div>
                )}

                {trainer?.website && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Globe className="h-4 w-4" />
                    <a
                      href={trainer.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-teal-600"
                    >
                      访问网站
                    </a>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

