'use server'

import { createClient } from '@/lib/supabase/server'

// ============================================
// 培训机构数据统计
// ============================================

export async function getTrainerAnalytics() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '请先登录' }
  }

  const { data: trainer } = await supabase
    .from('trainer_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!trainer) {
    return { error: '只有培训机构可以查看统计数据' }
  }

  // 1. 课程统计
  const { data: courses } = await supabase
    .from('training_courses')
    .select('id, status, created_at')
    .eq('trainer_id', trainer.id)

  const totalCourses = courses?.length || 0
  const activeCourses = courses?.filter((c) => c.status === 'published').length || 0

  // 2. 学员统计
  const { data: enrollments } = await supabase
    .from('course_enrollments')
    .select('id, enrolled_at, course_id')
    .in(
      'course_id',
      courses?.map((c) => c.id) || []
    )

  const totalStudents = enrollments?.length || 0

  // 本月新增学员
  const thisMonthStart = new Date()
  thisMonthStart.setDate(1)
  thisMonthStart.setHours(0, 0, 0, 0)

  const newStudentsThisMonth =
    enrollments?.filter((e) => new Date(e.enrolled_at) >= thisMonthStart).length || 0

  // 3. 学习数据
  const { data: enrollmentDetails } = await supabase
    .from('course_enrollments')
    .select('status, progress')
    .in(
      'course_id',
      courses?.map((c) => c.id) || []
    )

  const completedCount =
    enrollmentDetails?.filter((e) => e.status === 'completed').length || 0
  const completionRate =
    totalStudents > 0 ? Math.round((completedCount / totalStudents) * 100) : 0

  const avgProgress =
    enrollmentDetails && enrollmentDetails.length > 0
      ? Math.round(
          enrollmentDetails.reduce((sum, e) => sum + (e.progress || 0), 0) /
            enrollmentDetails.length
        )
      : 0

  // 4. 学员增长趋势（最近6个月）
  const sixMonthsAgo = new Date()
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

  const { data: trendData } = await supabase
    .from('course_enrollments')
    .select('enrolled_at, course_id')
    .in(
      'course_id',
      courses?.map((c) => c.id) || []
    )
    .gte('enrolled_at', sixMonthsAgo.toISOString())
    .order('enrolled_at')

  // 按月分组
  const monthlyData: { [key: string]: number } = {}
  trendData?.forEach((enrollment) => {
    const month = new Date(enrollment.enrolled_at).toISOString().slice(0, 7) // YYYY-MM
    monthlyData[month] = (monthlyData[month] || 0) + 1
  })

  const trend = Object.entries(monthlyData).map(([month, count]) => ({
    month,
    students: count,
  }))

  // 5. 热门课程
  const { data: courseStats } = await supabase
    .from('training_courses')
    .select(
      `
      id,
      title,
      status,
      created_at,
      course_enrollments (
        id,
        status,
        progress
      )
    `
    )
    .eq('trainer_id', trainer.id)

  const topCourses = courseStats
    ?.map((course: any) => {
      const enrollments = course.course_enrollments || []
      const completed = enrollments.filter((e: any) => e.status === 'completed').length
      const completionRate =
        enrollments.length > 0 ? Math.round((completed / enrollments.length) * 100) : 0

      return {
        id: course.id,
        title: course.title,
        students: enrollments.length,
        completionRate,
        status: course.status,
      }
    })
    .sort((a: any, b: any) => b.students - a.students)
    .slice(0, 5)

  return {
    overview: {
      totalCourses,
      activeCourses,
      totalStudents,
      newStudentsThisMonth,
    },
    learning: {
      completionRate,
      avgProgress,
      activeStudents: totalStudents - completedCount,
    },
    trend,
    topCourses,
  }
}

// ============================================
// 求职者学习报告
// ============================================

export async function getJobseekerAnalytics() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '请先登录' }
  }

  const { data: jobseeker } = await supabase
    .from('jobseeker_profiles')
    .select('id, skills')
    .eq('user_id', user.id)
    .single()

  if (!jobseeker) {
    return { error: '只有求职者可以查看学习报告' }
  }

  // 1. 学习概况
  const { data: enrollments } = await supabase
    .from('course_enrollments')
    .select('id, status, progress, enrolled_at, completed_at')
    .eq('jobseeker_id', jobseeker.id)

  const totalCourses = enrollments?.length || 0
  const inProgress = enrollments?.filter((e) => e.status === 'in_progress').length || 0
  const completed = enrollments?.filter((e) => e.status === 'completed').length || 0
  const avgProgress =
    enrollments && enrollments.length > 0
      ? Math.round(
          enrollments.reduce((sum, e) => sum + (e.progress || 0), 0) / enrollments.length
        )
      : 0

  // 2. 技能成长
  const skills = (jobseeker.skills as string[]) || []

  const { data: certifications } = await supabase
    .from('skill_certifications')
    .select('id, certificate_name, skills_acquired, issued_at')
    .eq('jobseeker_id', jobseeker.id)
    .eq('is_verified', true)

  const certificationsCount = certifications?.length || 0

  // 获取所有认证技能
  const certifiedSkills = new Set<string>()
  certifications?.forEach((cert) => {
    const skillsAcquired = cert.skills_acquired as string[]
    skillsAcquired?.forEach((skill) => certifiedSkills.add(skill))
  })

  // 3. 求职效果
  const { data: applications } = await supabase
    .from('job_applications')
    .select('id, status, created_at')
    .eq('jobseeker_id', jobseeker.id)

  const totalApplications = applications?.length || 0
  const interviews = applications?.filter((a) => a.status === 'interview').length || 0
  const hired = applications?.filter((a) => a.status === 'hired').length || 0

  // 4. 推荐匹配度
  const { data: recommendations } = await supabase
    .from('job_recommendations')
    .select('match_score')
    .eq('jobseeker_id', jobseeker.id)

  const avgMatchScore =
    recommendations && recommendations.length > 0
      ? Math.round(
          recommendations.reduce((sum, r) => sum + r.match_score, 0) / recommendations.length
        )
      : 0

  // 5. 学习历程（最近的课程）
  const { data: recentCourses } = await supabase
    .from('course_enrollments')
    .select(
      `
      id,
      status,
      progress,
      enrolled_at,
      completed_at,
      training_courses (
        id,
        title,
        duration_hours
      )
    `
    )
    .eq('jobseeker_id', jobseeker.id)
    .order('enrolled_at', { ascending: false })
    .limit(10)

  return {
    learning: {
      totalCourses,
      inProgress,
      completed,
      avgProgress,
    },
    skills: {
      totalSkills: skills.length,
      certifiedSkills: certifiedSkills.size,
      certificationsCount,
      skillsList: skills,
      certifiedSkillsList: Array.from(certifiedSkills),
    },
    jobSearch: {
      totalApplications,
      interviews,
      hired,
      avgMatchScore,
      interviewRate: totalApplications > 0 ? Math.round((interviews / totalApplications) * 100) : 0,
      hireRate: totalApplications > 0 ? Math.round((hired / totalApplications) * 100) : 0,
    },
    recentCourses,
    certifications,
  }
}

