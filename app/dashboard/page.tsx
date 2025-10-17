import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/actions/auth'
import { DashboardContent } from '@/components/dashboard-content'

export default async function DashboardPage() {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  // 根据用户类型重定向到对应的 Dashboard
  if (user.user_type === 'trainer') {
    redirect('/trainer/dashboard')
  }

  return <DashboardContent user={user} />
}

