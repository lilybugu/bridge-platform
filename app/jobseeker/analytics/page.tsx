import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getJobseekerAnalytics } from '@/lib/actions/analytics'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Award,
  Briefcase,
  TrendingUp,
  CheckCircle,
  Clock,
  Target,
} from 'lucide-react'
import StatCard from '@/components/analytics/stat-card'

export default async function JobseekerAnalyticsPage() {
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

  if (userData?.user_type !== 'jobseeker') {
    redirect('/dashboard')
  }

  // 获取统计数据
  const analyticsResult = await getJobseekerAnalytics()

  if (analyticsResult.error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-red-600">{analyticsResult.error}</p>
      </div>
    )
  }

  const { learning, skills, jobSearch, recentCourses, certifications } = analyticsResult

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部横幅 */}
      <div className="bg-gradient-to-r from-green-600 to-teal-600 text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2 text-white hover:bg-white/20"
                >
                  <ArrowLeft className="h-4 w-4" />
                  返回Dashboard
                </Button>
              </Link>
              <div className="h-8 w-px bg-white/30" />
              <div>
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-6 w-6" />
                  <h1 className="text-3xl font-bold">学习报告</h1>
                </div>
                <p className="mt-1 text-green-100">
                  查看您的学习进度和求职效果
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* 学习概况 */}
        <div className="mb-8">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">学习概况</h2>
          <div className="grid gap-6 md:grid-cols-4">
            <StatCard
              title="已报名课程"
              value={learning?.totalCourses || 0}
              icon={BookOpen}
              iconColor="text-blue-600"
              iconBgColor="bg-blue-100"
            />
            <StatCard
              title="学习中"
              value={learning?.inProgress || 0}
              icon={Clock}
              iconColor="text-amber-600"
              iconBgColor="bg-amber-100"
            />
            <StatCard
              title="已完成"
              value={learning?.completed || 0}
              icon={CheckCircle}
              iconColor="text-green-600"
              iconBgColor="bg-green-100"
            />
            <StatCard
              title="平均进度"
              value={`${learning?.avgProgress || 0}%`}
              icon={TrendingUp}
              iconColor="text-purple-600"
              iconBgColor="bg-purple-100"
            />
          </div>
        </div>

        {/* 技能成长 */}
        <div className="mb-8">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">技能成长</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <StatCard
              title="掌握技能"
              value={skills?.totalSkills || 0}
              icon={Target}
              iconColor="text-blue-600"
              iconBgColor="bg-blue-100"
            />
            <StatCard
              title="认证技能"
              value={skills?.certifiedSkills || 0}
              icon={Award}
              iconColor="text-amber-600"
              iconBgColor="bg-amber-100"
            />
            <StatCard
              title="获得认证"
              value={skills?.certificationsCount || 0}
              icon={Award}
              iconColor="text-green-600"
              iconBgColor="bg-green-100"
            />
          </div>

          {/* 技能列表 */}
          {skills && skills.skillsList && skills.skillsList.length > 0 && (
            <Card className="mt-6 p-6">
              <h3 className="mb-4 font-semibold text-gray-900">我的技能</h3>
              <div className="flex flex-wrap gap-2">
                {skills.skillsList.map((skill: string) => {
                  const isCertified = skills.certifiedSkillsList?.includes(skill)
                  return (
                    <Badge
                      key={skill}
                      className={
                        isCertified
                          ? 'gap-1 bg-amber-100 text-amber-700'
                          : 'bg-blue-100 text-blue-700'
                      }
                    >
                      {isCertified && <Award className="h-3 w-3" />}
                      {skill}
                    </Badge>
                  )
                })}
              </div>
              <p className="mt-4 text-sm text-gray-600">
                <Award className="mr-1 inline h-4 w-4 text-amber-600" />
                标记为认证技能的表示您已通过培训课程获得认证
              </p>
            </Card>
          )}
        </div>

        {/* 求职效果 */}
        <div className="mb-8">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">求职效果</h2>
          <div className="grid gap-6 md:grid-cols-4">
            <StatCard
              title="申请职位"
              value={jobSearch?.totalApplications || 0}
              icon={Briefcase}
              iconColor="text-blue-600"
              iconBgColor="bg-blue-100"
            />
            <StatCard
              title="面试邀请"
              value={jobSearch?.interviews || 0}
              icon={TrendingUp}
              iconColor="text-purple-600"
              iconBgColor="bg-purple-100"
            />
            <StatCard
              title="成功录用"
              value={jobSearch?.hired || 0}
              icon={CheckCircle}
              iconColor="text-green-600"
              iconBgColor="bg-green-100"
            />
            <StatCard
              title="平均匹配度"
              value={`${jobSearch?.avgMatchScore || 0}%`}
              icon={Target}
              iconColor="text-amber-600"
              iconBgColor="bg-amber-100"
            />
          </div>

          {/* 转化率 */}
          {jobSearch && jobSearch.totalApplications > 0 && (
            <Card className="mt-6 p-6">
              <h3 className="mb-4 font-semibold text-gray-900">求职转化率</h3>
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm text-gray-600">面试率</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {jobSearch.interviewRate}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full bg-purple-500"
                      style={{ width: `${jobSearch.interviewRate}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm text-gray-600">录用率</span>
                    <span className="text-sm font-semibold text-gray-900">
                      {jobSearch.hireRate}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full bg-green-500"
                      style={{ width: `${jobSearch.hireRate}%` }}
                    />
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* 最近的课程 */}
        {recentCourses && recentCourses.length > 0 && (
          <div className="mb-8">
            <Card className="p-6">
              <h2 className="mb-4 text-xl font-semibold text-gray-900">
                学习历程
              </h2>
              <div className="space-y-4">
                {recentCourses.map((enrollment: any) => {
                  const course = enrollment.training_courses
                  if (!course) return null

                  return (
                    <div
                      key={enrollment.id}
                      className="flex items-center gap-4 rounded-lg border border-gray-200 p-4"
                    >
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">
                          {course.title}
                        </h3>
                        <div className="mt-1 flex items-center gap-4 text-sm text-gray-600">
                          <span>
                            报名时间:{' '}
                            {new Date(enrollment.enrolled_at).toLocaleDateString('zh-CN')}
                          </span>
                          {enrollment.completed_at && (
                            <span>
                              完成时间:{' '}
                              {new Date(enrollment.completed_at).toLocaleDateString('zh-CN')}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        {enrollment.status === 'completed' ? (
                          <Badge className="bg-green-100 text-green-700">
                            <CheckCircle className="mr-1 h-3 w-3" />
                            已完成
                          </Badge>
                        ) : (
                          <div>
                            <div className="mb-1 text-sm font-semibold text-gray-900">
                              {enrollment.progress}%
                            </div>
                            <div className="h-2 w-24 rounded-full bg-gray-200">
                              <div
                                className="h-full rounded-full bg-blue-500"
                                style={{ width: `${enrollment.progress}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </Card>
          </div>
        )}

        {/* 空状态 */}
        {(!recentCourses || recentCourses.length === 0) && (
          <Card className="p-12 text-center">
            <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-semibold text-gray-900">
              还没有学习记录
            </h3>
            <p className="mt-2 text-gray-600">
              浏览培训课程，开始您的学习之旅
            </p>
            <Link href="/courses">
              <Button className="mt-4">浏览课程</Button>
            </Link>
          </Card>
        )}
      </div>
    </div>
  )
}

