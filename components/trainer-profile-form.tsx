'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { trainerProfileSchema, type TrainerProfileFormData } from '@/lib/validations/training'
import { updateTrainerProfile } from '@/lib/actions/trainer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { Building2, Globe, MapPin, Phone, Mail, User, Award, Plus, X } from 'lucide-react'
import type { TrainerProfile } from '@/types/database'

interface TrainerProfileFormProps {
  initialData?: TrainerProfile | null
}

export function TrainerProfileForm({ initialData }: TrainerProfileFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState(false)

  const form = useForm<TrainerProfileFormData>({
    resolver: zodResolver(trainerProfileSchema),
    defaultValues: {
      organization_name: initialData?.organization_name || '',
      organization_name_cn: initialData?.organization_name_cn || '',
      organization_type: initialData?.organization_type || undefined,
      description: initialData?.description || '',
      website: initialData?.website || '',
      logo_url: initialData?.logo_url || '',
      location: initialData?.location || '',
      contact_person: initialData?.contact_person || '',
      contact_email: initialData?.contact_email || '',
      contact_phone: initialData?.contact_phone || '',
      certifications: initialData?.certifications || [],
    },
  })

  async function onSubmit(data: TrainerProfileFormData) {
    setIsLoading(true)
    setError('')
    setSuccess(false)

    const result = await updateTrainerProfile(data)

    if (result.error) {
      setError(result.error)
      setIsLoading(false)
    } else {
      setSuccess(true)
      setIsLoading(false)
      setTimeout(() => {
        router.push('/trainer/dashboard')
      }, 1500)
    }
  }

  // 添加资质
  const addCertification = () => {
    const current = form.getValues('certifications')
    form.setValue('certifications', [
      ...current,
      { name: '', issuer: '', issueDate: '', expiryDate: '', certificateUrl: '' },
    ])
  }

  // 删除资质
  const removeCertification = (index: number) => {
    const current = form.getValues('certifications')
    form.setValue(
      'certifications',
      current.filter((_, i) => i !== index)
    )
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* 基本信息 */}
        <Card className="p-6">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold">
            <Building2 className="h-5 w-5 text-teal-600" />
            机构基本信息
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="organization_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>机构名称 *</FormLabel>
                  <FormControl>
                    <Input placeholder="例如：TechEdu Brasil" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="organization_name_cn"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>机构中文名称</FormLabel>
                  <FormControl>
                    <Input placeholder="例如：巴西科技教育" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="organization_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>机构类型</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="请选择机构类型" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="company">公司</SelectItem>
                      <SelectItem value="institution">教育机构</SelectItem>
                      <SelectItem value="individual">个人培训师</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    所在地
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="例如：圣保罗，巴西" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="mt-4">
                <FormLabel>机构简介</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="介绍您的培训机构、教学理念、优势等..."
                    className="min-h-[120px]"
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  详细的机构介绍有助于吸引更多学员
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="website"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1">
                    <Globe className="h-4 w-4" />
                    官方网站
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="https://www.example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="logo_url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Logo URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://example.com/logo.png" {...field} />
                  </FormControl>
                  <FormDescription className="text-xs">
                    建议尺寸：200x200px
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </Card>

        {/* 联系信息 */}
        <Card className="p-6">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold">
            <User className="h-5 w-5 text-teal-600" />
            联系信息
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="contact_person"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>联系人</FormLabel>
                  <FormControl>
                    <Input placeholder="张三 / João Silva" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="contact_email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    联系邮箱
                  </FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="contact@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="contact_phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    联系电话
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="+55 11 98765-4321" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </Card>

        {/* 机构资质 */}
        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <Award className="h-5 w-5 text-teal-600" />
              机构资质
            </h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addCertification}
              className="flex items-center gap-1"
            >
              <Plus className="h-4 w-4" />
              添加资质
            </Button>
          </div>

          {form.watch('certifications').length === 0 ? (
            <p className="text-sm text-gray-500">暂无资质信息，点击"添加资质"按钮添加</p>
          ) : (
            <div className="space-y-4">
              {form.watch('certifications').map((_, index) => (
                <div key={index} className="rounded-lg border p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">
                      资质 {index + 1}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeCertification(index)}
                      className="h-8 w-8 p-0 text-red-600 hover:bg-red-50 hover:text-red-700"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name={`certifications.${index}.name`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">资质名称 *</FormLabel>
                          <FormControl>
                            <Input placeholder="例如：ISO 9001认证" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`certifications.${index}.issuer`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">颁发机构 *</FormLabel>
                          <FormControl>
                            <Input placeholder="例如：国际标准化组织" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`certifications.${index}.issueDate`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">颁发日期 *</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`certifications.${index}.expiryDate`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">到期日期</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* 错误和成功提示 */}
        {error && (
          <div className="rounded-md bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-md bg-green-50 p-4 text-sm text-green-600">
            ✓ 保存成功！正在跳转到 Dashboard...
          </div>
        )}

        {/* 提交按钮 */}
        <div className="flex gap-4">
          <Button
            type="submit"
            className="flex-1 bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700"
            disabled={isLoading}
          >
            {isLoading ? '保存中...' : '保存资料'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push('/trainer/dashboard')}
            disabled={isLoading}
          >
            取消
          </Button>
        </div>
      </form>
    </Form>
  )
}

