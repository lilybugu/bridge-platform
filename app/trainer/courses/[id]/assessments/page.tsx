import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getCourseAssessments } from '@/lib/actions/assessments'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  ArrowLeft,
  Plus,
  FileText,
  Clock,
  Award,
  Edit,
  Trash2,
  Users,
} from 'lucide-react'

export default async function CourseAssessmentsPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = await createClient()

  // 验证用户权限
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: userData } = await supabase
    .from('users')
    .select('user_type')
    .eq('id', user.id)
    .single()

  if (userData?.user_type !== 'trainer') {
    redirect('/dashboard')
  }

  // 获取课程信息
  const { data: course } = await supabase
    .from('training_courses')
    .select('*, trainer_profiles(*)')
    .eq('id', params.id)
    .single()

  if (!course) {
    redirect('/trainer/courses')
  }

  // 验证是否是课程的培训机构
  const { data: trainer } = await supabase
    .from('trainer_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!trainer || trainer.id !== course.trainer_id) {
    redirect('/trainer/courses')
  }

  // 获取测试列表
  const result = await getCourseAssessments(params.id)
  const assessments = result.assessments || []

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href={`/trainer/courses/${params.id}`}>
                <Button variant="ghost" size="sm" className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  返回课程
                </Button>
              </Link>
              <div className="h-6 w-px bg-gray-300" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">测试管理</h1>
                <p className="text-sm text-gray-600">{course.title}</p>
              </div>
            </div>
            <Link href={`/trainer/courses/${params.id}/assessments/new`}>
              <Button className="gap-2 bg-gradient-to-r from-teal-500 to-cyan-600">
                <Plus className="h-4 w-4" />
                创建测试
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="container mx-auto px-4 py-8">
        {assessments.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
              <FileText className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              还没有创建测试
            </h3>
            <p className="mb-6 text-sm text-gray-600">
              创建测试来评估学员的学习成果
            </p>
            <Link href={`/trainer/courses/${params.id}/assessments/new`}>
              <Button className="gap-2 bg-gradient-to-r from-teal-500 to-cyan-600">
                <Plus className="h-4 w-4" />
                创建第一个测试
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-4">
            {assessments.map((assessment: any) => (
              <Card key={assessment.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="mb-2 text-xl font-semibold text-gray-900">
                      {assessment.title}
                    </h3>
                    {assessment.description && (
                      <p className="mb-4 text-gray-600">
                        {assessment.description}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        <span>
                          {assessment.questions?.length || 0} 道题目
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Award className="h-4 w-4" />
                        <span>及格分数: {assessment.passing_score}分</span>
                      </div>
                      {assessment.time_limit_minutes && (
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span>时间限制: {assessment.time_limit_minutes}分钟</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/trainer/courses/${params.id}/assessments/${assessment.id}/edit`}
                    >
                      <Button variant="outline" size="sm" className="gap-2">
                        <Edit className="h-4 w-4" />
                        编辑
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                      删除
                    </Button>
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

