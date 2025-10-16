'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Search, X } from 'lucide-react'

export function CourseFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [courseType, setCourseType] = useState(searchParams.get('type') || '')
  const [difficulty, setDifficulty] = useState(searchParams.get('difficulty') || '')

  const applyFilters = () => {
    const params = new URLSearchParams()

    if (search) params.set('search', search)
    if (courseType) params.set('type', courseType)
    if (difficulty) params.set('difficulty', difficulty)

    router.push(`/courses?${params.toString()}`)
  }

  const clearFilters = () => {
    setSearch('')
    setCourseType('')
    setDifficulty('')
    router.push('/courses')
  }

  const hasFilters = search || courseType || difficulty

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">筛选课程</h3>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1">
            <X className="h-4 w-4" />
            清除
          </Button>
        )}
      </div>

      <div className="space-y-6">
        {/* 搜索 */}
        <div>
          <Label htmlFor="search" className="mb-2 block text-sm font-medium text-gray-700">
            搜索课程
          </Label>
          <div className="relative">
            <Input
              id="search"
              type="text"
              placeholder="课程名称或描述..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  applyFilters()
                }
              }}
              className="pr-10"
            />
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          </div>
        </div>

        {/* 课程类型 */}
        <div>
          <Label className="mb-2 block text-sm font-medium text-gray-700">课程类型</Label>
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="courseType"
                value=""
                checked={courseType === ''}
                onChange={(e) => setCourseType(e.target.value)}
                className="h-4 w-4 text-teal-600"
              />
              <span className="text-sm text-gray-700">全部</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="courseType"
                value="online"
                checked={courseType === 'online'}
                onChange={(e) => setCourseType(e.target.value)}
                className="h-4 w-4 text-teal-600"
              />
              <span className="text-sm text-gray-700">线上课程</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="courseType"
                value="offline"
                checked={courseType === 'offline'}
                onChange={(e) => setCourseType(e.target.value)}
                className="h-4 w-4 text-teal-600"
              />
              <span className="text-sm text-gray-700">线下课程</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="courseType"
                value="hybrid"
                checked={courseType === 'hybrid'}
                onChange={(e) => setCourseType(e.target.value)}
                className="h-4 w-4 text-teal-600"
              />
              <span className="text-sm text-gray-700">混合课程</span>
            </label>
          </div>
        </div>

        {/* 难度等级 */}
        <div>
          <Label className="mb-2 block text-sm font-medium text-gray-700">难度等级</Label>
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="difficulty"
                value=""
                checked={difficulty === ''}
                onChange={(e) => setDifficulty(e.target.value)}
                className="h-4 w-4 text-teal-600"
              />
              <span className="text-sm text-gray-700">全部</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="difficulty"
                value="beginner"
                checked={difficulty === 'beginner'}
                onChange={(e) => setDifficulty(e.target.value)}
                className="h-4 w-4 text-teal-600"
              />
              <span className="text-sm text-gray-700">初级</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="difficulty"
                value="intermediate"
                checked={difficulty === 'intermediate'}
                onChange={(e) => setDifficulty(e.target.value)}
                className="h-4 w-4 text-teal-600"
              />
              <span className="text-sm text-gray-700">中级</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="difficulty"
                value="advanced"
                checked={difficulty === 'advanced'}
                onChange={(e) => setDifficulty(e.target.value)}
                className="h-4 w-4 text-teal-600"
              />
              <span className="text-sm text-gray-700">高级</span>
            </label>
          </div>
        </div>

        {/* 应用按钮 */}
        <Button
          onClick={applyFilters}
          className="w-full bg-gradient-to-r from-teal-500 to-cyan-600"
        >
          应用筛选
        </Button>
      </div>
    </Card>
  )
}

