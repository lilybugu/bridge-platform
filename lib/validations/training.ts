import { z } from 'zod'

// ============================================
// 培训机构相关验证
// ============================================

// 机构资质验证
export const certificationSchema = z.object({
  name: z.string().min(1, '资质名称不能为空'),
  issuer: z.string().min(1, '颁发机构不能为空'),
  issueDate: z.string().min(1, '颁发日期不能为空'),
  expiryDate: z.string().optional(),
  certificateUrl: z.string().url('请输入有效的URL').optional().or(z.literal('')),
})

// 培训机构资料验证
export const trainerProfileSchema = z.object({
  organization_name: z.string().min(2, '机构名称至少2个字符').max(255, '机构名称最多255个字符'),
  organization_name_cn: z.string().max(255, '中文名称最多255个字符').optional().or(z.literal('')),
  organization_type: z.enum(['company', 'institution', 'individual']).optional(),
  description: z.string().max(2000, '简介最多2000个字符').optional().or(z.literal('')),
  website: z.string().url('请输入有效的网址').optional().or(z.literal('')),
  logo_url: z.string().url('请输入有效的Logo URL').optional().or(z.literal('')),
  location: z.string().max(255, '地址最多255个字符').optional().or(z.literal('')),
  contact_person: z.string().max(255, '联系人最多255个字符').optional().or(z.literal('')),
  contact_email: z.string().email('请输入有效的邮箱').optional().or(z.literal('')),
  contact_phone: z.string().max(50, '电话最多50个字符').optional().or(z.literal('')),
  certifications: z.array(certificationSchema).default([]),
})

export type TrainerProfileFormData = z.infer<typeof trainerProfileSchema>

// ============================================
// 培训课程相关验证
// ============================================

// 课程资料验证
export const courseMaterialSchema = z.object({
  name: z.string().min(1, '资料名称不能为空'),
  type: z.enum(['pdf', 'video', 'document', 'link']),
  url: z.string().url('请输入有效的URL'),
  size: z.string().optional(),
})

// 培训时间安排验证
export const trainingScheduleSchema = z.object({
  date: z.string().min(1, '日期不能为空'),
  startTime: z.string().min(1, '开始时间不能为空'),
  endTime: z.string().min(1, '结束时间不能为空'),
  location: z.string().optional(),
  topic: z.string().optional(),
})

// 培训课程验证
export const trainingCourseSchema = z.object({
  title: z.string().min(5, '课程标题至少5个字符').max(255, '课程标题最多255个字符'),
  title_cn: z.string().max(255, '中文标题最多255个字符').optional().or(z.literal('')),
  description: z.string().min(20, '课程描述至少20个字符').max(5000, '课程描述最多5000个字符'),
  course_type: z.enum(['online', 'offline', 'hybrid'], {
    required_error: '请选择课程类型',
  }),
  target_skills: z.array(z.string()).min(1, '至少添加一个技能标签'),
  
  // 线上课程字段
  video_url: z.string().url('请输入有效的视频URL').optional().or(z.literal('')),
  course_materials: z.array(courseMaterialSchema).default([]),
  duration_hours: z.number().min(0, '课程时长不能为负数').optional(),
  
  // 线下课程字段
  training_location: z.string().max(255, '培训地点最多255个字符').optional().or(z.literal('')),
  training_schedule: z.array(trainingScheduleSchema).default([]),
  max_participants: z.number().min(1, '最大参与人数至少为1').optional(),
  
  // 课程属性
  difficulty_level: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  language: z.string().max(50, '语言最多50个字符').optional().or(z.literal('')),
  price: z.number().min(0, '价格不能为负数').optional(),
  currency: z.string().default('BRL'),
  
  // 认证相关
  has_certificate: z.boolean().default(false),
  certificate_name: z.string().max(255, '证书名称最多255个字符').optional().or(z.literal('')),
  
  // 状态
  status: z.enum(['active', 'inactive', 'draft']).default('draft'),
}).refine(
  (data) => {
    // 如果是线上课程，必须有视频URL
    if (data.course_type === 'online' && !data.video_url) {
      return false
    }
    return true
  },
  {
    message: '线上课程必须提供视频URL',
    path: ['video_url'],
  }
).refine(
  (data) => {
    // 如果是线下课程，必须有培训地点和时间安排
    if (data.course_type === 'offline' && (!data.training_location || data.training_schedule.length === 0)) {
      return false
    }
    return true
  },
  {
    message: '线下课程必须提供培训地点和时间安排',
    path: ['training_location'],
  }
).refine(
  (data) => {
    // 如果提供证书，必须有证书名称
    if (data.has_certificate && !data.certificate_name) {
      return false
    }
    return true
  },
  {
    message: '提供证书时必须填写证书名称',
    path: ['certificate_name'],
  }
)