// ============================================
// 企业招聘效果分析
// ============================================

export async function getEmployerAnalytics() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '请先登录' }
  }

  const { data: employer } = await supabase
    .from('employer_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!employer) {
    return { error: '只有企业可以查看招聘分析' }
  }

  // 1. 招聘概况
  const { data: jobs } = await supabase
    .from('jobs')
    .select('id, status, created_at')
    .eq('employer_id', employer.id)

  const totalJobs = jobs?.length || 0
  const activeJobs = jobs?.filter((j) => j.status === 'active').length || 0

  // 本月新增职位
  const thisMonthStart = new Date()
  thisMonthStart.setDate(1)
  thisMonthStart.setHours(0, 0, 0, 0)

  const newJobsThisMonth =
    jobs?.filter((j) => new Date(j.created_at) >= thisMonthStart).length || 0

  // 2. 申请统计
  const { data: applications } = await supabase
    .from('job_applications')
    .select('id, status, created_at, jobseeker_id')
    .in(
      'job_id',
      jobs?.map((j) => j.id) || []
    )

  const totalApplications = applications?.length || 0

  // 本月新增申请
  const newApplicationsThisMonth =
    applications?.filter((a) => new Date(a.created_at) >= thisMonthStart).length || 0

  // 3. 候选人质量
  // 获取有认证的候选人
  const jobseekerIds = [...new Set(applications?.map((a) => a.jobseeker_id))]

  const { data: certifiedJobseekers } = await supabase
    .from('skill_certifications')
    .select('jobseeker_id')
    .in('jobseeker_id', jobseekerIds)
    .eq('is_verified', true)

  const certifiedJobseekerIds = new Set(certifiedJobseekers?.map((c) => c.jobseeker_id))
  const certifiedPercentage =
    totalApplications > 0
      ? Math.round((certifiedJobseekerIds.size / jobseekerIds.length) * 100)
      : 0

  // 4. 招聘效率
  const interviews = applications?.filter((a) => a.status === 'interview').length || 0
  const hired = applications?.filter((a) => a.status === 'hired').length || 0

  const interviewRate = totalApplications > 0 ? Math.round((interviews / totalApplications) * 100) : 0
  const hireRate = totalApplications > 0 ? Math.round((hired / totalApplications) * 100) : 0

  // 5. 职位详细数据
  const { data: jobDetails } = await supabase
    .from('jobs')
    .select(
      `
      id,
      title,
      status,
      created_at,
      job_applications (
        id,
        status,
        created_at
      )
    `
    )
    .eq('employer_id', employer.id)
    .order('created_at', { ascending: false })

  const jobStats = jobDetails?.map((job: any) => {
    const applications = job.job_applications || []
    const interviews = applications.filter((a: any) => a.status === 'interview').length
    const hired = applications.filter((a: any) => a.status === 'hired').length

    return {
      id: job.id,
      title: job.title,
      status: job.status,
      applications: applications.length,
      interviews,
      hired,
      createdAt: job.created_at,
    }
  })

  // 6. 申请趋势（最近6个月）
  const sixMonthsAgo = new Date()
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

  const recentApplications = applications?.filter(
    (a) => new Date(a.created_at) >= sixMonthsAgo
  )

  // 按月分组
  const monthlyData: { [key: string]: number } = {}
  recentApplications?.forEach((app) => {
    const month = new Date(app.created_at).toISOString().slice(0, 7) // YYYY-MM
    monthlyData[month] = (monthlyData[month] || 0) + 1
  })

  const trend = Object.entries(monthlyData).map(([month, count]) => ({
    month,
    applications: count,
  }))

  return {
    overview: {
      totalJobs,
      activeJobs,
      newJobsThisMonth,
      totalApplications,
      newApplicationsThisMonth,
    },
    quality: {
      certifiedPercentage,
      interviewRate,
      hireRate,
    },
    trend,
    jobStats,
  }
}

