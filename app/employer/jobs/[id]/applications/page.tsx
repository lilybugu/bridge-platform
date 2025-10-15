import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getJobApplications } from '@/lib/actions/applications'
import { CandidateCard } from '@/components/candidate-card'
import { Users, Clock, Eye, CheckCircle, XCircle, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default async function JobApplicationsPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = await createClient()

  // 检查用户是否登录
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 检查用户类型
  const { data: userData } = await supabase
    .from('users')
    .select('user_type')
    .eq('id', user.id)
    .single()

  if (!userData || userData.user_type !== 'employer') {
    redirect('/dashboard')
  }

  // 获取企业资料
  const { data: profile } = await supabase
    .from('employer_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!profile) {
    redirect('/employer/profile')
  }

  // 获取职位信息
  const { data: job, error: jobError } = await supabase
    .from('jobs')
    .select('*')
    .eq('id', params.id)
    .single()

  if (jobError || !job) {
    notFound()
  }

  // 验证职位所有权
  if (job.employer_id !== profile.id) {
    notFound()
  }

  // 获取该职位的所有申请
  const applications = await getJobApplications(params.id)

  // 统计数据
  const stats = {
    total: applications.length,
    pending: applications.filter((app) => app.status === 'pending').length,
    reviewed: applications.filter((app) => app.status === 'reviewed').length,
    accepted: applications.filter((app) => app.status === 'accepted').length,
    rejected: applications.filter((app) => app.status === 'rejected').length,
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 返回按钮 */}
        <Link
          href="/employer/jobs"
          className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          返回职位列表
        </Link>

        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {job.title}
            {job.title_cn && ` (${job.title_cn})`}
          </h1>
          <p className="text-gray-600">查看该职位的所有申请</p>
        </div>

        {/* 职位信息卡片 */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600 mb-1">工作地点</p>
              <p className="font-medium text-gray-900">{job.location}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">雇佣类型</p>
              <p className="font-medium text-gray-900">{job.employment_type}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">薪资范围</p>
              <p className="font-medium text-gray-900">
                {job.salary_range ? `BRL ${job.salary_range}/月` : '面议'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">职位状态</p>
              <p className="font-medium text-gray-900">
                {job.status === 'active' && '招聘中'}
                {job.status === 'draft' && '草稿'}
                {job.status === 'closed' && '已关闭'}
              </p>
            </div>
          </div>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">全部申请</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Users className="w-8 h-8 text-gray-400" />
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">待处理</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-400" />
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">已查看</p>
                <p className="text-2xl font-bold text-blue-600">{stats.reviewed}</p>
              </div>
              <Eye className="w-8 h-8 text-blue-400" />
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">已录用</p>
                <p className="text-2xl font-bold text-green-600">{stats.accepted}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-400" />
            </div>
          </div>

          <div className="bg-white rounded-lg p-6 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">未通过</p>
                <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-400" />
            </div>
          </div>
        </div>

        {/* 申请列表 */}
        {applications.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">暂无申请</h3>
            <p className="text-gray-600 mb-6">还没有求职者申请此职位</p>
            <div className="flex gap-4 justify-center">
              <Link
                href={`/jobs/${params.id}`}
                className="inline-block px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-lg hover:from-teal-600 hover:to-cyan-700 transition-all"
              >
                查看职位详情
              </Link>
              <Link
                href={`/employer/jobs/${params.id}/edit`}
                className="inline-block px-6 py-3 border border-teal-600 text-teal-600 rounded-lg hover:bg-teal-50 transition-all"
              >
                编辑职位
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {applications.map((application) => (
              <CandidateCard
                key={application.id}
                application={application}
                showJobInfo={false}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