export type TrainingCourseFormData = z.infer<typeof trainingCourseSchema>

// ============================================
// 课程注册相关验证
// ============================================

export const courseEnrollmentSchema = z.object({
  course_id: z.string().uuid('无效的课程ID'),
})

export type CourseEnrollmentFormData = z.infer<typeof courseEnrollmentSchema>

// ============================================
// 课程测试相关验证
// ============================================

// 测试题目验证
export const assessmentQuestionSchema = z.object({
  id: z.string(),
  question: z.string().min(5, '问题至少5个字符'),
  type: z.enum(['multiple_choice', 'true_false', 'short_answer']),
  options: z.array(z.string()).optional(),
  correct_answer: z.union([z.string(), z.array(z.string())]),
  points: z.number().min(1, '分数至少为1'),
}).refine(
  (data) => {
    // 选择题必须有选项
    if (data.type === 'multiple_choice' && (!data.options || data.options.length < 2)) {
      return false
    }
    return true
  },
  {
    message: '选择题至少需要2个选项',
    path: ['options'],
  }
)

// 课程测试验证
export const courseAssessmentSchema = z.object({
  course_id: z.string().uuid('无效的课程ID'),
  title: z.string().min(3, '测试标题至少3个字符').max(255, '测试标题最多255个字符'),
  description: z.string().max(1000, '描述最多1000个字符').optional().or(z.literal('')),
  questions: z.array(assessmentQuestionSchema).min(1, '至少添加一道题目'),
  passing_score: z.number().min(0, '及格分数不能为负数').max(100, '及格分数不能超过100').default(70),
  time_limit_minutes: z.number().min(1, '时间限制至少1分钟').optional(),
})

export type CourseAssessmentFormData = z.infer<typeof courseAssessmentSchema>

// 测试答案提交验证
export const assessmentSubmissionSchema = z.object({
  assessment_id: z.string().uuid('无效的测试ID'),
  enrollment_id: z.string().uuid('无效的注册ID'),
  answers: z.record(z.union([z.string(), z.array(z.string())])),
  started_at: z.string(),
})

export type AssessmentSubmissionFormData = z.infer<typeof assessmentSubmissionSchema>

// ============================================
// 技能认证相关验证
// ============================================

export const skillCertificationSchema = z.object({
  jobseeker_id: z.string().uuid('无效的求职者ID'),
  course_id: z.string().uuid('无效的课程ID'),
  enrollment_id: z.string().uuid('无效的注册ID'),
  certificate_name: z.string().min(3, '证书名称至少3个字符'),
  skills_acquired: z.array(z.string()).min(1, '至少添加一个技能'),
  expires_at: z.string().optional(),
})

export type SkillCertificationFormData = z.infer<typeof skillCertificationSchema>

// ============================================
// 学习进度更新验证
// ============================================

export const learningProgressSchema = z.object({
  enrollment_id: z.string().uuid('无效的注册ID'),
  progress_percentage: z.number().min(0).max(100),
  learning_data: z.object({
    video_progress: z.record(z.object({
      watched_seconds: z.number(),
      total_seconds: z.number(),
      completed: z.boolean(),
    })).optional(),
    last_position: z.string().optional(),
    completed_chapters: z.array(z.string()).optional(),
  }).optional(),
})

export type LearningProgressFormData = z.infer<typeof learningProgressSchema>

