'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

// 获取求职者的所有课程
export async function getMyCourses() {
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
    .maybeSingle()

  if (!profile) {
    return { error: '只有求职者可以查看课程' }
  }

  // 获取所有报名的课程
  const { data: enrollments, error } = await supabase
    .from('course_enrollments')
    .select(`
      id,
      enrollment_status,
      progress_percentage,
      enrolled_at,
      completed_at,
      training_courses (
        id,
        title,
        title_cn,
        description,
        course_type,
        difficulty_level,
        duration_hours,
        video_url,
        course_materials,
        has_certificate,
        certificate_name,
        trainer_profiles (
          organization_name,
          organization_name_cn
        )
      )
    `)
    .eq('jobseeker_id', profile.id)
    .neq('enrollment_status', 'dropped')
    .order('enrolled_at', { ascending: false })

  if (error) {
    return { error: error.message }
  }

  return { enrollments: enrollments as any[] }
}

// 获取单个课程的学习详情
export async function getCourseForLearning(courseId: string) {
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
    .maybeSingle()

  if (!profile) {
    return { error: '只有求职者可以学习课程' }
  }

  // 获取课程详情
  const { data: course, error: courseError } = await supabase
    .from('training_courses')
    .select(`
      *,
      trainer_profiles (
        organization_name,
        organization_name_cn,
        contact_email,
        contact_phone
      )
    `)
    .eq('id', courseId)
    .single()

  if (courseError || !course) {
    return { error: '课程不存在' }
  }

  // 获取报名记录
  const { data: enrollment, error: enrollmentError } = await supabase
    .from('course_enrollments')
    .select('*')
    .eq('course_id', courseId)
    .eq('jobseeker_id', profile.id)
    .neq('enrollment_status', 'dropped')
    .maybeSingle()

  if (enrollmentError || !enrollment) {
    return { error: '您还未报名此课程' }
  }

  return {
    course: course as any,
    enrollment: enrollment as any,
  }
}

// 更新学习进度
export async function updateLearningProgress(
  courseId: string,
  progressPercentage: number
) {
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
    .maybeSingle()

  if (!profile) {
    return { error: '只有求职者可以更新进度' }
  }

  // 验证进度值
  if (progressPercentage < 0 || progressPercentage > 100) {
    return { error: '进度值必须在0-100之间' }
  }

  // 查找报名记录
  const { data: enrollment, error: findError } = await supabase
    .from('course_enrollments')
    .select('id, enrollment_status')
    .eq('course_id', courseId)
    .eq('jobseeker_id', profile.id)
    .neq('enrollment_status', 'dropped')
    .single()

  if (findError || !enrollment) {
    return { error: '未找到报名记录' }
  }

  // 准备更新数据
  const updateData: any = {
    progress_percentage: progressPercentage,
  }

  // 如果进度从0变为>0，更新状态为in_progress
  if (progressPercentage > 0 && enrollment.enrollment_status === 'enrolled') {
    updateData.enrollment_status = 'in_progress'
  }

  // 如果进度达到100%，更新状态为completed
  if (progressPercentage === 100) {
    updateData.enrollment_status = 'completed'
    updateData.completed_at = new Date().toISOString()
  }

  // 更新进度
  const { error: updateError } = await supabase
    .from('course_enrollments')
    .update(updateData)
    .eq('id', enrollment.id)

  if (updateError) {
    return { error: '更新进度失败: ' + updateError.message }
  }

  revalidatePath('/jobseeker/courses')
  revalidatePath(`/jobseeker/courses/${courseId}/learn`)

  return { success: true }
}

// 标记课程为已完成
export async function completeCourse(courseId: string) {
  return updateLearningProgress(courseId, 100)
}

// 下载课程资料（记录下载）
export async function downloadCourseMaterial(
  courseId: string,
  materialUrl: string
) {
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
    .maybeSingle()

  if (!profile) {
    return { error: '只有求职者可以下载资料' }
  }

  // 验证是否已报名
  const { data: enrollment } = await supabase
    .from('course_enrollments')
    .select('id')
    .eq('course_id', courseId)
    .eq('jobseeker_id', profile.id)
    .neq('enrollment_status', 'dropped')
    .maybeSingle()

  if (!enrollment) {
    return { error: '您还未报名此课程' }
  }

  // 这里可以记录下载日志，或者直接返回成功
  // 实际下载由客户端处理

  return { success: true, url: materialUrl }
}

