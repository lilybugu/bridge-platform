'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { trainingCourseSchema } from '@/lib/validations/training'
import type { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { Loader2, Plus, X } from 'lucide-react'
import { createCourse, updateCourse } from '@/lib/actions/courses'
import type { TrainingCourse } from '@/types/database'

type CourseFormData = z.infer<typeof trainingCourseSchema>

interface CourseFormProps {
  course?: TrainingCourse
  mode: 'create' | 'edit'
}

export function CourseForm({ course, mode }: CourseFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const form = useForm<CourseFormData>({
    resolver: zodResolver(trainingCourseSchema),
    defaultValues: course
      ? {
          title: course.title,
          title_cn: course.title_cn || '',
          description: course.description,
          course_type: course.course_type,
          target_skills: course.target_skills || [],
          video_url: course.video_url || '',
          course_materials: course.course_materials || [],
          duration_hours: course.duration_hours || undefined,
          training_location: course.training_location || '',
          training_schedule: course.training_schedule || [],
          max_participants: course.max_participants || undefined,
          difficulty_level: course.difficulty_level || undefined,
          language: course.language || '',
          price: course.price || undefined,
          currency: course.currency || 'BRL',
          has_certificate: course.has_certificate || false,
          certificate_name: course.certificate_name || '',
          status: course.status || 'draft',
        }
      : {
          title: '',
          title_cn: '',
          description: '',
          course_type: 'online',
          target_skills: [],
          video_url: '',
          course_materials: [],
          training_location: '',
          training_schedule: [],
          difficulty_level: 'beginner',
          language: '葡萄牙语',
          price: 0,
          currency: 'BRL',
          has_certificate: false,
          certificate_name: '',
          status: 'draft',
        },
  })

  const courseType = form.watch('course_type')
  const hasCertificate = form.watch('has_certificate')

  const onSubmit = async (data: CourseFormData) => {
    setIsSubmitting(true)
    setError(null)

    try {
      let result
      if (mode === 'create') {
        result = await createCourse(data)
      } else if (course) {
        result = await updateCourse(course.id, data)
      }

      if (result?.error) {
        setError(result.error)
      } else {
        router.push('/trainer/courses')
        router.refresh()
      }
    } catch (err) {
      setError('操作失败，请重试')
    } finally {
      setIsSubmitting(false)
    }
  }

  // 技能标签管理
  const [skillInput, setSkillInput] = useState('')
  const addSkill = () => {
    if (skillInput.trim()) {
      const currentSkills = form.getValues('target_skills')
      if (!currentSkills.includes(skillInput.trim())) {
        form.setValue('target_skills', [...currentSkills, skillInput.trim()])
        setSkillInput('')
      }
    }
  }
  const removeSkill = (skill: string) => {
    const currentSkills = form.getValues('target_skills')
    form.setValue(
      'target_skills',
      currentSkills.filter((s) => s !== skill)
    )
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</div>
      )}

      {/* 基本信息 */}
      <Card className="p-6">
        <h2 className="mb-4 text-lg font-semibold">基本信息</h2>
        <div className="space-y-4">
          <div>
            <Label htmlFor="title">课程标题（葡萄牙语）*</Label>
            <Input
              id="title"
              {...form.register('title')}
              placeholder="例如：Desenvolvimento Web com React"
            />
            {form.formState.errors.title && (
              <p className="mt-1 text-sm text-red-600">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="title_cn">课程标题（中文）</Label>
            <Input
              id="title_cn"
              {...form.register('title_cn')}
              placeholder="例如：React Web开发"
            />
          </div>

          <div>
            <Label htmlFor="description">课程描述*</Label>
            <Textarea
              id="description"
              {...form.register('description')}
              placeholder="详细描述课程内容、学习目标、适合人群等..."
              rows={6}
            />
            {form.formState.errors.description && (
              <p className="mt-1 text-sm text-red-600">
                {form.formState.errors.description.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="course_type">课程类型*</Label>
              <Select
                value={form.watch('course_type')}
                onValueChange={(value) =>
                  form.setValue('course_type', value as 'online' | 'offline' | 'hybrid')
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="online">线上课程</SelectItem>
                  <SelectItem value="offline">线下课程</SelectItem>
                  <SelectItem value="hybrid">混合课程</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="difficulty_level">难度等级</Label>
              <Select
                value={form.watch('difficulty_level')}
                onValueChange={(value) =>
                  form.setValue(
                    'difficulty_level',
                    value as 'beginner' | 'intermediate' | 'advanced'
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">初级</SelectItem>
                  <SelectItem value="intermediate">中级</SelectItem>
                  <SelectItem value="advanced">高级</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="language">授课语言</Label>
              <Input
                id="language"
                {...form.register('language')}
                placeholder="例如：葡萄牙语"
              />
            </div>

            <div>
              <Label htmlFor="duration_hours">课程时长（小时）</Label>
              <Input
                id="duration_hours"
                type="number"
                {...form.register('duration_hours', { valueAsNumber: true })}
                placeholder="例如：40"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* 技能标签 */}
      <Card className="p-6">
        <h2 className="mb-4 text-lg font-semibold">技能标签*</h2>
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              placeholder="输入技能标签，例如：Python, JavaScript"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addSkill()
                }
              }}
            />
            <Button type="button" onClick={addSkill} variant="outline">
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {form.watch('target_skills').map((skill) => (
              <div
                key={skill}
                className="flex items-center gap-1 rounded-full bg-teal-100 px-3 py-1 text-sm text-teal-700"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="ml-1 hover:text-teal-900"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>

          {form.formState.errors.target_skills && (
            <p className="text-sm text-red-600">
              {form.formState.errors.target_skills.message}
            </p>
          )}
        </div>
      </Card>

      {/* 线上课程字段 */}
      {(courseType === 'online' || courseType === 'hybrid') && (
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold">线上课程设置</h2>
          <div className="space-y-4">
            <div>
              <Label htmlFor="video_url">视频链接{courseType === 'online' && '*'}</Label>
              <Input
                id="video_url"
                {...form.register('video_url')}
                placeholder="YouTube, Vimeo 或其他视频平台链接"
              />
              {form.formState.errors.video_url && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.video_url.message}
                </p>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* 线下课程字段 */}
      {(courseType === 'offline' || courseType === 'hybrid') && (
        <Card className="p-6">
          <h2 className="mb-4 text-lg font-semibold">线下课程设置</h2>
          <div className="space-y-4">
            <div>
              <Label htmlFor="training_location">培训地点{courseType === 'offline' && '*'}</Label>
              <Input
                id="training_location"
                {...form.register('training_location')}
                placeholder="例如：圣保罗市中心培训中心"
              />
              {form.formState.errors.training_location && (
                <p className="mt-1 text-sm text-red-600">
                  {form.formState.errors.training_location.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="max_participants">最大参与人数</Label>
              <Input
                id="max_participants"
                type="number"
                {...form.register('max_participants', { valueAsNumber: true })}
                placeholder="例如：30"
              />
            </div>
          </div>
        </Card>
      )}

      {/* 价格设置 */}
      <Card className="p-6">
        <h2 className="mb-4 text-lg font-semibold">价格设置</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="price">价格（0表示免费）</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              {...form.register('price', { valueAsNumber: true })}
              placeholder="0.00"
            />
          </div>

          <div>
            <Label htmlFor="currency">货币</Label>
            <Select
              value={form.watch('currency')}
              onValueChange={(value) => form.setValue('currency', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BRL">巴西雷亚尔 (BRL)</SelectItem>
                <SelectItem value="USD">美元 (USD)</SelectItem>
                <SelectItem value="CNY">人民币 (CNY)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* 证书设置 */}
      <Card className="p-6">
        <h2 className="mb-4 text-lg font-semibold">证书设置</h2>
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="has_certificate"
              {...form.register('has_certificate')}
              className="h-4 w-4 rounded border-gray-300"
            />
            <Label htmlFor="has_certificate" className="cursor-pointer">
              完成课程后颁发证书
            </Label>
          </div>

          {hasCertificate && (
            <div>
              <Label htmlFor="certificate_name">证书名称</Label>
              <Input
                id="certificate_name"
                {...form.register('certificate_name')}
                placeholder="例如：React Web开发专业证书"
              />
            </div>
          )}
        </div>
      </Card>

      {/* 发布状态 */}
      <Card className="p-6">
        <h2 className="mb-4 text-lg font-semibold">发布状态</h2>
        <div>
          <Label htmlFor="status">状态</Label>
          <Select
            value={form.watch('status')}
            onValueChange={(value) =>
              form.setValue('status', value as 'active' | 'inactive' | 'draft')
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">草稿</SelectItem>
              <SelectItem value="active">已发布</SelectItem>
              <SelectItem value="inactive">已下架</SelectItem>
            </SelectContent>
          </Select>
          <p className="mt-2 text-sm text-gray-600">
            {form.watch('status') === 'draft' && '草稿状态的课程不会在课程列表中显示'}
            {form.watch('status') === 'active' && '已发布的课程会在课程列表中显示，学员可以报名'}
            {form.watch('status') === 'inactive' && '已下架的课程不会在课程列表中显示'}
          </p>
        </div>
      </Card>

      {/* 提交按钮 */}
      <div className="flex gap-4">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="bg-gradient-to-r from-teal-500 to-cyan-600"
        >
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {mode === 'create' ? '创建课程' : '保存修改'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isSubmitting}
        >
          取消
        </Button>
      </div>
    </form>
  )
}

