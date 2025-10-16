'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

// 获取课程的所有测试
export async function getCourseAssessments(courseId: string) {
  const supabase = await createClient()

  const { data: assessments, error } = await supabase
    .from('course_assessments')
    .select('*')
    .eq('course_id', courseId)
    .order('created_at', { ascending: false })

  if (error) {
    return { error: error.message }
  }

  return { assessments }
}

// 获取单个测试详情
export async function getAssessment(assessmentId: string) {
  const supabase = await createClient()

  const { data: assessment, error } = await supabase
    .from('course_assessments')
    .select('*')
    .eq('id', assessmentId)
    .single()

  if (error) {
    return { error: error.message }
  }

  return { assessment }
}

// 创建测试
export async function createAssessment(data: {
  courseId: string
  title: string
  description?: string
  questions: any[]
  passingScore: number
  timeLimitMinutes?: number
}) {
  const supabase = await createClient()

  // 验证用户权限
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '请先登录' }
  }

  // 验证是否是课程的培训机构
  const { data: course } = await supabase
    .from('training_courses')
    .select('trainer_id')
    .eq('id', data.courseId)
    .single()

  if (!course) {
    return { error: '课程不存在' }
  }

  const { data: trainer } = await supabase
    .from('trainer_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!trainer || trainer.id !== course.trainer_id) {
    return { error: '无权限操作此课程' }
  }

  // 创建测试
  const { data: assessment, error } = await supabase
    .from('course_assessments')
    .insert({
      course_id: data.courseId,
      title: data.title,
      description: data.description,
      questions: data.questions,
      passing_score: data.passingScore,
      time_limit_minutes: data.timeLimitMinutes,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/trainer/courses/${data.courseId}/assessments`)
  return { assessment }
}

// 更新测试
export async function updateAssessment(
  assessmentId: string,
  data: {
    title?: string
    description?: string
    questions?: any[]
    passingScore?: number
    timeLimitMinutes?: number
  }
) {
  const supabase = await createClient()

  // 验证用户权限
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '请先登录' }
  }

  // 获取测试信息
  const { data: assessment } = await supabase
    .from('course_assessments')
    .select('course_id, training_courses(trainer_id)')
    .eq('id', assessmentId)
    .single()

  if (!assessment) {
    return { error: '测试不存在' }
  }

  const { data: trainer } = await supabase
    .from('trainer_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!trainer || trainer.id !== (assessment.training_courses as any).trainer_id) {
    return { error: '无权限操作此测试' }
  }

  // 更新测试
  const updateData: any = {}
  if (data.title !== undefined) updateData.title = data.title
  if (data.description !== undefined) updateData.description = data.description
  if (data.questions !== undefined) updateData.questions = data.questions
  if (data.passingScore !== undefined) updateData.passing_score = data.passingScore
  if (data.timeLimitMinutes !== undefined)
    updateData.time_limit_minutes = data.timeLimitMinutes

  const { error } = await supabase
    .from('course_assessments')
    .update(updateData)
    .eq('id', assessmentId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/trainer/courses/${assessment.course_id}/assessments`)
  return { success: true }
}

// 删除测试
export async function deleteAssessment(assessmentId: string) {
  const supabase = await createClient()

  // 验证用户权限
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: '请先登录' }
  }

  // 获取测试信息
  const { data: assessment } = await supabase
    .from('course_assessments')
    .select('course_id, training_courses(trainer_id)')
    .eq('id', assessmentId)
    .single()

  if (!assessment) {
    return { error: '测试不存在' }
  }

  const { data: trainer } = await supabase
    .from('trainer_profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!trainer || trainer.id !== (assessment.training_courses as any).trainer_id) {
    return { error: '无权限操作此测试' }
  }

  // 删除测试
  const { error } = await supabase
    .from('course_assessments')
    .delete()
    .eq('id', assessmentId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/trainer/courses/${assessment.course_id}/assessments`)
  return { success: true }
}

// 获取测试（求职者端）
export async function getAssessmentForTest(courseId: string) {
  const supabase = await createClient()

  // 验证用户是否已报名课程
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
    return { error: '只有求职者可以参加测试' }
  }

  // 检查是否已报名
  const { data: enrollment } = await supabase
    .from('course_enrollments')
    .select('id, enrollment_status')
    .eq('course_id', courseId)
    .eq('jobseeker_id', jobseeker.id)
    .neq('enrollment_status', 'dropped')
    .single()

  if (!enrollment) {
    return { error: '您还未报名此课程' }
  }

  // 获取测试
  const { data: assessment, error } = await supabase
    .from('course_assessments')
    .select('*')
    .eq('course_id', courseId)
    .single()

  if (error || !assessment) {
    return { error: '此课程暂无测试' }
  }

  // 获取之前的测试记录
  const { data: attempts } = await supabase
    .from('assessment_attempts')
    .select('*')
    .eq('assessment_id', assessment.id)
    .eq('enrollment_id', enrollment.id)
    .order('created_at', { ascending: false })

  return { assessment, enrollment, attempts: attempts || [] }
}

// 提交测试答案
export async function submitAssessment(data: {
  assessmentId: string
  enrollmentId: string
  answers: any[]
  startedAt: string
}) {
  const supabase = await createClient()

  // 获取测试信息
  const { data: assessment } = await supabase
    .from('course_assessments')
    .select('*')
    .eq('id', data.assessmentId)
    .single()

  if (!assessment) {
    return { error: '测试不存在' }
  }

  // 计算分数
  const questions = assessment.questions as any[]
  let correctCount = 0

  questions.forEach((question, index) => {
    const userAnswer = data.answers[index]
    if (question.type === 'single_choice') {
      if (userAnswer === question.correctAnswer) {
        correctCount++
      }
    } else if (question.type === 'multiple_choice') {
      const correct = JSON.stringify(userAnswer?.sort()) === JSON.stringify(question.correctAnswer?.sort())
      if (correct) {
        correctCount++
      }
    }
  })

  const score = Math.round((correctCount / questions.length) * 100)
  const passed = score >= assessment.passing_score

  // 保存测试结果
  const { data: attempt, error } = await supabase
    .from('assessment_attempts')
    .insert({
      assessment_id: data.assessmentId,
      enrollment_id: data.enrollmentId,
      score,
      passed,
      answers: data.answers,
      started_at: data.startedAt,
      submitted_at: new Date().toISOString(),
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  // 如果通过测试且课程已完成，生成证书
  if (passed) {
    const { data: enrollment } = await supabase
      .from('course_enrollments')
      .select('*, training_courses(*)')
      .eq('id', data.enrollmentId)
      .single()

    if (enrollment && enrollment.enrollment_status === 'completed') {
      // 这里可以触发证书生成
      // 暂时先不实现，留待后续
    }
  }

  revalidatePath(`/jobseeker/courses/${assessment.course_id}/test`)
  return { attempt, score, passed }
}

