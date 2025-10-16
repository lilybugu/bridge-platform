'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { TrainingCourse, CourseEnrollment } from '@/types/database'

// 课程表单数据类型
export type CourseFormData = {
  title: string
  title_cn?: string
  description: string
  course_type: 'online' | 'offline' | 'hybrid'
  target_skills: string[]
  video_url?: string
  course_materials?: Array<{ name: string; url: string }>
  duration_hours?: number
  training_location?: string
  training_schedule?: Array<{ date: string; time: string; duration: string }>
  max_participants?: number
  difficulty_level?: 'beginner' | 'intermediate' | 'advanced'
  language?: string
  price?: number
  currency?: string
  has_certificate?: boolean
  certificate_name?: string
  status?: 'active' | 'inactive' | 'draft'
}

// 获取单个课程详情
export async function getCourse(courseId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '未登录' }
  }

  const { data: course, error } = await supabase
    .from('training_courses')
    .select('*, trainer_profiles(*)')
    .eq('id', courseId)
    .single()

  if (error) {
    return { error: error.message }
  }

  return { course: course as TrainingCourse }
}

// 创建课程
export async function createCourse(data: CourseFormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '未登录' }
  }

  // 获取 trainer_profile
  const { data: profile } = await supabase
    .from('trainer_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!profile) {
    return { error: '培训机构资料不存在' }
  }

  // 创建课程
  const { data: course, error } = await supabase
    .from('training_courses')
    .insert({
      trainer_id: profile.id,
      title: data.title,
      title_cn: data.title_cn,
      description: data.description,
      course_type: data.course_type,
      target_skills: data.target_skills,
      video_url: data.video_url,
      course_materials: data.course_materials || [],
      duration_hours: data.duration_hours,
      training_location: data.training_location,
      training_schedule: data.training_schedule || [],
      max_participants: data.max_participants,
      current_participants: 0,
      difficulty_level: data.difficulty_level,
      language: data.language,
      price: data.price,
      currency: data.currency || 'BRL',
      has_certificate: data.has_certificate || false,
      certificate_name: data.certificate_name,
      status: data.status || 'draft',
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/trainer/courses')
  revalidatePath('/trainer/dashboard')

  return { course: course as TrainingCourse }
}

// 更新课程
export async function updateCourse(courseId: string, data: CourseFormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '未登录' }
  }

  // 获取 trainer_profile
  const { data: profile } = await supabase
    .from('trainer_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!profile) {
    return { error: '培训机构资料不存在' }
  }

  // 验证课程所有权
  const { data: existingCourse } = await supabase
    .from('training_courses')
    .select('trainer_id')
    .eq('id', courseId)
    .single()

  if (!existingCourse || existingCourse.trainer_id !== profile.id) {
    return { error: '无权限编辑此课程' }
  }

  // 更新课程
  const { data: course, error } = await supabase
    .from('training_courses')
    .update({
      title: data.title,
      title_cn: data.title_cn,
      description: data.description,
      course_type: data.course_type,
      target_skills: data.target_skills,
      video_url: data.video_url,
      course_materials: data.course_materials || [],
      duration_hours: data.duration_hours,
      training_location: data.training_location,
      training_schedule: data.training_schedule || [],
      max_participants: data.max_participants,
      difficulty_level: data.difficulty_level,
      language: data.language,
      price: data.price,
      currency: data.currency || 'BRL',
      has_certificate: data.has_certificate || false,
      certificate_name: data.certificate_name,
      status: data.status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', courseId)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/trainer/courses')
  revalidatePath(`/trainer/courses/${courseId}`)
  revalidatePath('/trainer/dashboard')

  return { course: course as TrainingCourse }
}

// 删除课程
export async function deleteCourse(courseId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '未登录' }
  }

  // 获取 trainer_profile
  const { data: profile } = await supabase
    .from('trainer_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!profile) {
    return { error: '培训机构资料不存在' }
  }

  // 验证课程所有权
  const { data: existingCourse } = await supabase
    .from('training_courses')
    .select('trainer_id')
    .eq('id', courseId)
    .single()

  if (!existingCourse || existingCourse.trainer_id !== profile.id) {
    return { error: '无权限删除此课程' }
  }

  const { error } = await supabase.from('training_courses').delete().eq('id', courseId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/trainer/courses')
  revalidatePath('/trainer/dashboard')

  return { success: true }
}

// 获取课程的学员列表
export async function getCourseStudents(courseId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '未登录' }
  }

  const { data: enrollments, error } = await supabase
    .from('course_enrollments')
    .select('*, jobseeker_profiles(*, users(*))')
    .eq('course_id', courseId)
    .order('enrolled_at', { ascending: false })

  if (error) {
    return { error: error.message }
  }

  return { students: enrollments as CourseEnrollment[] }
}

