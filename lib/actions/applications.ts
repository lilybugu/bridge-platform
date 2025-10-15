'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type { ApplicationWithJob, ApplicationWithJobseeker } from '@/types/database'

/**
 * 申请职位
 */
export async function applyForJob(jobId: string, coverLetter?: string) {
  const supabase = await createClient()

  // 1. 检查用户是否登录
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '请先登录' }
  }

  // 2. 获取求职者资料
  const { data: profile, error: profileError } = await supabase
    .from('jobseeker_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (profileError || !profile) {
    return { error: '未找到求职者资料，请先完善简历' }
  }

  // 3. 检查是否已申请
  const { data: existingApplication } = await supabase
    .from('applications')
    .select('id')
    .eq('job_id', jobId)
    .eq('jobseeker_id', profile.id)
    .single()

  if (existingApplication) {
    return { error: '您已申请过此职位' }
  }

  // 4. 创建申请
  const { data: application, error: applicationError } = await supabase
    .from('applications')
    .insert({
      job_id: jobId,
      jobseeker_id: profile.id,
      cover_letter: coverLetter || null,
      status: 'pending',
    })
    .select()
    .single()

  if (applicationError) {
    console.error('申请失败:', applicationError)
    return { error: '申请失败，请稍后重试' }
  }

  // 5. 重新验证相关页面
  revalidatePath(`/jobs/${jobId}`)
  revalidatePath('/jobseeker/applications')

  return { success: true, application }
}

/**
 * 获取求职者的所有申请
 */
export async function getMyApplications(): Promise<ApplicationWithJob[]> {
  const supabase = await createClient()

  // 1. 检查用户是否登录
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 2. 获取求职者资料
  const { data: profile } = await supabase
    .from('jobseeker_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!profile) {
    return []
  }

  // 3. 获取所有申请（包含职位和企业信息）
  const { data: applications, error } = await supabase
    .from('applications')
    .select(
      `
      *,
      job:jobs (
        *,
        employer:employer_profiles (*)
      )
    `
    )
    .eq('jobseeker_id', profile.id)
    .order('applied_at', { ascending: false })

  if (error) {
    console.error('获取申请列表失败:', error)
    return []
  }

  return (applications as any[]).map((app) => ({
    ...app,
    job: {
      ...app.job,
      employer: app.job.employer,
    },
  })) as ApplicationWithJob[]
}

/**
 * 撤回申请
 */
export async function withdrawApplication(applicationId: string) {
  const supabase = await createClient()

  // 1. 检查用户是否登录
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '请先登录' }
  }

  // 2. 获取求职者资料
  const { data: profile } = await supabase
    .from('jobseeker_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!profile) {
    return { error: '未找到求职者资料' }
  }

  // 3. 验证申请是否属于当前用户
  const { data: application } = await supabase
    .from('applications')
    .select('jobseeker_id, status')
    .eq('id', applicationId)
    .single()

  if (!application || application.jobseeker_id !== profile.id) {
    return { error: '无权操作此申请' }
  }

  // 4. 只能撤回待处理的申请
  if (application.status !== 'pending') {
    return { error: '只能撤回待处理的申请' }
  }

  // 5. 删除申请
  const { error: deleteError } = await supabase
    .from('applications')
    .delete()
    .eq('id', applicationId)

  if (deleteError) {
    console.error('撤回申请失败:', deleteError)
    return { error: '撤回失败，请稍后重试' }
  }

  // 6. 重新验证页面
  revalidatePath('/jobseeker/applications')

  return { success: true }
}

/**
 * 获取企业的所有申请（候选人管理）
 */
export async function getEmployerApplications(): Promise<ApplicationWithJobseeker[]> {
  const supabase = await createClient()

  // 1. 检查用户是否登录
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 2. 获取企业资料
  const { data: profile } = await supabase
    .from('employer_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!profile) {
    return []
  }

  // 3. 获取企业所有职位的申请
  const { data: applications, error } = await supabase
    .from('applications')
    .select(
      `
      *,
      job:jobs!inner (
        id,
        title,
        title_cn,
        location,
        employment_type,
        salary_range,
        employer_id
      ),
      jobseeker:jobseeker_profiles (
        *,
        user:users (
          full_name,
          email,
          phone
        )
      )
    `
    )
    .eq('job.employer_id', profile.id)
    .order('applied_at', { ascending: false })

  if (error) {
    console.error('获取申请列表失败:', error)
    return []
  }

  return applications as any as ApplicationWithJobseeker[]
}

/**
 * 获取特定职位的申请列表
 */
export async function getJobApplications(jobId: string): Promise<ApplicationWithJobseeker[]> {
  const supabase = await createClient()

  // 1. 检查用户是否登录
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 2. 获取企业资料
  const { data: profile } = await supabase
    .from('employer_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!profile) {
    return []
  }

  // 3. 验证职位所有权
  const { data: job } = await supabase
    .from('jobs')
    .select('employer_id')
    .eq('id', jobId)
    .single()

  if (!job || job.employer_id !== profile.id) {
    return []
  }

  // 4. 获取该职位的所有申请
  const { data: applications, error } = await supabase
    .from('applications')
    .select(
      `
      *,
      job:jobs (
        id,
        title,
        title_cn,
        location,
        employment_type,
        salary_range
      ),
      jobseeker:jobseeker_profiles (
        *,
        user:users (
          full_name,
          email,
          phone
        )
      )
    `
    )
    .eq('job_id', jobId)
    .order('applied_at', { ascending: false })

  if (error) {
    console.error('获取职位申请列表失败:', error)
    return []
  }

  return applications as any as ApplicationWithJobseeker[]
}

/**
 * 更新申请状态
 */
export async function updateApplicationStatus(
  applicationId: string,
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected'
) {
  const supabase = await createClient()

  // 1. 检查用户是否登录
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '请先登录' }
  }

  // 2. 获取企业资料
  const { data: profile } = await supabase
    .from('employer_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!profile) {
    return { error: '未找到企业资料' }
  }

  // 3. 验证申请是否属于企业的职位
  const { data: application } = await supabase
    .from('applications')
    .select(
      `
      id,
      job:jobs!inner (
        employer_id
      )
    `
    )
    .eq('id', applicationId)
    .single()

  if (!application || (application.job as any).employer_id !== profile.id) {
    return { error: '无权操作此申请' }
  }

  // 4. 更新申请状态
  const { error: updateError } = await supabase
    .from('applications')
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', applicationId)

  if (updateError) {
    console.error('更新申请状态失败:', updateError)
    return { error: '更新失败，请稍后重试' }
  }

  // 5. 重新验证页面
  revalidatePath('/employer/applications')
  revalidatePath('/employer/jobs')

  return { success: true }
}

