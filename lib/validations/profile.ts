import { z } from 'zod'

// 教育背景
export const educationSchema = z.object({
  degree: z.string(),
  school: z.string(),
  field: z.string(),
  startYear: z.string(),
  endYear: z.string(),
}).refine(
  (data) => {
    // 如果任何一个字段有值，则所有必填字段都必须有值
    const hasAnyValue = data.degree || data.school || data.field || data.startYear || data.endYear
    if (!hasAnyValue) return true // 允许全部为空
    return data.degree && data.school && data.field && data.startYear && data.endYear
  },
  {
    message: '请填写完整的教育背景信息',
  }
)

// 工作经验
export const experienceSchema = z.object({
  title: z.string(),
  company: z.string(),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  description: z.string().optional(),
}).refine(
  (data) => {
    // 如果任何一个字段有值，则所有必填字段都必须有值
    const hasAnyValue = data.title || data.company || data.location || data.startDate || data.endDate
    if (!hasAnyValue) return true // 允许全部为空
    return data.title && data.company && data.location && data.startDate && data.endDate
  },
  {
    message: '请填写完整的工作经验信息',
  }
)

// 语言能力
export const languageSchema = z.object({
  language: z.string(),
  level: z.enum(['Basic', 'Intermediate', 'Advanced', 'Native'], {
    required_error: '请选择语言水平',
  }),
}).refine(
  (data) => {
    // 如果语言有值，level也必须有值
    if (!data.language) return true
    return data.language && data.level
  },
  {
    message: '请填写完整的语言信息',
  }
)

// 求职者资料验证
export const jobseekerProfileSchema = z.object({
  fullName: z.string().min(1, '请输入姓名').min(2, '姓名至少2个字符'),
  nationality: z.string().min(1, '请输入国籍').min(2, '国籍至少2个字符'),
  location: z.string().min(1, '请输入所在地').min(2, '所在地至少2个字符'),
  phone: z.string().optional(),
  bio: z.string().max(500, '简介不超过500字').optional(),
  skills: z.array(z.string()).default([]),
  languages: z.array(languageSchema).default([]),
  education: z.array(educationSchema).default([]),
  experience: z.array(experienceSchema).default([]),
})

export type JobseekerProfileData = z.infer<typeof jobseekerProfileSchema>
export type Education = z.infer<typeof educationSchema>
export type Experience = z.infer<typeof experienceSchema>
export type Language = z.infer<typeof languageSchema>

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

