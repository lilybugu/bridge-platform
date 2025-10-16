'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { RefreshCw } from 'lucide-react'
import { generateRecommendations } from '@/lib/actions/recommendations'

export default function RefreshButton() {
  const router = useRouter()
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = async () => {
    setIsRefreshing(true)

    try {
      const result = await generateRecommendations()

      if (result.error) {
        alert(`生成推荐失败: ${result.error}`)
        setIsRefreshing(false)
      } else {
        if (result.count === 0) {
          alert('暂无匹配的职位推荐，请完善您的简历或参加培训课程获得认证')
          setIsRefreshing(false)
        } else {
          alert(`成功生成 ${result.count} 个职位推荐！`)
          // 刷新页面数据
          setIsRefreshing(false)
          router.refresh()
        }
      }
    } catch (error) {
      console.error('刷新推荐失败:', error)
      alert('刷新推荐失败，请重试')
      setIsRefreshing(false)
    }
  }

  return (
    <Button
      onClick={handleRefresh}
      disabled={isRefreshing}
      variant="secondary"
      className="gap-2 bg-white text-purple-600 hover:bg-purple-50"
    >
      <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
      {isRefreshing ? '生成中...' : '刷新推荐'}
    </Button>
  )
}

