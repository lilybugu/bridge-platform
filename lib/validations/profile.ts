import { z } from 'zod'

// 求职者资料验证
export const jobseekerProfileSchema = z.object({
  fullName: z.string().min(2, '姓名至少2个字符'),
  nationality: z.string().min(2, '请输入国籍'),
  location: z.string().min(2, '请输入所在地'),
  phone: z.string().optional(),
  bio: z.string().max(500, '简介不超过500字').optional(),
  skills: z.array(z.string()).default([]),
  languages: z.array(z.object({
    language: z.string(),
    level: z.enum(['basic', 'intermediate', 'advanced', 'native']),
  })).default([]),
})

export type JobseekerProfileData = z.infer<typeof jobseekerProfileSchema>

// 企业资料验证
export const employerProfileSchema = z.object({
  companyName: z.string().min(2, '公司名称至少2个字符'),
  companyNameCn: z.string().optional(),
  industry: z.string().min(2, '请选择行业'),
  companySize: z.string().optional(),
  website: z.string().url('请输入有效的网址').optional().or(z.literal('')),
  location: z.string().min(2, '请输入公司地址'),
  description: z.string().max(1000, '公司简介不超过1000字').optional(),
  contactPerson: z.string().min(2, '联系人姓名至少2个字符'),
})

export type EmployerProfileData = z.infer<typeof employerProfileSchema>

