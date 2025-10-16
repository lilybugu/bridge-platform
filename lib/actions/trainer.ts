'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { TrainerProfileFormData } from '@/lib/validations/training'

/**
 * 获取培训机构资料
 */
export async function getTrainerProfile() {
  const supabase = await createClient()

  // 获取当前用户
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  
  if (userError || !user) {
    return { error: '未登录' }
  }

  // 查询 users 表
  const { data: userData, error: userDataError } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  if (userDataError) {
    return { error: '获取用户信息失败: ' + userDataError.message }
  }

  // 查询 trainer_profiles 表
  const { data: profileData, error: profileError } = await supabase
    .from('trainer_profiles')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle()

  if (profileError) {
    return { error: '获取培训机构资料失败: ' + profileError.message }
  }

  return {
    user: userData,
    profile: profileData,
  }
}

/**
 * 更新培训机构资料
 */
export async function updateTrainerProfile(data: TrainerProfileFormData) {
  const supabase = await createClient()

  // 获取当前用户
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  
  if (userError || !user) {
    return { error: '未登录' }
  }

  // 更新 users 表（如果有 full_name 或 phone）
  // 注意：培训机构的 full_name 可以使用 organization_name
  const { error: userUpdateError } = await supabase
    .from('users')
    .update({
      full_name: data.organization_name,
      phone: data.contact_phone || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)

  if (userUpdateError) {
    return { error: '更新用户信息失败: ' + userUpdateError.message }
  }

  // UPSERT trainer_profiles 表
  const { data: profileData, error: profileError } = await supabase
    .from('trainer_profiles')
    .upsert({
      user_id: user.id,
      organization_name: data.organization_name,
      organization_name_cn: data.organization_name_cn || null,
      organization_type: data.organization_type || null,
      description: data.description || null,
      website: data.website || null,
      logo_url: data.logo_url || null,
      location: data.location || null,
      contact_person: data.contact_person || null,
      contact_email: data.contact_email || null,
      contact_phone: data.contact_phone || null,
      certifications: data.certifications || [],
      updated_at: new Date().toISOString(),
    }, {
      onConflict: 'user_id',
    })
    .select()

  if (profileError) {
    return { error: '更新培训机构资料失败: ' + profileError.message }
  }

  revalidatePath('/trainer/profile')
  revalidatePath('/trainer/dashboard')

  return { success: true, data: profileData }
}

/**
 * 获取培训机构的课程列表
 */
export async function getTrainerCourses() {
  const supabase = await createClient()

  // 获取当前用户
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  
  if (userError || !user) {
    return { error: '未登录' }
  }

  // 获取培训机构 profile
  const { data: trainerProfile, error: trainerError } = await supabase
    .from('trainer_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (trainerError || !trainerProfile) {
    return { error: '未找到培训机构资料' }
  }

  // 查询课程列表
  const { data: courses, error: coursesError } = await supabase
    .from('training_courses')
    .select('*')
    .eq('trainer_id', trainerProfile.id)
    .order('created_at', { ascending: false })

  if (coursesError) {
    return { error: '获取课程列表失败: ' + coursesError.message }
  }

  return { courses }
}

/**
 * 获取培训机构的统计数据
 */
export async function getTrainerStats() {
  const supabase = await createClient()

  // 获取当前用户
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  
  if (userError || !user) {
    return { error: '未登录' }
  }

  // 获取培训机构 profile
  const { data: trainerProfile, error: trainerError } = await supabase
    .from('trainer_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (trainerError || !trainerProfile) {
    return { error: '未找到培训机构资料' }
  }

  // 统计课程数量
  const { count: totalCourses, error: coursesError } = await supabase
    .from('training_courses')
    .select('*', { count: 'exact', head: true })
    .eq('trainer_id', trainerProfile.id)

  // 统计活跃课程数量
  const { count: activeCourses, error: activeError } = await supabase
    .from('training_courses')
    .select('*', { count: 'exact', head: true })
    .eq('trainer_id', trainerProfile.id)
    .eq('status', 'active')

  // 统计总学员数（通过课程注册表）
  const { data: enrollments, error: enrollmentsError } = await supabase
    .from('course_enrollments')
    .select('jobseeker_id, training_courses!inner(trainer_id)')
    .eq('training_courses.trainer_id', trainerProfile.id)

  // 去重统计唯一学员数
  const uniqueStudents = enrollments 
    ? new Set(enrollments.map(e => e.jobseeker_id)).size 
    : 0

  // 统计已颁发证书数量
  const { count: certificatesIssued, error: certsError } = await supabase
    .from('skill_certifications')
    .select('*, training_courses!inner(trainer_id)', { count: 'exact', head: true })
    .eq('training_courses.trainer_id', trainerProfile.id)

  if (coursesError || activeError || enrollmentsError || certsError) {
    return { error: '获取统计数据失败' }
  }

  return {
    stats: {
      totalCourses: totalCourses || 0,
      activeCourses: activeCourses || 0,
      totalStudents: uniqueStudents,
      certificatesIssued: certificatesIssued || 0,
    }
  }
}

/**
 * 获取培训机构的学员列表
 */
export async function getTrainerStudents() {
  const supabase = await createClient()

  // 获取当前用户
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  
  if (userError || !user) {
    return { error: '未登录' }
  }

  // 获取培训机构 profile
  const { data: trainerProfile, error: trainerError } = await supabase
    .from('trainer_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (trainerError || !trainerProfile) {
    return { error: '未找到培训机构资料' }
  }

  // 查询学员列表（通过课程注册）
  const { data: enrollments, error: enrollmentsError } = await supabase
    .from('course_enrollments')
    .select(`
      *,
      training_courses!inner(
        id,
        title,
        trainer_id
      ),
      jobseeker_profiles!inner(
        *,
        users!inner(
          full_name,
          email,
          phone
        )
      )
    `)
    .eq('training_courses.trainer_id', trainerProfile.id)
    .order('enrolled_at', { ascending: false })

  if (enrollmentsError) {
    return { error: '获取学员列表失败: ' + enrollmentsError.message }
  }

  return { students: enrollments }
}

