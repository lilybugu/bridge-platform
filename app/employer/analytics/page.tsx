import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getEmployerAnalytics } from '@/lib/actions/analytics'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  BarChart3,
  Briefcase,
  Users,
  TrendingUp,
  Award,
  CheckCircle,
  FileText,
} from 'lucide-react'
import StatCard from '@/components/analytics/stat-card'

export default async function EmployerAnalyticsPage() {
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

  if (userData?.user_type !== 'employer') {
    redirect('/dashboard')
  }

  // 获取统计数据
  const analyticsResult = await getEmployerAnalytics()

  if (analyticsResult.error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-red-600">{analyticsResult.error}</p>
      </div>
    )
  }

  const { overview, quality, trend, jobStats } = analyticsResult

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部横幅 */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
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
                  <h1 className="text-3xl font-bold">招聘分析</h1>
                </div>
                <p className="mt-1 text-indigo-100">
                  查看您的招聘效果和候选人质量
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* 招聘概况 */}
        <div className="mb-8">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">招聘概况</h2>
          <div className="grid gap-6 md:grid-cols-5">
            <StatCard
              title="发布职位"
              value={overview?.totalJobs || 0}
              icon={Briefcase}
              iconColor="text-blue-600"
              iconBgColor="bg-blue-100"
            />
            <StatCard
              title="活跃职位"
              value={overview?.activeJobs || 0}
              icon={CheckCircle}
              iconColor="text-green-600"
              iconBgColor="bg-green-100"
            />
            <StatCard
              title="本月新增"
              value={overview?.newJobsThisMonth || 0}
              icon={TrendingUp}
              iconColor="text-purple-600"
              iconBgColor="bg-purple-100"
            />
            <StatCard
              title="收到简历"
              value={overview?.totalApplications || 0}
              icon={FileText}
              iconColor="text-amber-600"
              iconBgColor="bg-amber-100"
            />
            <StatCard
              title="本月申请"
              value={overview?.newApplicationsThisMonth || 0}
              icon={Users}
              iconColor="text-indigo-600"
              iconBgColor="bg-indigo-100"
            />
          </div>
        </div>

        {/* 候选人质量 */}
        <div className="mb-8">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">候选人质量</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <StatCard
              title="有认证候选人"
              value={`${quality?.certifiedPercentage || 0}%`}
              icon={Award}
              iconColor="text-amber-600"
              iconBgColor="bg-amber-100"
            />
            <StatCard
              title="面试通过率"
              value={`${quality?.interviewRate || 0}%`}
              icon={TrendingUp}
              iconColor="text-blue-600"
              iconBgColor="bg-blue-100"
            />
            <StatCard
              title="录用率"
              value={`${quality?.hireRate || 0}%`}
              icon={CheckCircle}
              iconColor="text-green-600"
              iconBgColor="bg-green-100"
            />
          </div>
        </div>

        {/* 申请趋势 */}
        {trend && trend.length > 0 && (
          <div className="mb-8">
            <Card className="p-6">
              <h2 className="mb-4 text-xl font-semibold text-gray-900">
                申请趋势（最近6个月）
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
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                          style={{
                            width: `${Math.min((item.applications / Math.max(...trend.map((t) => t.applications))) * 100, 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                    <div className="w-16 text-right text-sm font-semibold text-gray-900">
                      {item.applications} 份
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* 职位详细数据 */}
        {jobStats && jobStats.length > 0 && (
          <div className="mb-8">
            <Card className="p-6">
              <h2 className="mb-4 text-xl font-semibold text-gray-900">
                职位详细数据
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="pb-3 text-left text-sm font-semibold text-gray-900">
                        职位名称
                      </th>
                      <th className="pb-3 text-center text-sm font-semibold text-gray-900">
                        申请数
                      </th>
                      <th className="pb-3 text-center text-sm font-semibold text-gray-900">
                        面试数
                      </th>
                      <th className="pb-3 text-center text-sm font-semibold text-gray-900">
                        录用数
                      </th>
                      <th className="pb-3 text-center text-sm font-semibold text-gray-900">
                        状态
                      </th>
                      <th className="pb-3 text-center text-sm font-semibold text-gray-900">
                        发布时间
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {jobStats.map((job: any) => (
                      <tr key={job.id} className="hover:bg-gray-50">
                        <td className="py-4">
                          <Link
                            href={`/employer/jobs/${job.id}`}
                            className="font-medium text-gray-900 hover:text-indigo-600"
                          >
                            {job.title}
                          </Link>
                        </td>
                        <td className="py-4 text-center">
                          <span className="font-semibold text-gray-900">
                            {job.applications}
                          </span>
                        </td>
                        <td className="py-4 text-center">
                          <span className="font-semibold text-blue-600">
                            {job.interviews}
                          </span>
                        </td>
                        <td className="py-4 text-center">
                          <span className="font-semibold text-green-600">
                            {job.hired}
                          </span>
                        </td>
                        <td className="py-4 text-center">
                          {job.status === 'active' ? (
                            <Badge className="bg-green-100 text-green-700">
                              招聘中
                            </Badge>
                          ) : job.status === 'closed' ? (
                            <Badge variant="secondary">已关闭</Badge>
                          ) : (
                            <Badge variant="outline">草稿</Badge>
                          )}
                        </td>
                        <td className="py-4 text-center text-sm text-gray-600">
                          {new Date(job.createdAt).toLocaleDateString('zh-CN')}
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
        {(!jobStats || jobStats.length === 0) && (
          <Card className="p-12 text-center">
            <Briefcase className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-4 text-lg font-semibold text-gray-900">
              暂无招聘数据
            </h3>
            <p className="mt-2 text-gray-600">
              发布您的第一个职位，开始招聘
            </p>
            <Link href="/employer/jobs/new">
              <Button className="mt-4">发布职位</Button>
            </Link>
          </Card>
        )}
      </div>
    </div>
  )
}

