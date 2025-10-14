import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getEmployerJobs } from '@/lib/actions/jobs'
import { JobManagementCard } from '@/components/job-management-card'

export default async function EmployerJobsPage() {
  // 检查用户是否登录且为企业用户
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 获取用户类型
  const { data: userData } = await supabase
    .from('users')
    .select('user_type')
    .eq('id', user.id)
    .single()

  if (userData?.user_type !== 'employer') {
    redirect('/dashboard')
  }

  // 获取职位列表
  const jobs = await getEmployerJobs()

  // 统计数据
  const stats = {
    total: jobs.length,
    active: jobs.filter((j) => j.status === 'active').length,
    draft: jobs.filter((j) => j.status === 'draft').length,
    closed: jobs.filter((j) => j.status === 'closed').length,
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50">
      {/* 顶部导航栏 */}
      <nav className="bg-white shadow-sm border-b border-teal-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="flex items-center gap-2 text-teal-600 hover:text-teal-700">
                <span>←</span>
                <span className="font-medium">返回首页</span>
              </Link>
              <div className="h-6 w-px bg-gray-300"></div>
              <h1 className="text-lg font-semibold text-gray-900">职位管理</h1>
            </div>
            <Link
              href="/employer/jobs/new"
              className="px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-lg font-medium hover:shadow-lg transition-shadow"
            >
              + 发布新职位
            </Link>
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
            <div className="text-sm text-gray-600 mb-1">全部职位</div>
            <div className="text-3xl font-bold text-gray-900">{stats.total}</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-teal-100 p-6">
            <div className="text-sm text-teal-600 mb-1">招聘中</div>
            <div className="text-3xl font-bold text-teal-600">{stats.active}</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
            <div className="text-sm text-gray-600 mb-1">草稿</div>
            <div className="text-3xl font-bold text-gray-600">{stats.draft}</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
            <div className="text-sm text-gray-600 mb-1">已关闭</div>
            <div className="text-3xl font-bold text-gray-600">{stats.closed}</div>
          </div>
        </div>

        {/* 职位列表 */}
        {jobs.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center border border-gray-100">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              还没有发布职位
            </h3>
            <p className="text-gray-600 mb-6">
              发布您的第一个职位，开始招聘优秀的人才吧！
            </p>
            <Link
              href="/employer/jobs/new"
              className="inline-block px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-lg font-medium hover:shadow-lg transition-shadow"
            >
              发布职位
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job) => (
              <JobManagementCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

