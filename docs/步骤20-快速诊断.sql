-- ============================================
-- 快速诊断：为什么没有推荐？
-- ============================================
-- 请将 'zhangsan@qq.com' 替换为您的测试账号

-- 1. 检查用户是否存在
SELECT '=== 1. 检查用户 ===' as step;
SELECT id, email, full_name, user_type 
FROM users 
WHERE email IN ('zhangsan@qq.com', 'lisi@qq.com', 'wangwu@qq.com');

-- 2. 检查求职者资料和技能
SELECT '=== 2. 检查求职者技能 ===' as step;
SELECT 
  u.email,
  jp.id as jobseeker_id,
  jp.skills,
  jsonb_array_length(jp.skills) as skills_count
FROM users u
LEFT JOIN jobseeker_profiles jp ON u.id = jp.user_id
WHERE u.email IN ('zhangsan@qq.com', 'lisi@qq.com', 'wangwu@qq.com');

-- 3. 检查企业账号
SELECT '=== 3. 检查企业账号 ===' as step;
SELECT 
  u.email,
  ep.id as employer_id,
  ep.company_name
FROM users u
LEFT JOIN employer_profiles ep ON u.id = ep.user_id
WHERE u.email IN ('company1@test.com', 'company2@test.com');

-- 4. 检查职位
SELECT '=== 4. 检查职位 ===' as step;
SELECT 
  j.id,
  j.title,
  ep.company_name,
  j.status,
  j.required_skills,
  jsonb_array_length(j.required_skills) as skills_count
FROM jobs j
JOIN employer_profiles ep ON j.employer_id = ep.id
ORDER BY j.created_at DESC
LIMIT 10;

-- 5. 手动计算匹配度（zhangsan）
SELECT '=== 5. 手动计算匹配度（zhangsan@qq.com） ===' as step;
WITH jobseeker_skills AS (
  SELECT jsonb_array_elements_text(jp.skills) as skill
  FROM jobseeker_profiles jp
  WHERE jp.user_id = (SELECT id FROM users WHERE email = 'zhangsan@qq.com')
)
SELECT 
  j.id,
  j.title,
  j.required_skills,
  (
    SELECT array_agg(req_skill)
    FROM jsonb_array_elements_text(j.required_skills) AS req_skill
    WHERE req_skill IN (SELECT skill FROM jobseeker_skills)
  ) as matched_skills,
  (
    SELECT COUNT(*)
    FROM jsonb_array_elements_text(j.required_skills) AS req_skill
    WHERE req_skill IN (SELECT skill FROM jobseeker_skills)
  ) as matched_count,
  jsonb_array_length(j.required_skills) as total_required
FROM jobs j
WHERE j.status = 'active'
  AND j.required_skills IS NOT NULL
  AND jsonb_array_length(j.required_skills) > 0
ORDER BY matched_count DESC;

-- 6. 检查推荐记录
SELECT '=== 6. 检查推荐记录 ===' as step;
SELECT 
  jr.id,
  u.email,
  j.title,
  jr.match_score,
  jr.matched_skills,
  jr.created_at
FROM job_recommendations jr
JOIN jobseeker_profiles jp ON jr.jobseeker_id = jp.id
JOIN users u ON jp.user_id = u.id
JOIN jobs j ON jr.job_id = j.id
WHERE u.email IN ('zhangsan@qq.com', 'lisi@qq.com', 'wangwu@qq.com')
ORDER BY jr.created_at DESC;

-- 7. 诊断结果
SELECT '=== 7. 诊断结果 ===' as step;
SELECT 
  CASE 
    WHEN (SELECT COUNT(*) FROM users WHERE email = 'zhangsan@qq.com') = 0
    THEN '❌ 用户 zhangsan@qq.com 不存在，请先注册'
    
    WHEN (SELECT COUNT(*) FROM jobseeker_profiles jp 
          JOIN users u ON jp.user_id = u.id 
          WHERE u.email = 'zhangsan@qq.com') = 0
    THEN '❌ 求职者资料不存在，请检查用户类型是否为 jobseeker'
    
    WHEN (SELECT jsonb_array_length(jp.skills) 
          FROM jobseeker_profiles jp 
          JOIN users u ON jp.user_id = u.id 
          WHERE u.email = 'zhangsan@qq.com') = 0
    THEN '❌ 求职者没有技能标签，请执行测试数据脚本或手动添加'
    
    WHEN (SELECT COUNT(*) FROM jobs WHERE status = 'active') = 0
    THEN '❌ 没有活跃职位，请创建职位'
    
    WHEN (SELECT COUNT(*) FROM jobs 
          WHERE status = 'active' 
          AND required_skills IS NOT NULL 
          AND jsonb_array_length(required_skills) > 0) = 0
    THEN '❌ 职位没有技能要求，请为职位添加 required_skills'
    
    ELSE '✅ 数据正常，请在网页上点击"刷新推荐"按钮'
  END as diagnosis;

