import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { getJobById } from '@/lib/actions/jobs'
import { createClient } from '@/lib/supabase/server'
import { ApplyForm } from '@/components/apply-form'

interface ApplyPageProps {
  params: Promise<{ id: string }>
}

export default async function ApplyPage({ params }: ApplyPageProps) {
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

  if (!user) {
    redirect('/login')
  }

  // 获取用户基本信息
  const { data: userData } = await supabase
    .from('users')
    .select('full_name, email, phone')
    .eq('id', user.id)
    .single()

  // 获取求职者资料
  const { data: profile } = await supabase
    .from('jobseeker_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (!profile) {
    redirect('/profile')
  }

  // 合并用户信息和资料信息
  const fullProfile = {
    ...profile,
    full_name: userData?.full_name || '',
    email: userData?.email || user.email || '',
    phone: userData?.phone || profile.phone || '',
  }

  // 检查是否已申请
  const { data: existingApplication } = await supabase
    .from('applications')
    .select('id')
    .eq('job_id', job.id)
    .eq('jobseeker_id', profile.id)
    .single()

  if (existingApplication) {
    redirect(`/jobs/${job.id}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50">
      {/* 顶部导航栏 */}
      <nav className="bg-white shadow-sm border-b border-teal-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href={`/jobs/${job.id}`} className="flex items-center gap-2 text-teal-600 hover:text-teal-700">
              <span>←</span>
              <span className="font-medium">返回职位详情</span>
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
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 职位信息卡片 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6 border border-gray-100">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-lg flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-teal-500/30">
                {job.employer.company_name.charAt(0)}
              </div>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {job.title}
              </h1>
              <div className="text-gray-600 mb-2">
                {job.employer.company_name}
              </div>
              <div className="flex flex-wrap gap-2 text-sm text-gray-500">
                {job.location && (
                  <span className="flex items-center gap-1">
                    📍 {job.location}
                  </span>
                )}
                {job.salary_range && (
                  <span className="flex items-center gap-1">
                    💰 {job.salary_range} BRL/月
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 申请表单卡片 */}
        <div className="bg-white rounded-lg shadow-sm p-8 border border-gray-100">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              申请此职位
            </h2>
            <p className="text-gray-600">
              请填写求职信，向招聘方介绍您的优势和对这个职位的兴趣。
            </p>
          </div>

          {/* 求职者信息预览 */}
          <div className="bg-teal-50 rounded-lg p-4 mb-6 border border-teal-100">
            <h3 className="text-sm font-semibold text-teal-900 mb-3">
              您的信息
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-teal-700">姓名：</span>
                <span className="text-teal-900 font-medium">{fullProfile.full_name}</span>
              </div>
              <div>
                <span className="text-teal-700">邮箱：</span>
                <span className="text-teal-900 font-medium">{fullProfile.email}</span>
              </div>
              {fullProfile.phone && (
                <div>
                  <span className="text-teal-700">电话：</span>
                  <span className="text-teal-900 font-medium">{fullProfile.phone}</span>
                </div>
              )}
              {fullProfile.location && (
                <div>
                  <span className="text-teal-700">所在地：</span>
                  <span className="text-teal-900 font-medium">{fullProfile.location}</span>
                </div>
              )}
            </div>
            <div className="mt-3 pt-3 border-t border-teal-200">
              <Link
                href="/profile"
                className="text-sm text-teal-600 hover:text-teal-700 hover:underline"
              >
                编辑简历信息 →
              </Link>
            </div>
          </div>

          {/* 申请表单 */}
          <ApplyForm jobId={job.id} />
        </div>

        {/* 提示信息 */}
        <div className="mt-6 bg-cyan-50 rounded-lg p-4 border border-cyan-100">
          <div className="flex gap-3">
            <div className="flex-shrink-0 text-2xl">
              💡
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-cyan-900 mb-1">
                申请提示
              </h3>
              <ul className="text-sm text-cyan-800 space-y-1">
                <li>• 求职信应简洁明了，突出您的优势和对职位的兴趣</li>
                <li>• 建议字数在 200-500 字之间</li>
                <li>• 提交后可在"我的申请"中查看申请状态</li>
                <li>• 企业HR会查看您的简历和求职信</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

