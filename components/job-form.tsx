'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { jobSchema, type JobFormData } from '@/lib/validations/job'
import { createJob, updateJob } from '@/lib/actions/jobs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import type { Job } from '@/types/database'

interface JobFormProps {
  initialData?: Job
}

export function JobForm({ initialData }: JobFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [skillInput, setSkillInput] = useState('')
  const [skills, setSkills] = useState<string[]>(initialData?.required_skills || [])

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<JobFormData>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      title: initialData?.title || '',
      titleCn: initialData?.title_cn || '',
      description: initialData?.description || '',
      requirements: initialData?.requirements || '',
      requiredSkills: initialData?.required_skills || [],
      location: initialData?.location || '',
      employmentType: initialData?.employment_type || 'full-time',
      salaryRange: initialData?.salary_range || '',
      status: initialData?.status || 'draft',
    },
  })

  const onSubmit = async (data: JobFormData) => {
    setIsSubmitting(true)
    setError('')

    // 确保技能列表已更新
    data.requiredSkills = skills

    let result
    if (initialData) {
      // 更新职位
      result = await updateJob(initialData.id, {
        ...data,
        titleCn: data.titleCn || undefined,
        requirements: data.requirements || undefined,
        location: data.location || undefined,
        employmentType: data.employmentType || undefined,
        salaryRange: data.salaryRange || undefined,
      })
    } else {
      // 创建新职位
      result = await createJob({
        ...data,
        titleCn: data.titleCn || undefined,
        requirements: data.requirements || undefined,
        location: data.location || undefined,
        employmentType: data.employmentType || undefined,
        salaryRange: data.salaryRange || undefined,
      })
    }

    if (result.error) {
      setError(result.error)
      setIsSubmitting(false)
    } else {
      router.push('/employer/jobs')
      router.refresh()
    }
  }

  const addSkill = () => {
    const trimmedSkill = skillInput.trim()
    if (trimmedSkill && !skills.includes(trimmedSkill)) {
      const newSkills = [...skills, trimmedSkill]
      setSkills(newSkills)
      setValue('requiredSkills', newSkills)
      setSkillInput('')
    }
  }

  const removeSkill = (skillToRemove: string) => {
    const newSkills = skills.filter((skill) => skill !== skillToRemove)
    setSkills(newSkills)
    setValue('requiredSkills', newSkills)
  }

  const handleSkillKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addSkill()
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* 职位标题（英文） */}
      <div>
        <Label htmlFor="title" className="text-gray-700">
          职位标题（英文） <span className="text-red-500">*</span>
        </Label>
        <Input
          id="title"
          {...register('title')}
          placeholder="例如：Full Stack Developer"
          className="mt-1"
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      {/* 职位标题（中文） */}
      <div>
        <Label htmlFor="titleCn" className="text-gray-700">
          职位标题（中文）
        </Label>
        <Input
          id="titleCn"
          {...register('titleCn')}
          placeholder="例如：全栈开发工程师"
          className="mt-1"
        />
        {errors.titleCn && (
          <p className="mt-1 text-sm text-red-600">{errors.titleCn.message}</p>
        )}
      </div>

      {/* 工作地点 */}
      <div>
        <Label htmlFor="location" className="text-gray-700">
          工作地点 <span className="text-red-500">*</span>
        </Label>
        <Input
          id="location"
          {...register('location')}
          placeholder="例如：圣保罗，巴西"
          className="mt-1"
        />
        {errors.location && (
          <p className="mt-1 text-sm text-red-600">{errors.location.message}</p>
        )}
      </div>

      {/* 雇佣类型 */}
      <div>
        <Label htmlFor="employmentType" className="text-gray-700">
          雇佣类型 <span className="text-red-500">*</span>
        </Label>
        <select
          id="employmentType"
          {...register('employmentType')}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
        >
          <option value="full-time">全职</option>
          <option value="part-time">兼职</option>
          <option value="contract">合同工</option>
          <option value="internship">实习</option>
        </select>
        {errors.employmentType && (
          <p className="mt-1 text-sm text-red-600">{errors.employmentType.message}</p>
        )}
      </div>

      {/* 薪资范围 */}
      <div>
        <Label htmlFor="salaryRange" className="text-gray-700">
          薪资范围（BRL/月）
        </Label>
        <Input
          id="salaryRange"
          {...register('salaryRange')}
          placeholder="例如：5000-8000"
          className="mt-1"
        />
        {errors.salaryRange && (
          <p className="mt-1 text-sm text-red-600">{errors.salaryRange.message}</p>
        )}
      </div>

      {/* 职位描述 */}
      <div>
        <Label htmlFor="description" className="text-gray-700">
          职位描述 <span className="text-red-500">*</span>
        </Label>
        <Textarea
          id="description"
          {...register('description')}
          placeholder="详细描述工作内容、职责、工作环境等..."
          rows={6}
          className="mt-1"
        />
        <p className="mt-1 text-sm text-gray-500">至少50个字符</p>
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      {/* 任职要求 */}
      <div>
        <Label htmlFor="requirements" className="text-gray-700">
          任职要求
        </Label>
        <Textarea
          id="requirements"
          {...register('requirements')}
          placeholder="描述学历要求、工作经验、语言能力等..."
          rows={4}
          className="mt-1"
        />
        {errors.requirements && (
          <p className="mt-1 text-sm text-red-600">{errors.requirements.message}</p>
        )}
      </div>

      {/* 技能要求 */}
      <div>
        <Label htmlFor="skills" className="text-gray-700">
          技能要求 <span className="text-red-500">*</span>
        </Label>
        <div className="mt-1 flex gap-2">
          <Input
            id="skills"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyPress={handleSkillKeyPress}
            placeholder="输入技能后按回车添加"
            className="flex-1"
          />
          <Button type="button" onClick={addSkill} variant="outline">
            添加
          </Button>
        </div>
        {skills.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1 px-3 py-1 bg-cyan-100 text-cyan-700 rounded-full text-sm"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="hover:text-cyan-900"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
        {errors.requiredSkills && (
          <p className="mt-1 text-sm text-red-600">{errors.requiredSkills.message}</p>
        )}
      </div>

      {/* 职位状态 */}
      <div>
        <Label htmlFor="status" className="text-gray-700">
          职位状态 <span className="text-red-500">*</span>
        </Label>
        <select
          id="status"
          {...register('status')}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
        >
          <option value="draft">草稿（不公开）</option>
          <option value="active">招聘中（公开）</option>
          <option value="closed">已关闭</option>
        </select>
        {errors.status && (
          <p className="mt-1 text-sm text-red-600">{errors.status.message}</p>
        )}
      </div>

      {/* 提交按钮 */}
      <div className="flex gap-4 pt-4">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white shadow-md shadow-teal-500/30"
        >
          {isSubmitting ? '保存中...' : initialData ? '更新职位' : '发布职位'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/employer/jobs')}
          className="px-8"
        >
          取消
        </Button>
      </div>
    </form>
  )
}

