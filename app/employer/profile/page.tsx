import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getEmployerProfile } from '@/lib/actions/profile'
import { EmployerProfileForm } from '@/components/employer-profile-form'

export default async function EmployerProfilePage() {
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

  // 获取企业资料
  const result = await getEmployerProfile()
  const profile = result.success ? result.data : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50">
      {/* 顶部导航栏 */}
      <nav className="bg-white shadow-sm border-b border-teal-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="flex items-center gap-2 text-teal-600 hover:text-teal-700">
                <span>←</span>
                <span className="font-medium">返回首页</span>
              </Link>
              <div className="h-6 w-px bg-gray-300"></div>
              <h1 className="text-lg font-semibold text-gray-900">企业资料</h1>
            </div>
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">完善企业信息</h2>
            <p className="text-gray-600">
              请填写完整的企业信息，以便求职者更好地了解您的公司
            </p>
          </div>

          <EmployerProfileForm initialData={profile} />
        </div>

        {/* 提示信息 */}
        <div className="mt-6 bg-cyan-50 border border-cyan-200 rounded-lg p-4">
          <div className="flex gap-3">
            <div className="text-2xl">💡</div>
            <div>
              <h3 className="font-semibold text-cyan-900 mb-1">温馨提示</h3>
              <ul className="text-sm text-cyan-800 space-y-1">
                <li>• 完善的企业信息可以吸引更多优秀的求职者</li>
                <li>• 公司简介建议包含公司文化、发展历程、核心业务等</li>
                <li>• 上传公司 Logo 可以提升企业形象</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

