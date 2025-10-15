'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { JobseekerProfileData, EmployerProfileData } from '@/lib/validations/profile'

export async function updateJobseekerProfile(data: JobseekerProfileData) {
  console.log('=== updateJobseekerProfile 开始 ===')
  console.log('接收到的数据:', data)

  const supabase = await createClient()

  // 获取当前用户
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  console.log('当前用户:', user?.id)

  if (userError || !user) {
    console.error('用户未登录:', userError)
    return { error: '未登录' }
  }

  // 更新 users 表中的基本信息
  console.log('准备更新 users 表...')
  const { data: userData, error: userUpdateError } = await supabase
    .from('users')
    .update({
      full_name: data.fullName,
      phone: data.phone || null,
    })
    .eq('id', user.id)
    .select()

  console.log('users 表更新结果:', { userData, userUpdateError })

  if (userUpdateError) {
    console.error('更新用户信息失败:', userUpdateError)
    return { error: '更新用户信息失败: ' + userUpdateError.message }
  }

  // 使用 UPSERT 更新或插入 jobseeker_profiles 表
  console.log('准备 UPSERT jobseeker_profiles 表...')
  const { data: profileData, error: profileError } = await supabase
    .from('jobseeker_profiles')
    .upsert({
      user_id: user.id,
      nationality: data.nationality,
      location: data.location,
      bio: data.bio || null,
      skills: data.skills,
      languages: data.languages,
      education: data.education,
      experience: data.experience,
      updated_at: new Date().toISOString(),
    }, {
      onConflict: 'user_id',  // 如果 user_id 已存在，则更新
    })
    .select()

  console.log('jobseeker_profiles 表 UPSERT 结果:', { profileData, profileError })

  if (profileError) {
    console.error('更新简历信息失败:', profileError)
    return { error: '更新简历信息失败: ' + profileError.message }
  }

  if (!profileData || profileData.length === 0) {
    console.error('UPSERT 没有返回数据')
    return { error: '保存简历失败，请重试' }
  }

  console.log('=== 更新成功 ===')
  revalidatePath('/profile')
  return { success: true }
}

export async function getJobseekerProfile() {
  console.log('=== getJobseekerProfile 开始 ===')

  const supabase = await createClient()

  const { data: { user }, error: userError } = await supabase.auth.getUser()
  console.log('当前用户:', user?.id)

  if (userError || !user) {
    console.error('用户未登录:', userError)
    return { error: '未登录' }
  }

  // 获取用户基本信息
  console.log('查询 users 表...')
  const { data: userData, error: userDataError } = await supabase
    .from('users')
    .select('full_name, phone, email')
    .eq('id', user.id)
    .single()

  console.log('users 表查询结果:', { userData, userDataError })

  if (userDataError) {
    console.error('获取用户信息失败:', userDataError)
    return { error: '获取用户信息失败: ' + userDataError.message }
  }

  // 获取求职者资料
  console.log('查询 jobseeker_profiles 表...')
  const { data: profileData, error: profileError } = await supabase
    .from('jobseeker_profiles')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle()  // 使用 maybeSingle() 而不是 single()，允许返回 null

  console.log('jobseeker_profiles 表查询结果:', { profileData, profileError })

  if (profileError) {
    console.error('获取简历信息失败:', profileError)
    return { error: '获取简历信息失败: ' + profileError.message }
  }

  // 如果没有简历数据，返回空对象
  const result = {
    success: true,
    data: {
      ...userData,
      ...(profileData || {}),  // 如果 profileData 是 null，使用空对象
    },
  }

  console.log('=== 返回数据 ===')
  console.log('合并后的数据:', result.data)

  return result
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
