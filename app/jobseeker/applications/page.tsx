import Link from 'next/link'
import { getMyApplications } from '@/lib/actions/applications'
import { Badge } from '@/components/ui/badge'
import { ApplicationCard } from '@/components/application-card'

interface ApplicationsPageProps {
  searchParams: Promise<{ success?: string }>
}

export default async function ApplicationsPage({ searchParams }: ApplicationsPageProps) {
  const params = await searchParams
  const applications = await getMyApplications()

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50">
      {/* 顶部导航栏 */}
      <nav className="bg-white shadow-sm border-b border-teal-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="flex items-center gap-2 text-teal-600 hover:text-teal-700">
                <span>←</span>
                <span className="font-medium">返回首页</span>
              </Link>
              <div className="h-6 w-px bg-gray-300"></div>
              <h1 className="text-lg font-semibold text-gray-900">我的申请</h1>
            </div>
            <Link
              href="/jobs"
              className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 rounded-lg transition-colors shadow-md shadow-teal-500/30"
            >
              浏览更多职位
            </Link>
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 成功提示 */}
        {params.success === 'true' && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex gap-3">
              <span className="text-green-600 text-xl">✓</span>
              <div>
                <h3 className="text-sm font-semibold text-green-900 mb-1">
                  申请提交成功！
                </h3>
                <p className="text-sm text-green-800">
                  您的申请已发送给招聘方，请耐心等待回复。您可以在下方查看申请状态。
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 统计信息 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
            <div className="text-sm text-gray-500 mb-1">全部申请</div>
            <div className="text-2xl font-bold text-gray-900">{applications.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
            <div className="text-sm text-gray-500 mb-1">待处理</div>
            <div className="text-2xl font-bold text-yellow-600">
              {applications.filter((app) => app.status === 'pending').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
            <div className="text-sm text-gray-500 mb-1">已查看</div>
            <div className="text-2xl font-bold text-blue-600">
              {applications.filter((app) => app.status === 'reviewed').length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
            <div className="text-sm text-gray-500 mb-1">已录用</div>
            <div className="text-2xl font-bold text-green-600">
              {applications.filter((app) => app.status === 'accepted').length}
            </div>
          </div>
        </div>

        {/* 申请列表 */}
        {applications.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center border border-gray-100">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              还没有申请记录
            </h3>
            <p className="text-gray-600 mb-6">
              浏览职位列表，找到心仪的工作并提交申请吧！
            </p>
            <Link
              href="/jobs"
              className="inline-block px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-lg font-medium hover:shadow-lg transition-shadow"
            >
              浏览职位
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((application) => (
              <ApplicationCard key={application.id} application={application} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

