import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getJobById } from '@/lib/actions/jobs'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/server'

interface JobDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = await params
  const job = await getJobById(id)

  if (!job) {
    notFound()
  }

  // 检查用户是否已登录
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // 如果是求职者，检查是否已申请
  let hasApplied = false
  if (user) {
    const { data: profile } = await supabase
      .from('jobseeker_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (profile) {
      const { data: application } = await supabase
        .from('applications')
        .select('id')
        .eq('job_id', job.id)
        .eq('jobseeker_id', profile.id)
        .single()

      hasApplied = !!application
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50">
      {/* 顶部导航栏 */}
      <nav className="bg-white shadow-sm border-b border-teal-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/jobs" className="flex items-center gap-2 text-teal-600 hover:text-teal-700">
              <span>←</span>
              <span className="font-medium">返回职位列表</span>
            </Link>
            <Link
              href="/dashboard"
              className="px-4 py-2 text-sm font-medium text-teal-600 hover:text-teal-700 hover:bg-teal-50 rounded-lg transition-colors"
            >
              返回首页
            </Link>
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左侧：职位详情 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 职位标题卡片 */}
            <div className="bg-white rounded-lg shadow-sm p-8 border border-gray-100">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {job.title}
              </h1>
              
              <div className="flex flex-wrap gap-3 mb-6">
                {job.employment_type && (
                  <Badge className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white">
                    {getEmploymentTypeLabel(job.employment_type)}
                  </Badge>
                )}
                {job.location && (
                  <Badge variant="outline" className="border-teal-200 text-teal-700">
                    📍 {job.location}
                  </Badge>
                )}
                {job.salary_range && (
                  <Badge variant="outline" className="border-emerald-200 text-emerald-700">
                    💰 {job.salary_range} BRL/月
                  </Badge>
                )}
              </div>

              <div className="text-sm text-gray-500">
                发布于 {formatDate(job.created_at)}
              </div>
            </div>

            {/* 职位描述 */}
            <div className="bg-white rounded-lg shadow-sm p-8 border border-gray-100">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                职位描述
              </h2>
              <div className="prose prose-teal max-w-none">
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {job.description}
                </p>
              </div>
            </div>

            {/* 职位要求 */}
            {job.requirements && (
              <div className="bg-white rounded-lg shadow-sm p-8 border border-gray-100">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  职位要求
                </h2>
                <div className="prose prose-teal max-w-none">
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {job.requirements}
                  </p>
                </div>
              </div>
            )}

            {/* 技能要求 */}
            {job.required_skills.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm p-8 border border-gray-100">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  技能要求
                </h2>
                <div className="flex flex-wrap gap-2">
                  {job.required_skills.map((skill) => (
                    <Badge
                      key={skill}
                      variant="secondary"
                      className="bg-cyan-50 text-cyan-700 text-sm px-3 py-1"
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 右侧：公司信息和申请按钮 */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-6">
              {/* 公司信息卡片 */}
              <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  公司信息
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <div className="text-sm text-gray-500 mb-1">公司名称</div>
                    <div className="font-medium text-gray-900">
                      {job.employer.company_name}
                    </div>
                  </div>

                  {job.employer.industry && (
                    <div>
                      <div className="text-sm text-gray-500 mb-1">所属行业</div>
                      <div className="font-medium text-gray-900">
                        {job.employer.industry}
                      </div>
                    </div>
                  )}

                  {job.employer.company_size && (
                    <div>
                      <div className="text-sm text-gray-500 mb-1">公司规模</div>
                      <div className="font-medium text-gray-900">
                        {job.employer.company_size}
                      </div>
                    </div>
                  )}

                  {job.employer.location && (
                    <div>
                      <div className="text-sm text-gray-500 mb-1">公司地址</div>
                      <div className="font-medium text-gray-900">
                        {job.employer.location}
                      </div>
                    </div>
                  )}

                  {job.employer.website && (
                    <div>
                      <div className="text-sm text-gray-500 mb-1">公司网站</div>
                      <a
                        href={job.employer.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-teal-600 hover:text-teal-700 hover:underline break-all"
                      >
                        {job.employer.website}
                      </a>
                    </div>
                  )}

                  {job.employer.description && (
                    <div>
                      <div className="text-sm text-gray-500 mb-1">公司简介</div>
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {job.employer.description}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* 申请按钮 */}
              {user ? (
                hasApplied ? (
                  <div className="bg-gray-100 rounded-lg p-4 text-center">
                    <div className="text-gray-600 font-medium">
                      ✓ 您已申请此职位
                    </div>
                  </div>
                ) : (
                  <Link
                    href={`/jobs/${job.id}/apply`}
                    className="block w-full px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-600 text-white text-center rounded-lg font-medium hover:shadow-lg transition-shadow"
                  >
                    立即申请
                  </Link>
                )
              ) : (
                <Link
                  href="/login"
                  className="block w-full px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-600 text-white text-center rounded-lg font-medium hover:shadow-lg transition-shadow"
                >
                  登录后申请
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// 辅助函数
function getEmploymentTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    'full-time': '全职',
    'part-time': '兼职',
    'contract': '合同',
    'internship': '实习',
  }
  return labels[type] || type
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

