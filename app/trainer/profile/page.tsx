import { redirect } from 'next/navigation'
import { getTrainerProfile } from '@/lib/actions/trainer'
import { TrainerProfileForm } from '@/components/trainer-profile-form'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default async function TrainerProfilePage() {
  const result = await getTrainerProfile()

  if (result.error) {
    redirect('/login')
  }

  // 检查用户类型
  if (result.user?.user_type !== 'trainer') {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/trainer/dashboard">
                <Button variant="ghost" size="sm" className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  返回 Dashboard
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">编辑机构资料</h1>
                <p className="text-sm text-gray-600">完善您的培训机构信息</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-4xl">
          <TrainerProfileForm initialData={result.profile} />
        </div>
      </div>
    </div>
  )
}

