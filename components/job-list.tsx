'use client'

import Link from 'next/link'
import { JobsResponse } from '@/lib/actions/jobs'
import { Badge } from '@/components/ui/badge'
import { useRouter, useSearchParams } from 'next/navigation'

interface JobListProps {
  jobsData: JobsResponse
}

export default function JobList({ jobsData }: JobListProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { jobs, total, page, totalPages } = jobsData

  // 处理分页
  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', newPage.toString())
    router.push(`/jobs?${params.toString()}`)
  }

  if (jobs.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-12 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          未找到匹配的职位
        </h3>
        <p className="text-gray-600 mb-6">
          尝试调整筛选条件或搜索关键词
        </p>
        <button
          onClick={() => router.push('/jobs')}
          className="px-6 py-2 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-lg hover:shadow-lg transition-shadow"
        >
          清除筛选
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 职位卡片列表 */}
      <div className="space-y-4">
        {jobs.map((job) => (
          <Link
            key={job.id}
            href={`/jobs/${job.id}`}
            className="block bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-6 border border-gray-100 hover:border-teal-200"
          >
            {/* 职位标题和公司 */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900 mb-1 hover:text-teal-600 transition-colors">
                  {job.title}
                </h3>
                <div className="flex items-center gap-2 text-gray-600">
                  <span className="font-medium">{job.employer.company_name}</span>
                  {job.location && (
                    <>
                      <span className="text-gray-400">•</span>
                      <span className="flex items-center gap-1">
                        📍 {job.location}
                      </span>
                    </>
                  )}
                </div>
              </div>
              {job.salary_range && (
                <div className="text-right">
                  <div className="text-lg font-semibold text-teal-600">
                    {job.salary_range}
                  </div>
                  <div className="text-xs text-gray-500">BRL/月</div>
                </div>
              )}
            </div>

            {/* 职位描述 */}
            <p className="text-gray-600 mb-4 line-clamp-2">
              {job.description}
            </p>

            {/* 标签 */}
            <div className="flex flex-wrap gap-2 mb-4">
              {job.employment_type && (
                <Badge variant="outline" className="border-teal-200 text-teal-700">
                  {getEmploymentTypeLabel(job.employment_type)}
                </Badge>
              )}
              {job.required_skills.slice(0, 5).map((skill) => (
                <Badge key={skill} variant="secondary" className="bg-cyan-50 text-cyan-700">
                  {skill}
                </Badge>
              ))}
              {job.required_skills.length > 5 && (
                <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                  +{job.required_skills.length - 5} 更多
                </Badge>
              )}
            </div>

            {/* 发布时间 */}
            <div className="text-sm text-gray-500">
              发布于 {formatDate(job.created_at)}
            </div>
          </Link>
        ))}
      </div>

      {/* 分页 */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-6">
          <button
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 1}
            className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            上一页
          </button>
          
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => {
                // 显示当前页前后2页
                return p === 1 || p === totalPages || Math.abs(p - page) <= 2
              })
              .map((p, index, array) => {
                // 添加省略号
                if (index > 0 && p - array[index - 1] > 1) {
                  return (
                    <span key={`ellipsis-${p}`} className="px-2 text-gray-500">
                      ...
                    </span>
                  )
                }
                return (
                  <button
                    key={p}
                    onClick={() => handlePageChange(p)}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      p === page
                        ? 'bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-md'
                        : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {p}
                  </button>
                )
              })}
          </div>

          <button
            onClick={() => handlePageChange(page + 1)}
            disabled={page === totalPages}
            className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            下一页
          </button>
        </div>
      )}

      {/* 分页信息 */}
      <div className="text-center text-sm text-gray-600">
        显示 {(page - 1) * jobsData.pageSize + 1} - {Math.min(page * jobsData.pageSize, total)} 条，
        共 {total} 条职位
      </div>
    </div>
  )
}

// 辅助函数：格式化雇佣类型
function getEmploymentTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    'full-time': '全职',
    'part-time': '兼职',
    'contract': '合同',
    'internship': '实习',
  }
  return labels[type] || type
}

// 辅助函数：格式化日期
function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - date.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return '今天'
  if (diffDays === 1) return '昨天'
  if (diffDays < 7) return `${diffDays} 天前`
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} 周前`
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} 个月前`
  return date.toLocaleDateString('zh-CN')
}

