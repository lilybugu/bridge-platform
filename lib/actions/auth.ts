'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type { LoginFormData, RegisterFormData } from '@/lib/validations/auth'

// 登录
export async function login(formData: LoginFormData) {
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email: formData.email,
    password: formData.password,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

// 注册
export async function register(formData: RegisterFormData) {
  const supabase = await createClient()

  // 1. 创建认证用户
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: formData.email,
    password: formData.password,
  })

  if (authError) {
    return { error: authError.message }
  }

  if (!authData.user) {
    return { error: '注册失败，请重试' }
  }

  // 2. 创建用户记录
  const { error: userError } = await supabase.from('users').insert({
    id: authData.user.id,
    email: formData.email,
    user_type: formData.userType,
    full_name: formData.fullName,
    phone: formData.phone,
  })

  if (userError) {
    return { error: '创建用户信息失败: ' + userError.message }
  }

  // 3. 根据用户类型创建对应的资料表
  if (formData.userType === 'jobseeker') {
    const { error: profileError } = await supabase.from('jobseeker_profiles').insert({
      user_id: authData.user.id,
    })
    if (profileError) {
      return { error: '创建求职者资料失败: ' + profileError.message }
    }
  } else if (formData.userType === 'employer') {
    const { error: profileError } = await supabase.from('employer_profiles').insert({
      user_id: authData.user.id,
      company_name: '', // 需要后续完善
    })
    if (profileError) {
      return { error: '创建企业资料失败: ' + profileError.message }
    }
  } else if (formData.userType === 'trainer') {
    const { error: profileError } = await supabase.from('trainer_profiles').insert({
      user_id: authData.user.id,
      organization_name: formData.fullName || '', // 使用 fullName 作为初始机构名称
    })
    if (profileError) {
      return { error: '创建培训机构资料失败: ' + profileError.message }
    }
  }

  revalidatePath('/', 'layout')

  // 根据用户类型跳转到对应的 Dashboard
  if (formData.userType === 'trainer') {
    redirect('/trainer/dashboard')
  } else {
    redirect('/dashboard')
  }
}

// 登出
export async function logout() {
  const supabase = await createClient()
  const { error } = await supabase.auth.signOut()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  redirect('/login')
}

// 获取当前用户
export async function getCurrentUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null

  const { data: userData } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  return userData
}

