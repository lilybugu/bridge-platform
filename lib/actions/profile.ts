'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { JobseekerProfileData, EmployerProfileData } from '@/lib/validations/profile'

export async function updateJobseekerProfile(data: JobseekerProfileData) {
  const supabase = createClient()

  // 获取当前用户
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return { error: '未登录' }
  }

  // 更新 users 表中的基本信息
  const { error: userUpdateError } = await supabase
    .from('users')
    .update({
      full_name: data.fullName,
      phone: data.phone || null,
    })
    .eq('id', user.id)

  if (userUpdateError) {
    return { error: '更新用户信息失败' }
  }

  // 更新 jobseeker_profiles 表
  const { error: profileError } = await supabase
    .from('jobseeker_profiles')
    .update({
      nationality: data.nationality,
      location: data.location,
      bio: data.bio || null,
      skills: data.skills,
      languages: data.languages,
      education: data.education,
      experience: data.experience,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', user.id)

  if (profileError) {
    return { error: '更新简历信息失败' }
  }

  revalidatePath('/profile')
  return { success: true }
}

export async function getJobseekerProfile() {
  const supabase = createClient()

  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) {
    return { error: '未登录' }
  }

  // 获取用户基本信息
  const { data: userData, error: userDataError } = await supabase
    .from('users')
    .select('full_name, phone, email')
    .eq('id', user.id)
    .single()

  if (userDataError) {
    return { error: '获取用户信息失败' }
  }

  // 获取求职者资料
  const { data: profileData, error: profileError } = await supabase
    .from('jobseeker_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (profileError) {
    return { error: '获取简历信息失败' }
  }

  return {
    success: true,
    data: {
      ...userData,
      ...profileData,
    },
  }
}

/**
 * 更新企业资料
 */
export async function updateEmployerProfile(data: EmployerProfileData) {
  const supabase = await createClient()

  // 获取当前用户
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError || !user) {
    return { error: '未登录' }
  }

  // 更新 employer_profiles 表
  const { error: profileError } = await supabase
    .from('employer_profiles')
    .update({
      company_name: data.companyName,
      company_name_cn: data.companyNameCn || null,
      industry: data.industry,
      company_size: data.companySize || null,
      website: data.website || null,
      location: data.location,
      description: data.description || null,
      contact_person: data.contactPerson,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', user.id)

  if (profileError) {
    console.error('更新企业资料失败:', profileError)
    return { error: '更新企业资料失败' }
  }

  revalidatePath('/employer/profile')
  revalidatePath('/dashboard')
  return { success: true }
}

/**
 * 获取企业资料
 */
export async function getEmployerProfile() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError || !user) {
    return { error: '未登录' }
  }

  // 获取企业资料
  const { data: profileData, error: profileError } = await supabase
    .from('employer_profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (profileError) {
    console.error('获取企业资料失败:', profileError)
    return { error: '获取企业资料失败' }
  }

  return {
    success: true,
    data: profileData,
  }
}
