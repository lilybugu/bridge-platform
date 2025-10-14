import { z } from 'zod'

// 职位发布验证
export const jobSchema = z.object({
  title: z.string().min(2, '职位名称至少2个字符'),
  titleCn: z.string().optional(),
  description: z.string().min(20, '职位描述至少20个字符'),
  requirements: z.string().optional(),
  requiredSkills: z.array(z.string()).default([]),
  location: z.string().min(2, '请输入工作地点'),
  employmentType: z.enum(['full-time', 'part-time', 'contract', 'internship']).optional(),
  salaryRange: z.string().optional(),
  status: z.enum(['active', 'closed', 'draft']).default('draft'),
})

export type JobFormData = z.infer<typeof jobSchema>

// 职位申请验证
export const applicationSchema = z.object({
  coverLetter: z.string().max(1000, '求职信不超过1000字').optional(),
})

export type ApplicationFormData = z.infer<typeof applicationSchema>

