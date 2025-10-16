-- ============================================
-- 步骤20：智能推荐功能 - 诊断脚本
-- ============================================
-- 用于诊断为什么没有推荐职位

-- ============================================
-- 1. 检查求职者信息
-- ============================================
SELECT '=== 1. 检查求职者信息 ===' as step;

SELECT 
  u.email,
  u.full_name,
  jp.id as jobseeker_id,
  jp.skills,
  jp.location,
  CASE 
    WHEN jp.skills IS NULL THEN '❌ 没有技能'
    WHEN jsonb_array_length(jp.skills) = 0 THEN '❌ 技能列表为空'
    ELSE '✅ 有技能'
  END as skills_status
FROM users u
LEFT JOIN jobseeker_profiles jp ON u.id = jp.user_id
WHERE u.email = 'zhangsan@qq.com';

-- ============================================
-- 2. 检查活跃职位
-- ============================================
SELECT '=== 2. 检查活跃职位 ===' as step;

SELECT
  j.id,
  j.title,
  ep.company_name,
  j.status,
  j.required_skills,
  CASE
    WHEN j.required_skills IS NULL THEN '❌ 没有技能要求'
    WHEN jsonb_array_length(j.required_skills) = 0 THEN '❌ 技能要求为空'
    ELSE '✅ 有技能要求'
  END as skills_status,
  j.created_at
FROM jobs j
JOIN employer_profiles ep ON j.employer_id = ep.id
WHERE j.status = 'active'
ORDER BY j.created_at DESC;

-- ============================================
-- 3. 检查技能匹配情况
-- ============================================
SELECT '=== 3. 检查技能匹配情况 ===' as step;

WITH jobseeker_skills AS (
  SELECT 
    jp.id as jobseeker_id,
    jsonb_array_elements_text(jp.skills) as skill
  FROM jobseeker_profiles jp
  WHERE jp.user_id = (SELECT id FROM users WHERE email = 'zhangsan@qq.com')
),
job_skills AS (
  SELECT
    j.id as job_id,
    j.title,
    jsonb_array_elements_text(j.required_skills) as skill
  FROM jobs j
  WHERE j.status = 'active'
    AND j.required_skills IS NOT NULL
    AND jsonb_array_length(j.required_skills) > 0
)
SELECT 
  js.job_id,
  js.title,
  js.skill as required_skill,
  CASE 
    WHEN jsk.skill IS NOT NULL THEN '✅ 匹配'
    ELSE '❌ 不匹配'
  END as match_status,
  jsk.skill as jobseeker_skill
FROM job_skills js
LEFT JOIN jobseeker_skills jsk ON js.skill = jsk.skill
ORDER BY js.job_id, js.skill;

-- ============================================
-- 4. 计算每个职位的匹配度
-- ============================================
SELECT '=== 4. 计算每个职位的匹配度 ===' as step;

WITH jobseeker_skills AS (
  SELECT 
    jp.id as jobseeker_id,
    jp.skills
  FROM jobseeker_profiles jp
  WHERE jp.user_id = (SELECT id FROM users WHERE email = 'zhangsan@qq.com')
),
job_matches AS (
  SELECT
    j.id as job_id,
    j.title,
    j.required_skills,
    (
      SELECT COUNT(*)
      FROM jsonb_array_elements_text(j.required_skills) AS req_skill
      WHERE req_skill IN (
        SELECT jsonb_array_elements_text(jsk.skills)
        FROM jobseeker_skills jsk
      )
    ) as matched_count,
    jsonb_array_length(j.required_skills) as total_required
  FROM jobs j
  CROSS JOIN jobseeker_skills jsk
  WHERE j.status = 'active'
    AND j.required_skills IS NOT NULL
    AND jsonb_array_length(j.required_skills) > 0
)
SELECT 
  job_id,
  title,
  matched_count,
  total_required,
  ROUND((matched_count::numeric * 10 / (total_required * 20) * 100)::numeric, 0) as match_score,
  CASE 
    WHEN ROUND((matched_count::numeric * 10 / (total_required * 20) * 100)::numeric, 0) >= 30 
    THEN '✅ 应该推荐'
    ELSE '❌ 不推荐（< 30%）'
  END as recommendation_status,
  required_skills
FROM job_matches
ORDER BY match_score DESC;

-- ============================================
-- 5. 检查现有推荐记录
-- ============================================
SELECT '=== 5. 检查现有推荐记录 ===' as step;

SELECT 
  jr.id,
  jr.match_score,
  jr.matched_skills,
  jr.recommendation_reason,
  jr.is_viewed,
  jr.is_applied,
  jr.created_at,
  j.title as job_title,
  j.status as job_status
FROM job_recommendations jr
JOIN jobs j ON jr.job_id = j.id
WHERE jr.jobseeker_id = (
  SELECT id FROM jobseeker_profiles 
  WHERE user_id = (SELECT id FROM users WHERE email = 'zhangsan@qq.com')
)
ORDER BY jr.match_score DESC;

