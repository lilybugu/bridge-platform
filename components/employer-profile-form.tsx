'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { employerProfileSchema, type EmployerProfileData } from '@/lib/validations/profile'
import { updateEmployerProfile } from '@/lib/actions/profile'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import type { EmployerProfile } from '@/types/database'

interface EmployerProfileFormProps {
  initialData: EmployerProfile | null
}

export function EmployerProfileForm({ initialData }: EmployerProfileFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EmployerProfileData>({
    resolver: zodResolver(employerProfileSchema),
    defaultValues: {
      companyName: initialData?.company_name || '',
      companyNameCn: initialData?.company_name_cn || '',
      industry: initialData?.industry || '',
      companySize: initialData?.company_size || '',
      website: initialData?.website || '',
      location: initialData?.location || '',
      description: initialData?.description || '',
      contactPerson: initialData?.contact_person || '',
    },
  })

  const onSubmit = async (data: EmployerProfileData) => {
    setIsSubmitting(true)
    setError('')

    const result = await updateEmployerProfile(data)

    if (result.error) {
      setError(result.error)
      setIsSubmitting(false)
    } else {
      router.push('/dashboard')
      router.refresh()
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* 公司名称（英文） */}
      <div>
        <Label htmlFor="companyName" className="text-gray-700">
          公司名称（英文） <span className="text-red-500">*</span>
        </Label>
        <Input
          id="companyName"
          {...register('companyName')}
          placeholder="例如：Tech Company Brazil"
          className="mt-1"
        />
        {errors.companyName && (
          <p className="mt-1 text-sm text-red-600">{errors.companyName.message}</p>
        )}
      </div>

      {/* 公司名称（中文） */}
      <div>
        <Label htmlFor="companyNameCn" className="text-gray-700">
          公司名称（中文）
        </Label>
        <Input
          id="companyNameCn"
          {...register('companyNameCn')}
          placeholder="例如：巴西科技公司"
          className="mt-1"
        />
        {errors.companyNameCn && (
          <p className="mt-1 text-sm text-red-600">{errors.companyNameCn.message}</p>
        )}
      </div>

      {/* 行业 */}
      <div>
        <Label htmlFor="industry" className="text-gray-700">
          行业 <span className="text-red-500">*</span>
        </Label>
        <select
          id="industry"
          {...register('industry')}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
        >
          <option value="">请选择行业</option>
          <option value="互联网/IT">互联网/IT</option>
          <option value="金融">金融</option>
          <option value="制造业">制造业</option>
          <option value="贸易/进出口">贸易/进出口</option>
          <option value="教育/培训">教育/培训</option>
          <option value="医疗/健康">医疗/健康</option>
          <option value="房地产/建筑">房地产/建筑</option>
          <option value="零售/电商">零售/电商</option>
          <option value="物流/运输">物流/运输</option>
          <option value="咨询/服务">咨询/服务</option>
          <option value="其他">其他</option>
        </select>
        {errors.industry && (
          <p className="mt-1 text-sm text-red-600">{errors.industry.message}</p>
        )}
      </div>

      {/* 公司规模 */}
      <div>
        <Label htmlFor="companySize" className="text-gray-700">
          公司规模
        </Label>
        <select
          id="companySize"
          {...register('companySize')}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
        >
          <option value="">请选择公司规模</option>
          <option value="1-50人">1-50人</option>
          <option value="51-200人">51-200人</option>
          <option value="201-500人">201-500人</option>
          <option value="501-1000人">501-1000人</option>
          <option value="1000人以上">1000人以上</option>
        </select>
        {errors.companySize && (
          <p className="mt-1 text-sm text-red-600">{errors.companySize.message}</p>
        )}
      </div>

      {/* 公司网站 */}
      <div>
        <Label htmlFor="website" className="text-gray-700">
          公司网站
        </Label>
        <Input
          id="website"
          type="url"
          {...register('website')}
          placeholder="https://www.example.com"
          className="mt-1"
        />
        {errors.website && (
          <p className="mt-1 text-sm text-red-600">{errors.website.message}</p>
        )}
      </div>

      {/* 公司地址 */}
      <div>
        <Label htmlFor="location" className="text-gray-700">
          公司地址 <span className="text-red-500">*</span>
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

      {/* 联系人 */}
      <div>
        <Label htmlFor="contactPerson" className="text-gray-700">
          联系人姓名 <span className="text-red-500">*</span>
        </Label>
        <Input
          id="contactPerson"
          {...register('contactPerson')}
          placeholder="例如：张三"
          className="mt-1"
        />
        {errors.contactPerson && (
          <p className="mt-1 text-sm text-red-600">{errors.contactPerson.message}</p>
        )}
      </div>

      {/* 公司简介 */}
      <div>
        <Label htmlFor="description" className="text-gray-700">
          公司简介
        </Label>
        <Textarea
          id="description"
          {...register('description')}
          placeholder="介绍您的公司文化、发展历程、核心业务等..."
          rows={6}
          className="mt-1"
        />
        <p className="mt-1 text-sm text-gray-500">最多1000字</p>
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      {/* 提交按钮 */}
      <div className="flex gap-4 pt-4">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white shadow-md shadow-teal-500/30"
        >
          {isSubmitting ? '保存中...' : '保存资料'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/dashboard')}
          className="px-8"
        >
          取消
        </Button>
      </div>
    </form>
  )
}

