'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { enrollCourse, unenrollCourse } from '@/lib/actions/course-browse'
import { CheckCircle, Loader2 } from 'lucide-react'

interface EnrollButtonProps {
  courseId: string
  enrolled: boolean
  enrollmentStatus?: string
  isFull?: boolean
}

export function EnrollButton({
  courseId,
  enrolled,
  enrollmentStatus,
  isFull,
}: EnrollButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleEnroll = async () => {
    setLoading(true)
    setError('')

    const result = await enrollCourse(courseId)

    if (result.error) {
      setError(result.error)
    } else {
      router.refresh()
    }

    // 无论成功或失败，都重置加载状态
    setLoading(false)
  }

  const handleUnenroll = async () => {
    if (!confirm('确定要取消报名吗？')) {
      return
    }

    setLoading(true)
    setError('')

    const result = await unenrollCourse(courseId)

    if (result.error) {
      setError(result.error)
    } else {
      router.refresh()
    }

    // 无论成功或失败，都重置加载状态
    setLoading(false)
  }

  // 已报名且未退出
  if (enrolled && enrollmentStatus !== 'dropped') {
    return (
      <div>
        <div className="mb-3 flex items-center justify-center gap-2 rounded-lg bg-green-100 px-4 py-3 text-green-700">
          <CheckCircle className="h-5 w-5" />
          <span className="font-medium">
            {enrollmentStatus === 'completed' ? '已完成' : '已报名'}
          </span>
        </div>
        {enrollmentStatus === 'enrolled' && (
          <Button
            variant="outline"
            className="w-full"
            onClick={handleUnenroll}
            disabled={loading}
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            取消报名
          </Button>
        )}
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>
    )
  }

  // 未报名
  return (
    <div>
      <Button
        className="w-full bg-gradient-to-r from-teal-500 to-cyan-600"
        onClick={handleEnroll}
        disabled={loading || isFull}
      >
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isFull ? '课程已满' : '立即报名'}
      </Button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  )
}

