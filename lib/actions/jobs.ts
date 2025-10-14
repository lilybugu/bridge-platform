'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { JobWithEmployer, Job } from '@/types/database'

export interface JobFilters {
  search?: string
  location?: string
  employmentType?: string
  skills?: string[]
  page?: number
  pageSize?: number
}

export interface JobsResponse {
  jobs: JobWithEmployer[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

/**
 * 获取职位列表（带筛选和分页）
 */
export async function getJobs(filters: JobFilters = {}): Promise<JobsResponse> {
  const supabase = await createClient()
  
  const {
    search = '',
    location = '',
    employmentType = '',
    skills = [],
    page = 1,
    pageSize = 12,
  } = filters

  try {
    // 构建查询
    let query = supabase
      .from('jobs')
      .select(`
        *,
        employer:employer_profiles(*)
      `, { count: 'exact' })
      .eq('status', 'active')
      .order('created_at', { ascending: false })

    // 搜索过滤（标题或描述）
    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`)
    }

    // 地点过滤
    if (location) {
      query = query.ilike('location', `%${location}%`)
    }

    // 雇佣类型过滤
    if (employmentType) {
      query = query.eq('employment_type', employmentType)
    }

    // 技能过滤（JSONB数组包含）
    if (skills.length > 0) {
      // 使用 PostgreSQL 的 @> 操作符检查 JSONB 数组包含
      query = query.contains('required_skills', skills)
    }

    // 分页
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1
    query = query.range(from, to)

    const { data, error, count } = await query

    if (error) {
      console.error('获取职位列表失败:', error)
      return {
        jobs: [],
        total: 0,
        page,
        pageSize,
        totalPages: 0,
      }
    }

    const total = count || 0
    const totalPages = Math.ceil(total / pageSize)

    return {
      jobs: (data as JobWithEmployer[]) || [],
      total,
      page,
      pageSize,
      totalPages,
    }
  } catch (error) {
    console.error('获取职位列表异常:', error)
    return {
      jobs: [],
      total: 0,
      page,
      pageSize,
      totalPages: 0,
    }
  }
}

/**
 * 获取单个职位详情
 */
export async function getJobById(jobId: string): Promise<JobWithEmployer | null> {
  const supabase = await createClient()

  try {
    const { data, error } = await supabase
      .from('jobs')
      .select(`
        *,
        employer:employer_profiles(*)
      `)
      .eq('id', jobId)
      .single()

    if (error) {
      console.error('获取职位详情失败:', error)
      return null
    }

    return data as JobWithEmployer
  } catch (error) {
    console.error('获取职位详情异常:', error)
    return null
  }
}

/**
 * 获取推荐职位（基于求职者技能）
 */
export async function getRecommendedJobs(
  jobseekerId: string,
  limit: number = 6
): Promise<JobWithEmployer[]> {
  const supabase = await createClient()

  try {
    // 获取求职者技能
    const { data: profile } = await supabase
      .from('jobseeker_profiles')
      .select('skills')
      .eq('id', jobseekerId)
      .single()

    if (!profile || !profile.skills || profile.skills.length === 0) {
      // 如果没有技能，返回最新的职位
      const { data } = await supabase
        .from('jobs')
        .select(`
          *,
          employer:employer_profiles(*)
        `)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(limit)

      return (data as JobWithEmployer[]) || []
    }

    // 查找技能匹配的职位
    const { data, error } = await supabase
      .from('jobs')
      .select(`
        *,
        employer:employer_profiles(*)
      `)
      .eq('status', 'active')
      .overlaps('required_skills', profile.skills)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('获取推荐职位失败:', error)
      return []
    }

    return (data as JobWithEmployer[]) || []
  } catch (error) {
    console.error('获取推荐职位异常:', error)
    return []
  }
}

/**
 * 获取所有可用的技能标签（从所有职位中提取）
 */
export async function getAllSkills(): Promise<string[]> {
  const supabase = await createClient()

  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('required_skills')
      .eq('status', 'active')

    if (error) {
      console.error('获取技能标签失败:', error)
      return []
    }

    // 提取所有技能并去重
    const allSkills = new Set<string>()
    data?.forEach((job) => {
      if (job.required_skills && Array.isArray(job.required_skills)) {
        job.required_skills.forEach((skill: string) => allSkills.add(skill))
      }
    })

    return Array.from(allSkills).sort()
  } catch (error) {
    console.error('获取技能标签异常:', error)
    return []
  }
}

/**
 * 获取所有可用的地点（从所有职位中提取）
 */
export async function getAllLocations(): Promise<string[]> {
  const supabase = await createClient()

  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('location')
      .eq('status', 'active')
      .not('location', 'is', null)

    if (error) {
      console.error('获取地点列表失败:', error)
      return []
    }

    // 提取所有地点并去重
    const allLocations = new Set<string>()
    data?.forEach((job) => {
      if (job.location) {
        allLocations.add(job.location)
      }
    })

    return Array.from(allLocations).sort()
  } catch (error) {
    console.error('获取地点列表异常:', error)
    return []
  }
}

/**
 * 获取企业发布的所有职位
 */
export async function getEmployerJobs(): Promise<Job[]> {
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

  // 3. 获取所有职位
  const { data: jobs, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('employer_id', profile.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('获取职位列表失败:', error)
    return []
  }

  return jobs as Job[]
}

/**
 * 创建新职位
 */
export async function createJob(jobData: {
  title: string
  titleCn?: string
  description: string
  requirements?: string
  requiredSkills: string[]
  location?: string
  employmentType?: string
  salaryRange?: string
  status: 'active' | 'closed' | 'draft'
}) {
  const supabase = await createClient()

  // 1. 检查用户是否登录
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '请先登录' }
  }

  // 2. 获取企业资料
  const { data: profile, error: profileError } = await supabase
    .from('employer_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (profileError || !profile) {
    return { error: '未找到企业资料，请先完善企业信息' }
  }

  // 3. 创建职位
  const { data: job, error: jobError } = await supabase
    .from('jobs')
    .insert({
      employer_id: profile.id,
      title: jobData.title,
      title_cn: jobData.titleCn || null,
      description: jobData.description,
      requirements: jobData.requirements || null,
      required_skills: jobData.requiredSkills,
      location: jobData.location || null,
      employment_type: jobData.employmentType || null,
      salary_range: jobData.salaryRange || null,
      status: jobData.status,
    })
    .select()
    .single()

  if (jobError) {
    console.error('创建职位失败:', jobError)
    return { error: '创建职位失败，请稍后重试' }
  }

  // 4. 重新验证相关页面
  revalidatePath('/employer/jobs')
  revalidatePath('/jobs')

  return { success: true, job }
}

/**
 * 更新职位
 */
export async function updateJob(
  jobId: string,
  jobData: {
    title: string
    titleCn?: string
    description: string
    requirements?: string
    requiredSkills: string[]
    location?: string
    employmentType?: string
    salaryRange?: string
    status: 'active' | 'closed' | 'draft'
  }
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

  // 3. 验证职位所有权
  const { data: existingJob } = await supabase
    .from('jobs')
    .select('id')
    .eq('id', jobId)
    .eq('employer_id', profile.id)
    .single()

  if (!existingJob) {
    return { error: '职位不存在或无权限编辑' }
  }

  // 4. 更新职位
  const { error: updateError } = await supabase
    .from('jobs')
    .update({
      title: jobData.title,
      title_cn: jobData.titleCn || null,
      description: jobData.description,
      requirements: jobData.requirements || null,
      required_skills: jobData.requiredSkills,
      location: jobData.location || null,
      employment_type: jobData.employmentType || null,
      salary_range: jobData.salaryRange || null,
      status: jobData.status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', jobId)

  if (updateError) {
    console.error('更新职位失败:', updateError)
    return { error: '更新职位失败，请稍后重试' }
  }

  // 5. 重新验证相关页面
  revalidatePath('/employer/jobs')
  revalidatePath(`/employer/jobs/${jobId}/edit`)
  revalidatePath(`/jobs/${jobId}`)
  revalidatePath('/jobs')

  return { success: true }
}

/**
 * 删除职位
 */
export async function deleteJob(jobId: string) {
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

  // 3. 验证职位所有权
  const { data: existingJob } = await supabase
    .from('jobs')
    .select('id')
    .eq('id', jobId)
    .eq('employer_id', profile.id)
    .single()

  if (!existingJob) {
    return { error: '职位不存在或无权限删除' }
  }

  // 4. 删除职位
  const { error: deleteError } = await supabase.from('jobs').delete().eq('id', jobId)

  if (deleteError) {
    console.error('删除职位失败:', deleteError)
    return { error: '删除职位失败，请稍后重试' }
  }

  // 5. 重新验证相关页面
  revalidatePath('/employer/jobs')
  revalidatePath('/jobs')

  return { success: true }
}
