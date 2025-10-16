'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

// 技能匹配算法
function calculateMatchScore(
  jobseekerSkills: string[],
  jobRequiredSkills: string[],
  certifiedSkills: string[] = []
): { score: number; matchedSkills: string[] } {
  let score = 0
  const matchedSkills: string[] = []

  // 基础技能匹配（每个匹配 +10分）
  jobseekerSkills.forEach((skill) => {
    if (jobRequiredSkills.includes(skill)) {
      matchedSkills.push(skill)
      score += 10
    }
  })

  // 认证技能加权（每个认证技能额外 +10分）
  certifiedSkills.forEach((skill) => {
    if (jobRequiredSkills.includes(skill) && matchedSkills.includes(skill)) {
      score += 10 // 额外加分
    }
  })

  // 归一化到 0-100
  const maxScore = jobRequiredSkills.length * 20
  const normalizedScore = maxScore > 0 ? Math.min(100, Math.round((score / maxScore) * 100)) : 0

  return { score: normalizedScore, matchedSkills }
}

// 生成职位推荐
export async function generateRecommendations(jobseekerId?: string) {
  const supabase = await createClient()

  // 如果没有提供 jobseekerId，从当前用户获取
  let targetJobseekerId = jobseekerId

  if (!targetJobseekerId) {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { error: '请先登录' }
    }

    const { data: jobseeker } = await supabase
      .from('jobseeker_profiles')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (!jobseeker) {
      return { error: '只有求职者可以获取推荐' }
    }

    targetJobseekerId = jobseeker.id
  }

  // 获取求职者的技能
  const { data: jobseeker } = await supabase
    .from('jobseeker_profiles')
    .select('skills')
    .eq('id', targetJobseekerId)
    .single()

  if (!jobseeker) {
    return { error: '求职者不存在' }
  }

  const jobseekerSkills = (jobseeker.skills as string[]) || []

  // 获取求职者的认证技能
  const { data: certifications } = await supabase
    .from('skill_certifications')
    .select('skills_acquired')
    .eq('jobseeker_id', targetJobseekerId)
    .eq('is_verified', true)

  const certifiedSkills: string[] = []
  certifications?.forEach((cert) => {
    const skills = cert.skills_acquired as string[]
    certifiedSkills.push(...skills)
  })

  // 获取所有活跃的职位
  const { data: jobs } = await supabase
    .from('jobs')
    .select('id, required_skills')
    .eq('status', 'active')

  if (!jobs || jobs.length === 0) {
    return { recommendations: [] }
  }

  // 计算每个职位的匹配分数
  const recommendations: any[] = []

  for (const job of jobs) {
    const requiredSkills = (job.required_skills as string[]) || []

    if (requiredSkills.length === 0) continue

    const { score, matchedSkills } = calculateMatchScore(
      jobseekerSkills,
      requiredSkills,
      certifiedSkills
    )

    // 只推荐匹配度 >= 30% 的职位
    if (score >= 30) {
      // 确定推荐原因
      let recommendationReason: 'skill_match' | 'certification' = 'skill_match'
      let certificationId = null

      // 如果有认证技能匹配，优先标记为基于认证的推荐
      const hasCertifiedMatch = matchedSkills.some((skill) =>
        certifiedSkills.includes(skill)
      )

      if (hasCertifiedMatch && certifications && certifications.length > 0) {
        recommendationReason = 'certification'
        // 找到相关的认证
        const relatedCert = certifications.find((cert) => {
          const skills = cert.skills_acquired as string[]
          return skills.some((skill) => matchedSkills.includes(skill))
        })
        if (relatedCert) {
          certificationId = (relatedCert as any).id
        }
      }

      recommendations.push({
        jobseeker_id: targetJobseekerId,
        job_id: job.id,
        recommendation_reason: recommendationReason,
        match_score: score,
        matched_skills: matchedSkills,
        certification_id: certificationId,
      })
    }
  }

  // 按匹配分数排序
  recommendations.sort((a, b) => b.match_score - a.match_score)

  // 删除旧的推荐记录
  await supabase
    .from('job_recommendations')
    .delete()
    .eq('jobseeker_id', targetJobseekerId)

  // 插入新的推荐记录
  if (recommendations.length > 0) {
    const { error } = await supabase
      .from('job_recommendations')
      .insert(recommendations)

    if (error) {
      console.error('插入推荐记录失败:', error)
      return { error: error.message }
    }
  }

  revalidatePath('/jobseeker/recommendations')
  return { recommendations, count: recommendations.length }
}

