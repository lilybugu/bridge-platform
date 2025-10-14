'use server'

import { createClient } from '@/lib/supabase/server'
import { JobWithEmployer } from '@/types/database'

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

