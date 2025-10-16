'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { TrainingCourse, CourseEnrollment } from '@/types/database'

// 获取所有已发布的课程（公开浏览）
export async function getPublicCourses(filters?: {
  search?: string
  courseType?: 'online' | 'offline' | 'hybrid'
  difficultyLevel?: 'beginner' | 'intermediate' | 'advanced'
  skills?: string[]
  minPrice?: number
  maxPrice?: number
}) {
  const supabase = await createClient()

  let query = supabase
    .from('training_courses')
    .select(`
      *,
      trainer_profiles (
        id,
        organization_name,
        organization_name_cn,
        users (
          full_name,
          email
        )
      )
    `)
    .eq('status', 'active')
    .order('created_at', { ascending: false })

  // 搜索过滤
  if (filters?.search) {
    query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`)
  }

  // 课程类型过滤
  if (filters?.courseType) {
    query = query.eq('course_type', filters.courseType)
  }

  // 难度等级过滤
  if (filters?.difficultyLevel) {
    query = query.eq('difficulty_level', filters.difficultyLevel)
  }

  // 价格范围过滤
  if (filters?.minPrice !== undefined) {
    query = query.gte('price', filters.minPrice)
  }
  if (filters?.maxPrice !== undefined) {
    query = query.lte('price', filters.maxPrice)
  }

  const { data: courses, error } = await query

  if (error) {
    return { error: error.message }
  }

  // 技能过滤（在客户端进行，因为 JSONB 数组查询较复杂）
  let filteredCourses = courses as any[]
  if (filters?.skills && filters.skills.length > 0) {
    filteredCourses = courses.filter((course: any) => {
      const courseSkills = course.target_skills || []
      return filters.skills!.some((skill) =>
        courseSkills.some((cs: string) => cs.toLowerCase().includes(skill.toLowerCase()))
      )
    })
  }

  return { courses: filteredCourses as TrainingCourse[] }
}

// 获取单个课程详情（公开）
export async function getPublicCourse(courseId: string) {
  const supabase = await createClient()

  const { data: course, error } = await supabase
    .from('training_courses')
    .select(`
      *,
      trainer_profiles (
        id,
        organization_name,
        organization_name_cn,
        contact_email,
        contact_phone,
        website,
        users (
          full_name,
          email
        )
      )
    `)
    .eq('id', courseId)
    .eq('status', 'active')
    .single()

  if (error) {
    return { error: error.message }
  }

  return { course: course as any }
}

// 报名课程
export async function enrollCourse(courseId: string) {
  const supabase = await createClient()

  // 获取当前用户
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '请先登录' }
  }

  // 获取求职者 profile
  const { data: profile } = await supabase
    .from('jobseeker_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!profile) {
    return { error: '只有求职者可以报名课程' }
  }

  // 检查课程是否存在且已发布
  const { data: course, error: courseError } = await supabase
    .from('training_courses')
    .select('id, status, max_participants, current_participants')
    .eq('id', courseId)
    .single()

  if (courseError || !course) {
    return { error: '课程不存在' }
  }

  if (course.status !== 'active') {
    return { error: '课程未发布' }
  }

  // 检查是否已有报名记录（包括已退出的）
  const { data: existingEnrollment } = await supabase
    .from('course_enrollments')
    .select('id, enrollment_status')
    .eq('course_id', courseId)
    .eq('jobseeker_id', profile.id)
    .maybeSingle()

  // 如果已有活跃的报名记录
  if (existingEnrollment && existingEnrollment.enrollment_status !== 'dropped') {
    return { error: '您已经报名了此课程' }
  }

  // 检查是否已满员
  if (
    course.max_participants &&
    course.current_participants &&
    course.current_participants >= course.max_participants
  ) {
    return { error: '课程已满员' }
  }

  let enrollment: any

  // 如果之前退出过，重新激活记录
  if (existingEnrollment && existingEnrollment.enrollment_status === 'dropped') {
    const { data: updatedEnrollment, error: updateError } = await supabase
      .from('course_enrollments')
      .update({
        enrollment_status: 'enrolled',
        enrolled_at: new Date().toISOString(),
      })
      .eq('id', existingEnrollment.id)
      .select()
      .single()

    if (updateError) {
      return { error: '报名失败: ' + updateError.message }
    }

    enrollment = updatedEnrollment
  } else {
    // 创建新的报名记录
    const { data: newEnrollment, error: enrollError } = await supabase
      .from('course_enrollments')
      .insert({
        course_id: courseId,
        jobseeker_id: profile.id,
        enrollment_status: 'enrolled',
        enrolled_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (enrollError) {
      return { error: '报名失败: ' + enrollError.message }
    }

    enrollment = newEnrollment
  }

  // 更新课程的当前参与人数
  const newParticipants = (course.current_participants || 0) + 1
  await supabase
    .from('training_courses')
    .update({ current_participants: newParticipants })
    .eq('id', courseId)

  revalidatePath('/courses')
  revalidatePath(`/courses/${courseId}`)
  revalidatePath('/jobseeker/courses')

  return { enrollment: enrollment as CourseEnrollment }
}

// 取消报名
export async function unenrollCourse(courseId: string) {
  const supabase = await createClient()

  // 获取当前用户
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '请先登录' }
  }

  // 获取求职者 profile
  const { data: profile } = await supabase
    .from('jobseeker_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!profile) {
    return { error: '只有求职者可以取消报名' }
  }

  // 查找报名记录
  const { data: enrollment, error: findError } = await supabase
    .from('course_enrollments')
    .select('id')
    .eq('course_id', courseId)
    .eq('jobseeker_id', profile.id)
    .single()

  if (findError || !enrollment) {
    return { error: '未找到报名记录' }
  }

  // 更新报名状态为已退出
  const { error: updateError } = await supabase
    .from('course_enrollments')
    .update({ enrollment_status: 'dropped' })
    .eq('id', enrollment.id)

  if (updateError) {
    return { error: '取消报名失败: ' + updateError.message }
  }

  // 更新课程的当前参与人数
  const { data: course } = await supabase
    .from('training_courses')
    .select('current_participants')
    .eq('id', courseId)
    .single()

  if (course && course.current_participants && course.current_participants > 0) {
    await supabase
      .from('training_courses')
      .update({ current_participants: course.current_participants - 1 })
      .eq('id', courseId)
  }

  revalidatePath('/courses')
  revalidatePath(`/courses/${courseId}`)
  revalidatePath('/jobseeker/courses')

  return { success: true }
}

// 检查用户是否已报名课程
export async function checkEnrollmentStatus(courseId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { enrolled: false }
  }

  // 获取求职者 profile
  const { data: profile } = await supabase
    .from('jobseeker_profiles')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!profile) {
    return { enrolled: false }
  }

  // 查找报名记录（排除已退出的记录）
  const { data: enrollment } = await supabase
    .from('course_enrollments')
    .select('id, enrollment_status')
    .eq('course_id', courseId)
    .eq('jobseeker_id', profile.id)
    .neq('enrollment_status', 'dropped')
    .maybeSingle()

  if (!enrollment) {
    return { enrolled: false }
  }

  return {
    enrolled: true,
    status: enrollment.enrollment_status,
  }
}

