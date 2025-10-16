// 用户类型
export interface User {
  id: string
  email: string
  user_type: 'jobseeker' | 'employer' | 'trainer'
  full_name: string | null
  phone: string | null
  created_at: string
  updated_at: string
}

// 求职者资料
export interface JobseekerProfile {
  id: string
  user_id: string
  nationality: string | null
  location: string | null
  skills: string[]
  education: Education[]
  experience: Experience[]
  resume_url: string | null
  profile_photo_url: string | null
  languages: Language[]
  bio: string | null
  created_at: string
  updated_at: string
}

export interface Education {
  degree: string
  school: string
  field: string
  startYear: string
  endYear: string
}

export interface Experience {
  title: string
  company: string
  location: string
  startDate: string
  endDate: string
  description: string
}

export interface Language {
  language: string
  level: 'Basic' | 'Intermediate' | 'Advanced' | 'Native'
}

// 企业资料
export interface EmployerProfile {
  id: string
  user_id: string
  company_name: string
  company_name_cn: string | null
  industry: string | null
  company_size: string | null
  website: string | null
  description: string | null
  logo_url: string | null
  location: string | null
  contact_person: string | null
  created_at: string
  updated_at: string
}

// 职位
export interface Job {
  id: string
  employer_id: string
  title: string
  title_cn: string | null
  description: string
  requirements: string | null
  required_skills: string[]
  location: string | null
  employment_type: string | null
  salary_range: string | null
  status: 'active' | 'closed' | 'draft'
  created_at: string
  updated_at: string
}

// 职位申请
export interface Application {
  id: string
  job_id: string
  jobseeker_id: string
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected'
  cover_letter: string | null
  applied_at: string
  updated_at: string
}

// 带职位信息的申请（用于求职者申请列表展示）
export interface ApplicationWithJob extends Application {
  job: JobWithEmployer
}

// 带求职者信息的申请（用于企业候选人管理）
export interface ApplicationWithJobseeker extends Application {
  job: Job
  jobseeker: JobseekerProfile & {
    user: {
      full_name: string
      email: string
      phone: string | null
    }
  }
}

// 带企业信息的职位（用于列表展示）
export interface JobWithEmployer extends Job {
  employer: EmployerProfile
}

// 带申请信息的职位（用于求职者查看）
export interface JobWithApplication extends JobWithEmployer {
  application?: Application
}

// ============================================
// 培训系统类型定义
// ============================================

// 培训机构资料
export interface TrainerProfile {
  id: string
  user_id: string
  organization_name: string
  organization_name_cn: string | null
  organization_type: 'company' | 'institution' | 'individual' | null
  description: string | null
  website: string | null
  logo_url: string | null
  location: string | null
  contact_person: string | null
  contact_email: string | null
  contact_phone: string | null
  certifications: Certification[]
  created_at: string
  updated_at: string
}

// 机构资质
export interface Certification {
  name: string
  issuer: string
  issueDate: string
  expiryDate?: string
  certificateUrl?: string
}

// 培训课程
export interface TrainingCourse {
  id: string
  trainer_id: string
  title: string
  title_cn: string | null
  description: string
  course_type: 'online' | 'offline' | 'hybrid'
  target_skills: string[]

  // 线上课程字段
  video_url: string | null
  course_materials: CourseMaterial[]
  duration_hours: number | null

  // 线下课程字段
  training_location: string | null
  training_schedule: TrainingSchedule[]
  max_participants: number | null
  current_participants: number

  // 课程属性
  difficulty_level: 'beginner' | 'intermediate' | 'advanced' | null
  language: string | null
  price: number | null
  currency: string

  // 认证相关
  has_certificate: boolean
  certificate_name: string | null

  // 状态
  status: 'active' | 'inactive' | 'draft'

  created_at: string
  updated_at: string
}

// 课程资料
export interface CourseMaterial {
  name: string
  type: 'pdf' | 'video' | 'document' | 'link'
  url: string
  size?: string
}

// 培训时间安排
export interface TrainingSchedule {
  date: string
  startTime: string
  endTime: string
  location?: string
  topic?: string
}

// 课程注册
export interface CourseEnrollment {
  id: string
  course_id: string
  jobseeker_id: string
  enrollment_status: 'enrolled' | 'in_progress' | 'completed' | 'dropped'
  progress_percentage: number
  enrolled_at: string
  started_at: string | null
  completed_at: string | null
  learning_data: LearningData
}

// 学习数据
export interface LearningData {
  video_progress?: {
    [chapterId: string]: {
      watched_seconds: number
      total_seconds: number
      completed: boolean
    }
  }
  last_position?: string
  completed_chapters?: string[]
}

// 课程测试
export interface CourseAssessment {
  id: string
  course_id: string
  title: string
  description: string | null
  questions: AssessmentQuestion[]
  passing_score: number
  time_limit_minutes: number | null
  created_at: string
  updated_at: string
}

// 测试题目
export interface AssessmentQuestion {
  id: string
  question: string
  type: 'multiple_choice' | 'true_false' | 'short_answer'
  options?: string[]
  correct_answer: string | string[]
  points: number
}

// 测试结果
export interface AssessmentAttempt {
  id: string
  assessment_id: string
  enrollment_id: string
  score: number
  passed: boolean
  answers: { [questionId: string]: string | string[] }
  started_at: string
  submitted_at: string
  created_at: string
}

// 技能认证
export interface SkillCertification {
  id: string
  jobseeker_id: string
  course_id: string
  enrollment_id: string
  certificate_name: string
  skills_acquired: string[]
  certificate_url: string | null
  certificate_number: string
  issued_at: string
  expires_at: string | null
  is_verified: boolean
  created_at: string
}

// 职位推荐
export interface JobRecommendation {
  id: string
  jobseeker_id: string
  job_id: string
  recommendation_reason: 'skill_match' | 'certification' | 'location' | 'experience'
  match_score: number
  matched_skills: string[]
  certification_id: string | null
  is_viewed: boolean
  is_applied: boolean
  created_at: string
}

// ============================================
// 组合类型（用于展示）
// ============================================

// 带培训机构信息的课程
export interface CourseWithTrainer extends TrainingCourse {
  trainer: TrainerProfile
}

// 带课程信息的注册记录
export interface EnrollmentWithCourse extends CourseEnrollment {
  course: CourseWithTrainer
}

// 带求职者信息的注册记录（用于培训机构管理学员）
export interface EnrollmentWithJobseeker extends CourseEnrollment {
  jobseeker: JobseekerProfile & {
    user: {
      full_name: string
      email: string
      phone: string | null
    }
  }
}

// 带职位信息的推荐
export interface RecommendationWithJob extends JobRecommendation {
  job: JobWithEmployer
  certification?: SkillCertification
}

