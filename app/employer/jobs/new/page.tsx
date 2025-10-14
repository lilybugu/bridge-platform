import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { JobForm } from '@/components/job-form'

export default async function NewJobPage() {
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

  // 检查企业资料是否完善
  const { data: profile } = await supabase
    .from('employer_profiles')
    .select('company_name, industry, location')
    .eq('user_id', user.id)
    .single()

  if (!profile || !profile.company_name || !profile.industry || !profile.location) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            请先完善企业资料
          </h2>
          <p className="text-gray-600 mb-6">
            在发布职位之前，您需要先完善企业的基本信息，包括公司名称、行业和地址。
          </p>
          <Link
            href="/employer/profile"
            className="inline-block px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-lg font-medium hover:shadow-lg transition-shadow"
          >
            前往完善资料
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50">
      {/* 顶部导航栏 */}
      <nav className="bg-white shadow-sm border-b border-teal-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link href="/employer/jobs" className="flex items-center gap-2 text-teal-600 hover:text-teal-700">
                <span>←</span>
                <span className="font-medium">返回职位列表</span>
              </Link>
              <div className="h-6 w-px bg-gray-300"></div>
              <h1 className="text-lg font-semibold text-gray-900">发布新职位</h1>
            </div>
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">发布职位信息</h2>
            <p className="text-gray-600">
              填写详细的职位信息，吸引优秀的求职者
            </p>
          </div>

          <JobForm />
        </div>

        {/* 提示信息 */}
        <div className="mt-6 bg-cyan-50 border border-cyan-200 rounded-lg p-4">
          <div className="flex gap-3">
            <div className="text-2xl">💡</div>
            <div>
              <h3 className="font-semibold text-cyan-900 mb-1">发布提示</h3>
              <ul className="text-sm text-cyan-800 space-y-1">
                <li>• 职位标题要简洁明了，突出核心职位名称</li>
                <li>• 职位描述建议包含工作内容、任职要求、福利待遇等</li>
                <li>• 添加准确的技能要求可以帮助匹配合适的候选人</li>
                <li>• 可以先保存为草稿，完善后再发布</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