// 获取推荐列表
export async function getRecommendations() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '请先登录' }
  }

  const { data: jobseeker } = await supabase
    .from('jobseeker_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!jobseeker) {
    return { error: '只有求职者可以查看推荐' }
  }

  // 获取推荐列表
  const { data: recommendations, error } = await supabase
    .from('job_recommendations')
    .select(
      `
      *,
      jobs (
        id,
        title,
        location,
        employment_type,
        salary_range,
        required_skills,
        created_at,
        employer_id,
        employer_profiles (
          company_name,
          logo_url
        )
      ),
      skill_certifications (
        certificate_name,
        certificate_number
      )
    `
    )
    .eq('jobseeker_id', jobseeker.id)
    .order('match_score', { ascending: false })

  if (error) {
    return { error: error.message }
  }

  return { recommendations }
}

// 标记推荐为已查看
export async function markRecommendationAsViewed(recommendationId: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('job_recommendations')
    .update({ is_viewed: true })
    .eq('id', recommendationId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/jobseeker/recommendations')
  return { success: true }
}

// 从推荐列表申请职位
export async function applyFromRecommendation(recommendationId: string) {
  const supabase = await createClient()

  // 获取推荐信息
  const { data: recommendation } = await supabase
    .from('job_recommendations')
    .select('job_id, jobseeker_id')
    .eq('id', recommendationId)
    .single()

  if (!recommendation) {
    return { error: '推荐不存在' }
  }

  // 检查是否已申请
  const { data: existingApplication } = await supabase
    .from('job_applications')
    .select('id')
    .eq('job_id', recommendation.job_id)
    .eq('jobseeker_id', recommendation.jobseeker_id)
    .single()

  if (existingApplication) {
    return { error: '您已经申请过这个职位了' }
  }

  // 创建申请
  const { error: applicationError } = await supabase
    .from('job_applications')
    .insert({
      job_id: recommendation.job_id,
      jobseeker_id: recommendation.jobseeker_id,
      status: 'pending',
    })

  if (applicationError) {
    return { error: applicationError.message }
  }

  // 更新推荐状态
  await supabase
    .from('job_recommendations')
    .update({ is_applied: true, is_viewed: true })
    .eq('id', recommendationId)

  revalidatePath('/jobseeker/recommendations')
  revalidatePath('/jobseeker/applications')
  return { success: true }
}

// 获取推荐统计
export async function getRecommendationStats() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '请先登录' }
  }

  const { data: jobseeker } = await supabase
    .from('jobseeker_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!jobseeker) {
    return { error: '只有求职者可以查看统计' }
  }

  // 获取统计数据
  const { data: recommendations } = await supabase
    .from('job_recommendations')
    .select('is_viewed, is_applied, recommendation_reason')
    .eq('jobseeker_id', jobseeker.id)

  if (!recommendations) {
    return {
      stats: {
        total: 0,
        unviewed: 0,
        applied: 0,
        byReason: {
          skill_match: 0,
          certification: 0,
        },
      },
    }
  }

  const stats = {
    total: recommendations.length,
    unviewed: recommendations.filter((r) => !r.is_viewed).length,
    applied: recommendations.filter((r) => r.is_applied).length,
    byReason: {
      skill_match: recommendations.filter((r) => r.recommendation_reason === 'skill_match')
        .length,
      certification: recommendations.filter((r) => r.recommendation_reason === 'certification')
        .length,
    },
  }

  return { stats }
}

