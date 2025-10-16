import { z } from 'zod'

// 登录表单验证
export const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(6, '密码至少6个字符'),
})

export type LoginFormData = z.infer<typeof loginSchema>

// 注册表单验证
export const registerSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(6, '密码至少6个字符'),
  confirmPassword: z.string(),
  fullName: z.string().min(2, '姓名至少2个字符'),
  phone: z.string().optional(),
  userType: z.enum(['jobseeker', 'employer', 'trainer'], {
    required_error: '请选择用户类型',
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: '两次密码输入不一致',
  path: ['confirmPassword'],
})

export type RegisterFormData = z.infer<typeof registerSchema>

