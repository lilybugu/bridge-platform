'use client'

import { useState } from 'react'
import { ApplicationWithJobseeker } from '@/types/database'
import { updateApplicationStatus } from '@/lib/actions/applications'
import { MapPin, Mail, Phone, Calendar, FileText, Briefcase, GraduationCap, Globe } from 'lucide-react'

interface CandidateCardProps {
  application: ApplicationWithJobseeker
  showJobInfo?: boolean
}

export function CandidateCard({ application, showJobInfo = false }: CandidateCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [currentStatus, setCurrentStatus] = useState(application.status)

  const jobseeker = application.jobseeker
  const user = jobseeker.user

  // 格式化日期
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return '今天'
    if (diffDays === 1) return '昨天'
    if (diffDays < 7) return `${diffDays}天前`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}周前`
    if (diffDays < 365) return `${Math.floor(diffDays / 30)}个月前`
    return `${Math.floor(diffDays / 365)}年前`
  }

  // 状态标签样式
  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-700',
      reviewed: 'bg-blue-100 text-blue-700',
      accepted: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
    }
    const labels = {
      pending: '待处理',
      reviewed: '已查看',
      accepted: '已录用',
      rejected: '未通过',
    }
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    )
  }

  // 更新状态
  const handleStatusUpdate = async (newStatus: 'pending' | 'reviewed' | 'accepted' | 'rejected') => {
    setIsUpdating(true)
    const result = await updateApplicationStatus(application.id, newStatus)
    setIsUpdating(false)

    if (result.error) {
      alert(result.error)
    } else {
      setCurrentStatus(newStatus)
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
      {/* 头部：候选人基本信息 */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-xl font-semibold text-gray-900">{user.full_name}</h3>
            {getStatusBadge(currentStatus)}
          </div>
          
          {/* 联系方式 */}
          <div className="space-y-1 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              <a href={`mailto:${user.email}`} className="hover:text-teal-600">
                {user.email}
              </a>
            </div>
            {user.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                <a href={`tel:${user.phone}`} className="hover:text-teal-600">
                  {user.phone}
                </a>
              </div>
            )}
            {jobseeker.location && (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>{jobseeker.location}</span>
              </div>
            )}
          </div>
        </div>

        {/* 申请时间 */}
        <div className="text-sm text-gray-500 flex items-center gap-1">
          <Calendar className="w-4 h-4" />
          {formatDate(application.applied_at)}
        </div>
      </div>

      {/* 职位信息（可选） */}
      {showJobInfo && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="text-sm text-gray-600">
            申请职位：
            <span className="font-medium text-gray-900 ml-2">
              {application.job.title}
              {application.job.title_cn && ` (${application.job.title_cn})`}
            </span>
          </div>
        </div>
      )}

      {/* 候选人资料摘要 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {/* 教育背景 */}
        {jobseeker.education && jobseeker.education.length > 0 && (
          <div className="flex items-start gap-2">
            <GraduationCap className="w-5 h-5 text-teal-600 mt-0.5" />
            <div>
              <div className="text-sm font-medium text-gray-700">教育背景</div>
              <div className="text-sm text-gray-600">
                {jobseeker.education[0].school}
              </div>
              <div className="text-xs text-gray-500">
                {jobseeker.education[0].degree} · {jobseeker.education[0].major}
              </div>
            </div>
          </div>
        )}

        {/* 工作经验 */}
        {jobseeker.experience && jobseeker.experience.length > 0 && (
          <div className="flex items-start gap-2">
            <Briefcase className="w-5 h-5 text-teal-600 mt-0.5" />
            <div>
              <div className="text-sm font-medium text-gray-700">工作经验</div>
              <div className="text-sm text-gray-600">
                {jobseeker.experience[0].company}
              </div>
              <div className="text-xs text-gray-500">
                {jobseeker.experience[0].position}
              </div>
            </div>
          </div>
        )}

        {/* 语言能力 */}
        {jobseeker.languages && jobseeker.languages.length > 0 && (
          <div className="flex items-start gap-2">
            <Globe className="w-5 h-5 text-teal-600 mt-0.5" />
            <div>
              <div className="text-sm font-medium text-gray-700">语言能力</div>
              <div className="text-sm text-gray-600">
                {jobseeker.languages.map((lang: any) => `${lang.language} (${lang.proficiency})`).join(', ')}
              </div>
            </div>
          </div>
        )}

        {/* 国籍 */}
        {jobseeker.nationality && (
          <div className="flex items-start gap-2">
            <Globe className="w-5 h-5 text-teal-600 mt-0.5" />
            <div>
              <div className="text-sm font-medium text-gray-700">国籍</div>
              <div className="text-sm text-gray-600">{jobseeker.nationality}</div>
            </div>
          </div>
        )}
      </div>

      {/* 技能标签 */}
      {jobseeker.skills && jobseeker.skills.length > 0 && (
        <div className="mb-4">
          <div className="text-sm font-medium text-gray-700 mb-2">技能</div>
          <div className="flex flex-wrap gap-2">
            {jobseeker.skills.slice(0, 8).map((skill: string, index: number) => (
              <span
                key={index}
                className="px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-sm"
              >
                {skill}
              </span>
            ))}
            {jobseeker.skills.length > 8 && (
              <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">
                +{jobseeker.skills.length - 8}
              </span>
            )}
          </div>
        </div>
      )}

      {/* 求职信 */}
      {application.cover_letter && (
        <div className="mb-4">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-2 text-sm font-medium text-teal-600 hover:text-teal-700"
          >
            <FileText className="w-4 h-4" />
            {isExpanded ? '收起求职信' : '查看求职信'}
          </button>
          {isExpanded && (
            <div className="mt-2 p-4 bg-gray-50 rounded-lg text-sm text-gray-700 whitespace-pre-wrap">
              {application.cover_letter}
            </div>
          )}
        </div>
      )}

      {/* 操作按钮 */}
      <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
        <button
          onClick={() => handleStatusUpdate('reviewed')}
          disabled={isUpdating || currentStatus === 'reviewed'}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-medium transition-colors"
        >
          标记为已查看
        </button>
        <button
          onClick={() => handleStatusUpdate('accepted')}
          disabled={isUpdating || currentStatus === 'accepted'}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-medium transition-colors"
        >
          录用
        </button>
        <button
          onClick={() => handleStatusUpdate('rejected')}
          disabled={isUpdating || currentStatus === 'rejected'}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-medium transition-colors"
        >
          拒绝
        </button>
        <button
          onClick={() => handleStatusUpdate('pending')}
          disabled={isUpdating || currentStatus === 'pending'}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-medium transition-colors"
        >
          重置为待处理
        </button>
      </div>
    </div>
  )
}

