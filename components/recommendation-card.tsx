'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  MapPin,
  Briefcase,
  DollarSign,
  Award,
  Sparkles,
  ExternalLink,
  Send,
  Check,
} from 'lucide-react'
import { applyFromRecommendation, markRecommendationAsViewed } from '@/lib/actions/recommendations'
import { useRouter } from 'next/navigation'

interface RecommendationCardProps {
  recommendation: any
}

export default function RecommendationCard({ recommendation }: RecommendationCardProps) {
  const router = useRouter()
  const [isApplying, setIsApplying] = useState(false)
  const job = recommendation.jobs

  if (!job) return null

  const handleViewJob = async () => {
    // 标记为已查看
    if (!recommendation.is_viewed) {
      await markRecommendationAsViewed(recommendation.id)
    }
  }

  const handleApply = async () => {
    setIsApplying(true)
    const result = await applyFromRecommendation(recommendation.id)
    
    if (result.error) {
      alert(result.error)
    } else {
      alert('申请成功！')
      router.refresh()
    }
    
    setIsApplying(false)
  }

  // 匹配度颜色
  const getMatchColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100'
    if (score >= 60) return 'text-blue-600 bg-blue-100'
    if (score >= 40) return 'text-amber-600 bg-amber-100'
    return 'text-gray-600 bg-gray-100'
  }

  // 推荐原因标签
  const getReasonBadge = () => {
    if (recommendation.recommendation_reason === 'certification') {
      return (
        <Badge className="gap-1 bg-amber-100 text-amber-700 hover:bg-amber-200">
          <Award className="h-3 w-3" />
          基于认证推荐
        </Badge>
      )
    }
    return (
      <Badge className="gap-1 bg-purple-100 text-purple-700 hover:bg-purple-200">
        <Sparkles className="h-3 w-3" />
        技能匹配
      </Badge>
    )
  }

  return (
    <Card className={`p-6 transition-all hover:shadow-lg ${!recommendation.is_viewed ? 'border-l-4 border-l-purple-500' : ''}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* 标题和公司 */}
          <div className="mb-3 flex items-start justify-between">
            <div>
              <Link
                href={`/jobs/${job.id}`}
                onClick={handleViewJob}
                className="group"
              >
                <h3 className="text-xl font-semibold text-gray-900 group-hover:text-purple-600">
                  {job.title}
                  <ExternalLink className="ml-2 inline h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
                </h3>
              </Link>
              <p className="mt-1 text-gray-600">
                {job.employer_profiles?.company_name || '公司名称'}
              </p>
            </div>
            {!recommendation.is_viewed && (
              <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                新推荐
              </Badge>
            )}
          </div>

          {/* 匹配度和推荐原因 */}
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className={`flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${getMatchColor(recommendation.match_score)}`}>
              <TrendingUp className="h-4 w-4" />
              匹配度: {recommendation.match_score}%
            </div>
            {getReasonBadge()}
            {recommendation.skill_certifications && (
              <Badge variant="outline" className="gap-1">
                <Award className="h-3 w-3" />
                {recommendation.skill_certifications.certificate_name}
              </Badge>
            )}
          </div>

          {/* 匹配的技能 */}
          {recommendation.matched_skills && recommendation.matched_skills.length > 0 && (
            <div className="mb-4">
              <p className="mb-2 text-sm font-medium text-gray-700">匹配的技能：</p>
              <div className="flex flex-wrap gap-2">
                {recommendation.matched_skills.map((skill: string) => (
                  <Badge key={skill} variant="secondary" className="bg-green-50 text-green-700">
                    <Check className="mr-1 h-3 w-3" />
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* 职位信息 */}
          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            {job.location && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>{job.location}</span>
              </div>
            )}
            {job.employment_type && (
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4" />
                <span>
                  {job.employment_type === 'full-time' && '全职'}
                  {job.employment_type === 'part-time' && '兼职'}
                  {job.employment_type === 'contract' && '合同'}
                  {job.employment_type === 'internship' && '实习'}
                </span>
              </div>
            )}
            {job.salary_range && (
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                <span>{job.salary_range}</span>
              </div>
            )}
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="ml-6 flex flex-col gap-2">
          <Link href={`/jobs/${job.id}`} onClick={handleViewJob}>
            <Button variant="outline" size="sm" className="w-full gap-2">
              <ExternalLink className="h-4 w-4" />
              查看详情
            </Button>
          </Link>
          {recommendation.is_applied ? (
            <Button size="sm" disabled className="w-full gap-2 bg-green-600">
              <Check className="h-4 w-4" />
              已申请
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={handleApply}
              disabled={isApplying}
              className="w-full gap-2 bg-gradient-to-r from-purple-600 to-indigo-600"
            >
              <Send className="h-4 w-4" />
              {isApplying ? '申请中...' : '立即申请'}
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}

// TrendingUp 图标组件（如果没有的话）
function TrendingUp({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  )
}