-- ============================================
-- 6. 检查认证记录
-- ============================================
SELECT '=== 6. 检查认证记录 ===' as step;

SELECT
  sc.id,
  sc.certificate_name,
  sc.skills_acquired,
  sc.is_verified,
  sc.issued_at,
  tc.title as course_title
FROM skill_certifications sc
LEFT JOIN training_courses tc ON sc.course_id = tc.id
WHERE sc.jobseeker_id = (
  SELECT id FROM jobseeker_profiles
  WHERE user_id = (SELECT id FROM users WHERE email = 'zhangsan@qq.com')
)
ORDER BY sc.issued_at DESC;

-- ============================================
-- 7. 检查课程学习记录
-- ============================================
SELECT '=== 7. 检查课程学习记录 ===' as step;

SELECT 
  ce.id,
  ce.enrollment_status,
  ce.completion_status,
  ce.progress,
  ce.enrolled_at,
  ce.completed_at,
  tc.title as course_title,
  tc.skills_covered
FROM course_enrollments ce
JOIN training_courses tc ON ce.course_id = tc.id
WHERE ce.jobseeker_id = (
  SELECT id FROM jobseeker_profiles 
  WHERE user_id = (SELECT id FROM users WHERE email = 'zhangsan@qq.com')
)
ORDER BY ce.enrolled_at DESC;

-- ============================================
-- 8. 诊断总结
-- ============================================
SELECT '=== 8. 诊断总结 ===' as step;

WITH diagnostics AS (
  SELECT 
    -- 检查求职者
    (SELECT COUNT(*) FROM jobseeker_profiles jp 
     WHERE jp.user_id = (SELECT id FROM users WHERE email = 'zhangsan@qq.com')
     AND jp.skills IS NOT NULL 
     AND jsonb_array_length(jp.skills) > 0) as has_skills,
    
    -- 检查活跃职位
    (SELECT COUNT(*) FROM jobs
     WHERE status = 'active'
     AND required_skills IS NOT NULL
     AND jsonb_array_length(required_skills) > 0) as has_jobs,
    
    -- 检查推荐记录
    (SELECT COUNT(*) FROM job_recommendations jr
     WHERE jr.jobseeker_id = (
       SELECT id FROM jobseeker_profiles 
       WHERE user_id = (SELECT id FROM users WHERE email = 'zhangsan@qq.com')
     )) as has_recommendations,
    
    -- 检查认证
    (SELECT COUNT(*) FROM skill_certifications sc
     WHERE sc.jobseeker_id = (
       SELECT id FROM jobseeker_profiles 
       WHERE user_id = (SELECT id FROM users WHERE email = 'zhangsan@qq.com')
     ) AND sc.is_verified = true) as has_certifications
)
SELECT 
  CASE WHEN has_skills > 0 THEN '✅' ELSE '❌' END || ' 求职者有技能: ' || has_skills as check_1,
  CASE WHEN has_jobs > 0 THEN '✅' ELSE '❌' END || ' 有活跃职位: ' || has_jobs as check_2,
  CASE WHEN has_recommendations > 0 THEN '✅' ELSE '❌' END || ' 有推荐记录: ' || has_recommendations as check_3,
  CASE WHEN has_certifications > 0 THEN '✅' ELSE '⚠️' END || ' 有认证: ' || has_certifications as check_4
FROM diagnostics;

-- ============================================
-- 9. 建议操作
-- ============================================
SELECT '=== 9. 建议操作 ===' as step;

SELECT 
  CASE 
    WHEN (SELECT COUNT(*) FROM jobseeker_profiles jp 
          WHERE jp.user_id = (SELECT id FROM users WHERE email = 'zhangsan@qq.com')
          AND (jp.skills IS NULL OR jsonb_array_length(jp.skills) = 0)) > 0
    THEN '❌ 请完善求职者简历，添加技能标签'
    
    WHEN (SELECT COUNT(*) FROM jobs
          WHERE status = 'active'
          AND (required_skills IS NULL OR jsonb_array_length(required_skills) = 0)) > 0
    THEN '❌ 请为职位添加 required_skills 字段'
    
    WHEN (SELECT COUNT(*) FROM job_recommendations jr
          WHERE jr.jobseeker_id = (
            SELECT id FROM jobseeker_profiles 
            WHERE user_id = (SELECT id FROM users WHERE email = 'zhangsan@qq.com')
          )) = 0
    THEN '⚠️ 没有推荐记录，请点击"刷新推荐"按钮'
    
    ELSE '✅ 一切正常，应该能看到推荐'
  END as suggestion;

-- ============================================
-- 完成
-- ============================================
SELECT '诊断完成！请查看上面的结果。' as message;

