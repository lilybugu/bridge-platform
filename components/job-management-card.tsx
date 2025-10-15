'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { deleteJob } from '@/lib/actions/jobs'
import type { Job } from '@/types/database'

interface JobManagementCardProps {
  job: Job
}

export function JobManagementCard({ job }: JobManagementCardProps) {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm('确定要删除此职位吗？此操作不可恢复，所有相关申请也将被删除。')) {
      return
    }

    setIsDeleting(true)
    const result = await deleteJob(job.id)

    if (result.error) {
      alert(result.error)
      setIsDeleting(false)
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
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-xl font-semibold text-gray-900">{job.title}</h3>
              {getStatusBadge(job.status)}
            </div>
            {job.title_cn && (
              <div className="text-gray-600 mb-2">{job.title_cn}</div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mb-4 text-sm text-gray-600">
          {job.location && (
            <span className="flex items-center gap-1">
              📍 {job.location}
            </span>
          )}
          {job.employment_type && (
            <span className="flex items-center gap-1">
              💼 {getEmploymentTypeLabel(job.employment_type)}
            </span>
          )}
          {job.salary_range && (
            <span className="flex items-center gap-1">
              💰 {job.salary_range} BRL/月
            </span>
          )}
          <span className="flex items-center gap-1">
            📅 发布于 {formatDate(job.created_at)}
          </span>
        </div>

        {/* 技能标签 */}
        {job.required_skills.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {job.required_skills.slice(0, 5).map((skill) => (
              <Badge
                key={skill}
                variant="secondary"
                className="bg-cyan-50 text-cyan-700 text-xs"
              >
                {skill}
              </Badge>
            ))}
            {job.required_skills.length > 5 && (
              <Badge variant="secondary" className="bg-gray-100 text-gray-600 text-xs">
                +{job.required_skills.length - 5}
              </Badge>
            )}
          </div>
        )}

        {/* 职位描述预览 */}
        <p className="text-sm text-gray-600 line-clamp-2 mb-4">
          {job.description}
        </p>

        {/* 操作按钮 */}
        <div className="flex gap-3 pt-4 border-t border-gray-100">
          <Link
            href={`/jobs/${job.id}`}
            className="flex-1 px-4 py-2 text-center text-sm font-medium text-teal-600 hover:text-teal-700 hover:bg-teal-50 rounded-lg transition-colors border border-teal-200"
          >
            查看详情
          </Link>
          <Link
            href={`/employer/jobs/${job.id}/edit`}
            className="flex-1 px-4 py-2 text-center text-sm font-medium text-cyan-600 hover:text-cyan-700 hover:bg-cyan-50 rounded-lg transition-colors border border-cyan-200"
          >
            编辑职位
          </Link>
          <Link
            href={`/employer/jobs/${job.id}/applications`}
            className="flex-1 px-4 py-2 text-center text-sm font-medium text-gray-600 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors border border-gray-200"
          >
            查看申请
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
          >
            {isDeleting ? '删除中...' : '删除'}
          </Button>
        </div>
      </div>
    </div>
  )
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'active':
      return (
        <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
          招聘中
        </Badge>
      )
    case 'draft':
      return (
        <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100">
          草稿
        </Badge>
      )
    case 'closed':
      return (
        <Badge className="bg-red-100 text-red-700 hover:bg-red-100">
          已关闭
        </Badge>
      )
    default:
      return null
  }
}

function getEmploymentTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    'full-time': '全职',
    'part-time': '兼职',
    'contract': '合同工',
    'internship': '实习',
    'remote': '远程',
  }
  return labels[type] || type
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - date.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return '今天'
  } else if (diffDays === 1) {
    return '昨天'
  } else if (diffDays < 7) {
    return `${diffDays}天前`
  } else if (diffDays < 30) {
    return `${Math.floor(diffDays / 7)}周前`
  } else if (diffDays < 365) {
    return `${Math.floor(diffDays / 30)}个月前`
  } else {
    return date.toLocaleDateString('zh-CN')
  }
}

