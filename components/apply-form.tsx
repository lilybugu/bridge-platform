'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { applyForJob } from '@/lib/actions/applications'

interface ApplyFormProps {
  jobId: string
}

export function ApplyForm({ jobId }: ApplyFormProps) {
  const router = useRouter()
  const [coverLetter, setCoverLetter] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const result = await applyForJob(jobId, coverLetter)

      if (result.error) {
        setError(result.error)
        setIsSubmitting(false)
        return
      }

      // 申请成功，跳转到申请列表页面
      router.push('/jobseeker/applications?success=true')
    } catch (err) {
      console.error('申请失败:', err)
      setError('申请失败，请稍后重试')
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 求职信输入框 */}
      <div>
        <label htmlFor="coverLetter" className="block text-sm font-medium text-gray-700 mb-2">
          求职信 <span className="text-gray-400">(选填)</span>
        </label>
        <Textarea
          id="coverLetter"
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
          placeholder="请介绍您的优势、相关经验以及为什么对这个职位感兴趣...&#10;&#10;例如：&#10;尊敬的招聘经理，&#10;&#10;我对贵公司的全栈开发职位非常感兴趣。我有3年的React和Node.js开发经验，曾参与多个大型项目的开发...&#10;&#10;期待能有机会加入贵公司，为团队贡献我的技能和经验。&#10;&#10;此致&#10;敬礼"
          rows={12}
          maxLength={1000}
          className="resize-none"
        />
        <div className="mt-2 flex justify-between text-sm text-gray-500">
          <span>建议 200-500 字</span>
          <span>{coverLetter.length} / 1000</span>
        </div>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex gap-2">
            <span className="text-red-600">⚠️</span>
            <p className="text-sm text-red-800">{error}</p>
          </div>
        </div>
      )}

      {/* 提交按钮 */}
      <div className="flex gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isSubmitting}
          className="flex-1"
        >
          取消
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white shadow-md shadow-teal-500/30"
        >
          {isSubmitting ? '提交中...' : '提交申请'}
        </Button>
      </div>

      {/* 说明文字 */}
      <p className="text-xs text-gray-500 text-center">
        点击"提交申请"即表示您同意将您的简历信息发送给招聘方
      </p>
    </form>
  )
}

