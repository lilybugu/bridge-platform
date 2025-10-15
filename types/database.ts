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

