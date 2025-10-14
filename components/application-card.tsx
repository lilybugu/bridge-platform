'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { withdrawApplication } from '@/lib/actions/applications'
import type { ApplicationWithJob } from '@/types/database'

interface ApplicationCardProps {
  application: ApplicationWithJob
}

export function ApplicationCard({ application }: ApplicationCardProps) {
  const [isWithdrawing, setIsWithdrawing] = useState(false)
  const [showCoverLetter, setShowCoverLetter] = useState(false)

  const handleWithdraw = async () => {
    if (!confirm('确定要撤回此申请吗？此操作不可恢复。')) {
      return
    }

    setIsWithdrawing(true)
    const result = await withdrawApplication(application.id)

    if (result.error) {
      alert(result.error)
      setIsWithdrawing(false)
    } else {
      // 成功后页面会自动刷新
      window.location.reload()
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <Link
              href={`/jobs/${application.job.id}`}
              className="text-xl font-semibold text-gray-900 hover:text-teal-600 transition-colors"
            >
              {application.job.title}
            </Link>
            <div className="mt-1 text-gray-600">
              {application.job.employer.company_name}
            </div>
          </div>
          <div>
            {getStatusBadge(application.status)}
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mb-4 text-sm text-gray-600">
          {application.job.location && (
            <span className="flex items-center gap-1">
              📍 {application.job.location}
            </span>
          )}
          {application.job.salary_range && (
            <span className="flex items-center gap-1">
              💰 {application.job.salary_range} BRL/月
            </span>
          )}
          <span className="flex items-center gap-1">
            📅 申请于 {formatDate(application.applied_at)}
          </span>
        </div>

        {/* 技能标签 */}
        {application.job.required_skills.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {application.job.required_skills.slice(0, 5).map((skill) => (
              <Badge
                key={skill}
                variant="secondary"
                className="bg-cyan-50 text-cyan-700 text-xs"
              >
                {skill}
              </Badge>
            ))}
            {application.job.required_skills.length > 5 && (
              <Badge variant="secondary" className="bg-gray-100 text-gray-600 text-xs">
                +{application.job.required_skills.length - 5}
              </Badge>
            )}
          </div>
        )}

        {/* 求职信 */}
        {application.cover_letter && (
          <div className="mb-4">
            <button
              onClick={() => setShowCoverLetter(!showCoverLetter)}
              className="text-sm text-teal-600 hover:text-teal-700 font-medium"
            >
              {showCoverLetter ? '隐藏求职信 ▲' : '查看求职信 ▼'}
            </button>
            {showCoverLetter && (
              <div className="mt-2 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {application.cover_letter}
                </p>
              </div>
            )}
          </div>
        )}

        {/* 操作按钮 */}
        <div className="flex gap-3 pt-4 border-t border-gray-100">
          <Link
            href={`/jobs/${application.job.id}`}
            className="flex-1 px-4 py-2 text-center text-sm font-medium text-teal-600 hover:text-teal-700 hover:bg-teal-50 rounded-lg transition-colors border border-teal-200"
          >
            查看职位详情
          </Link>
          {application.status === 'pending' && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleWithdraw}
              disabled={isWithdrawing}
              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
            >
              {isWithdrawing ? '撤回中...' : '撤回申请'}
            </Button>
          )}
        </div>
      </div>

      {/* 状态说明 */}
      {application.status === 'accepted' && (
        <div className="bg-green-50 px-6 py-3 border-t border-green-100">
          <p className="text-sm text-green-800">
            🎉 恭喜！您的申请已被接受，请等待企业HR联系您。
          </p>
        </div>
      )}
      {application.status === 'rejected' && (
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            很遗憾，您的申请未被接受。继续努力，寻找更适合的机会！
          </p>
        </div>
      )}
    </div>
  )
}

// 辅助函数
function getStatusBadge(status: string) {
  const statusConfig: Record<
    string,
    { label: string; className: string }
  > = {
    pending: {
      label: '待处理',
      className: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    },
    reviewed: {
      label: '已查看',
      className: 'bg-blue-100 text-blue-800 border-blue-200',
    },
    accepted: {
      label: '已录用',
      className: 'bg-green-100 text-green-800 border-green-200',
    },
    rejected: {
      label: '未通过',
      className: 'bg-gray-100 text-gray-800 border-gray-200',
    },
  }

  const config = statusConfig[status] || statusConfig.pending

  return (
    <Badge variant="outline" className={config.className}>
      {config.label}
    </Badge>
  )
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

