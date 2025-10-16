import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import {
  getRecommendations,
  getRecommendationStats,
} from '@/lib/actions/recommendations'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  Sparkles,
  MapPin,
  Briefcase,
  DollarSign,
  Award,
  RefreshCw,
  Eye,
  Send,
  TrendingUp,
} from 'lucide-react'
import RecommendationCard from '@/components/recommendation-card'
import RefreshButton from '@/components/refresh-recommendations-button'

export default async function RecommendationsPage() {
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

  if (userData?.user_type !== 'jobseeker') {
    redirect('/dashboard')
  }

  // 获取推荐列表和统计
  const recommendationsResult = await getRecommendations()
  const statsResult = await getRecommendationStats()

  const recommendations = recommendationsResult.recommendations || []
  const stats = statsResult.stats || {
    total: 0,
    unviewed: 0,
    applied: 0,
    byReason: { skill_match: 0, certification: 0 },
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部横幅 */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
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
                  <Sparkles className="h-6 w-6" />
                  <h1 className="text-3xl font-bold">智能推荐</h1>
                </div>
                <p className="mt-1 text-purple-100">
                  基于您的技能和认证为您推荐最匹配的职位
                </p>
              </div>
            </div>
            <RefreshButton />
          </div>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 grid gap-6 md:grid-cols-4">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">推荐职位</p>
                <p className="mt-1 text-3xl font-bold text-gray-900">
                  {stats.total}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">未查看</p>
                <p className="mt-1 text-3xl font-bold text-gray-900">
                  {stats.unviewed}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                <Eye className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">已申请</p>
                <p className="mt-1 text-3xl font-bold text-gray-900">
                  {stats.applied}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <Send className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">基于认证</p>
                <p className="mt-1 text-3xl font-bold text-gray-900">
                  {stats.byReason.certification}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
                <Award className="h-6 w-6 text-amber-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* 推荐列表 */}
        {recommendations.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
              <Sparkles className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="mb-2 text-lg font-medium text-gray-900">
              暂无推荐职位
            </h3>
            <p className="mb-6 text-sm text-gray-600">
              完善您的简历和技能，或参加培训课程获得认证，我们会为您推荐更多匹配的职位
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/profile">
                <Button variant="outline">完善简历</Button>
              </Link>
              <Link href="/courses">
                <Button className="bg-gradient-to-r from-purple-600 to-indigo-600">
                  浏览课程
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                为您推荐 {recommendations.length} 个职位
              </h2>
              <div className="text-sm text-gray-600">
                按匹配度排序
              </div>
            </div>

            <div className="space-y-4">
              {recommendations.map((recommendation: any) => (
                <RecommendationCard
                  key={recommendation.id}
                  recommendation={recommendation}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

