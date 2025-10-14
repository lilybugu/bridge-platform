'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'

interface JobFiltersProps {
  allSkills: string[]
  allLocations: string[]
  currentFilters: {
    search: string
    location: string
    employmentType: string
    skills: string[]
  }
}

export default function JobFilters({
  allSkills,
  allLocations,
  currentFilters,
}: JobFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [search, setSearch] = useState(currentFilters.search)
  const [location, setLocation] = useState(currentFilters.location)
  const [employmentType, setEmploymentType] = useState(currentFilters.employmentType)
  const [selectedSkills, setSelectedSkills] = useState<string[]>(currentFilters.skills)

  // 应用筛选
  const applyFilters = () => {
    const params = new URLSearchParams()
    
    if (search) params.set('search', search)
    if (location) params.set('location', location)
    if (employmentType) params.set('employmentType', employmentType)
    if (selectedSkills.length > 0) params.set('skills', selectedSkills.join(','))
    
    router.push(`/jobs?${params.toString()}`)
  }

  // 清除所有筛选
  const clearFilters = () => {
    setSearch('')
    setLocation('')
    setEmploymentType('')
    setSelectedSkills([])
    router.push('/jobs')
  }

  // 切换技能选择
  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill)
        ? prev.filter((s) => s !== skill)
        : [...prev, skill]
    )
  }

  const hasActiveFilters =
    search || location || employmentType || selectedSkills.length > 0

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 sticky top-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">筛选条件</h3>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-sm text-teal-600 hover:text-teal-700 font-medium"
          >
            清除
          </button>
        )}
      </div>

      <div className="space-y-6">
        {/* 搜索 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            关键词搜索
          </label>
          <Input
            type="text"
            placeholder="职位名称或描述..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
            className="w-full"
          />
        </div>

        {/* 地点 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            工作地点
          </label>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          >
            <option value="">全部地点</option>
            {allLocations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        {/* 雇佣类型 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            雇佣类型
          </label>
          <select
            value={employmentType}
            onChange={(e) => setEmploymentType(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          >
            <option value="">全部类型</option>
            <option value="full-time">全职</option>
            <option value="part-time">兼职</option>
            <option value="contract">合同</option>
            <option value="internship">实习</option>
          </select>
        </div>

        {/* 技能标签 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            技能要求
          </label>
          <div className="max-h-64 overflow-y-auto space-y-2 border border-gray-200 rounded-lg p-3">
            {allSkills.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">
                暂无技能标签
              </p>
            ) : (
              allSkills.map((skill) => (
                <label
                  key={skill}
                  className="flex items-center gap-2 cursor-pointer hover:bg-teal-50 p-2 rounded transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedSkills.includes(skill)}
                    onChange={() => toggleSkill(skill)}
                    className="w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                  />
                  <span className="text-sm text-gray-700">{skill}</span>
                </label>
              ))
            )}
          </div>
          {selectedSkills.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {selectedSkills.map((skill) => (
                <Badge
                  key={skill}
                  variant="secondary"
                  className="bg-teal-100 text-teal-700 cursor-pointer hover:bg-teal-200"
                  onClick={() => toggleSkill(skill)}
                >
                  {skill} ×
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* 应用按钮 */}
        <button
          onClick={applyFilters}
          className="w-full px-4 py-3 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-lg font-medium hover:shadow-lg transition-shadow"
        >
          应用筛选
        </button>
      </div>
    </div>
  )
}

