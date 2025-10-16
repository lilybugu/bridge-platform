import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getTrainerAnalytics } from '@/lib/actions/analytics'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Users,
  TrendingUp,
  Award,
  CheckCircle,
  Clock,
} from 'lucide-react'
import StatCard from '@/components/analytics/stat-card'

export default async function TrainerAnalyticsPage() {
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

  // 获取统计数据
  const analyticsResult = await getTrainerAnalytics()

  if (analyticsResult.error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-red-600">{analyticsResult.error}</p>
      </div>
    )
  }

  const { overview, learning, trend, topCourses } = analyticsResult

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部横幅 */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/trainer/dashboard">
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
                  <h1 className="text-3xl font-bold">数据统计</h1>
                </div>
                <p className="mt-1 text-blue-100">
                  查看您的课程数据和学员统计
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* 概览统计卡片 */}
        <div className="mb-8">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">课程概览</h2>
          <div className="grid gap-6 md:grid-cols-4">
            <StatCard
              title="总课程数"
              value={overview?.totalCourses || 0}
              icon={BookOpen}
              iconColor="text-blue-600"
              iconBgColor="bg-blue-100"
            />
            <StatCard
              title="活跃课程"
              value={overview?.activeCourses || 0}
              icon={CheckCircle}
              iconColor="text-green-600"
              iconBgColor="bg-green-100"
            />
            <StatCard
              title="总学员数"
              value={overview?.totalStudents || 0}
              icon={Users}
              iconColor="text-purple-600"
              iconBgColor="bg-purple-100"
            />
            <StatCard
              title="本月新增"
              value={overview?.newStudentsThisMonth || 0}
              icon={TrendingUp}
              iconColor="text-amber-600"
              iconBgColor="bg-amber-100"
            />
          </div>
        </div>

        {/* 学习数据 */}
        <div className="mb-8">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">学习数据</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <StatCard
              title="课程完成率"
              value={`${learning?.completionRate || 0}%`}
              icon={Award}
              iconColor="text-green-600"
              iconBgColor="bg-green-100"
            />
            <StatCard
              title="平均学习进度"
              value={`${learning?.avgProgress || 0}%`}
              icon={Clock}
              iconColor="text-blue-600"
              iconBgColor="bg-blue-100"
            />
            <StatCard
              title="学习中学员"
              value={learning?.activeStudents || 0}
              icon={Users}
              iconColor="text-purple-600"
              iconBgColor="bg-purple-100"
            />
          </div>
        </div>

        {/* 学员增长趋势 */}
        {trend && trend.length > 0 && (
          <div className="mb-8">
            <Card className="p-6">
              <h2 className="mb-4 text-xl font-semibold text-gray-900">
                学员增长趋势（最近6个月）
              </h2>
              <div className="space-y-3">
                {trend.map((item) => (
                  <div key={item.month} className="flex items-center gap-4">
                    <div className="w-20 text-sm text-gray-600">
                      {new Date(item.month + '-01').toLocaleDateString('zh-CN', {
                        year: 'numeric',
                        month: 'short',
                      })}
                    </div>
                    <div className="flex-1">
                      <div className="h-8 rounded-full bg-gray-200">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                          style={{
                            width: `${Math.min((item.students / Math.max(...trend.map((t) => t.students))) * 100, 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                    <div className="w-16 text-right text-sm font-semibold text-gray-900">
                      {item.students} 人
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* 热门课程 */}
        {topCourses && topCourses.length > 0 && (
          <div className="mb-8">
            <Card className="p-6">
              <h2 className="mb-4 text-xl font-semibold text-gray-900">
                热门课程 Top 5
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="pb-3 text-left text-sm font-semibold text-gray-900">
                        课程名称
                      </th>
                      <th className="pb-3 text-center text-sm font-semibold text-gray-900">
                        学员数
                      </th>
                      <th className="pb-3 text-center text-sm font-semibold text-gray-900">
                        完成率
                      </th>
                      <th className="pb-3 text-center text-sm font-semibold text-gray-900">
                        状态
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {topCourses.map((course: any, index: number) => (
                      <tr key={course.id} className="hover:bg-gray-50">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-600">
                              {index + 1}
                            </div>
                            <Link
                              href={`/trainer/courses/${course.id}`}
                              className="font-medium text-gray-900 hover:text-blue-600"
                            >
                              {course.title}
                            </Link>
                          </div>
                        </td>
                        <td className="py-4 text-center">
                          <span className="font-semibold text-gray-900">
                            {course.students}
                          </span>
                        </td>
                        <td className="py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <div className="h-2 w-24 rounded-full bg-gray-200">
                              <div
                                className="h-full rounded-full bg-green-500"
                                style={{ width: `${course.completionRate}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium text-gray-900">
                              {course.completionRate}%
                            </span>
                          </div>
                        </td>
                        <td className="py-4 text-center">
                          {course.status === 'published' ? (
                            <Badge className="bg-green-100 text-green-700">
                              已发布
                            </Badge>
                          ) : (
                            <Badge variant="secondary">草稿</Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* 空状态 */}
        {(!topCourses || topCourses.length === 0) && (
          <Card className="p-12 text-center">
            <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-semibold text-gray-900">
              暂无课程数据
            </h3>
            <p className="mt-2 text-gray-600">
              发布您的第一个课程，开始收集数据
            </p>
            <Link href="/trainer/courses/new">
              <Button className="mt-4">发布课程</Button>
            </Link>
          </Card>
        )}
      </div>
    </div>
  )
}

