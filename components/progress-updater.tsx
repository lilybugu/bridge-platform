'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { updateLearningProgress } from '@/lib/actions/learning'
import { Loader2, Save, CheckCircle } from 'lucide-react'

interface ProgressUpdaterProps {
  courseId: string
  currentProgress: number
  enrollmentStatus: string
}

export function ProgressUpdater({
  courseId,
  currentProgress,
  enrollmentStatus,
}: ProgressUpdaterProps) {
  const router = useRouter()
  const [progress, setProgress] = useState(currentProgress)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleUpdate = async () => {
    setLoading(true)
    setError('')
    setSuccess(false)

    const result = await updateLearningProgress(courseId, progress)

    if (result.error) {
      setError(result.error)
    } else {
      setSuccess(true)
      router.refresh()
      setTimeout(() => setSuccess(false), 3000)
    }

    setLoading(false)
  }

  // 如果已完成，不显示更新控件
  if (enrollmentStatus === 'completed') {
    return (
      <div className="flex items-center justify-center gap-2 rounded-lg bg-green-100 px-4 py-3 text-green-700">
        <CheckCircle className="h-5 w-5" />
        <span className="font-medium">课程已完成</span>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <Slider
            value={[progress]}
            onValueChange={(value) => setProgress(value[0])}
            max={100}
            step={5}
            className="cursor-pointer"
          />
        </div>
        <span className="w-12 text-right text-sm font-medium text-gray-700">
          {progress}%
        </span>
      </div>

      <div className="flex items-center gap-3">
        <Button
          onClick={handleUpdate}
          disabled={loading || progress === currentProgress}
          className="gap-2 bg-gradient-to-r from-teal-500 to-cyan-600"
          size="sm"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              保存中...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              保存进度
            </>
          )}
        </Button>

        {success && (
          <span className="flex items-center gap-1 text-sm text-green-600">
            <CheckCircle className="h-4 w-4" />
            已保存
          </span>
        )}

        {error && <span className="text-sm text-red-600">{error}</span>}
      </div>

      <p className="text-xs text-gray-500">
        拖动滑块更新您的学习进度，达到100%将自动标记为已完成
      </p>
    </div>
  )
}

