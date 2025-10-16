-- ============================================
-- 步骤20：智能推荐功能 - 完整测试数据
-- ============================================

-- 说明：
-- 1. 本脚本创建完整的测试数据，包括用户、简历、职位、课程等
-- 2. 所有密码都是: 111111
-- 3. 请在 Supabase SQL Editor 中执行

-- ============================================
-- 清理旧数据（可选，谨慎使用）
-- ============================================
-- DELETE FROM job_recommendations;
-- DELETE FROM applications WHERE jobseeker_id IN (SELECT id FROM jobseeker_profiles WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@test.com'));
-- DELETE FROM jobs WHERE employer_id IN (SELECT id FROM employer_profiles WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@test.com'));

-- ============================================
-- 1. 测试用户账号
-- ============================================

-- 注意：用户需要通过注册页面创建，因为需要 Supabase Auth
-- 以下是测试账号列表，请手动注册或使用现有账号

/*
测试账号列表：

求职者账号：
1. zhangsan@qq.com / 111111
   - 姓名：张三
   - 技能：React, Node.js, TypeScript
   - 已完成课程：React 基础课程
   - 预期推荐：前端、全栈职位

2. lisi@qq.com / 111111
   - 姓名：李四
   - 技能：Python, Django, PostgreSQL
   - 无认证
   - 预期推荐：后端职位

3. wangwu@qq.com / 111111
   - 姓名：王五
   - 技能：Java, Spring Boot, MySQL
   - 无认证
   - 预期推荐：Java 开发职位

企业账号：
1. company1@test.com / 111111
   - 公司：科技创新有限公司
   - 发布职位：前端开发、全栈开发

2. company2@test.com / 111111
   - 公司：互联网科技公司
   - 发布职位：后端开发、Python 工程师

培训机构账号：
1. trainer1@test.com / 111111
   - 机构：优质培训机构
   - 课程：React 基础课程、Python 进阶课程
*/

-- ============================================
-- 2. 更新求职者简历（假设用户已注册）
-- ============================================

-- 更新 zhangsan@qq.com 的简历
UPDATE jobseeker_profiles
SET 
  skills = '["React", "Node.js", "TypeScript", "JavaScript", "HTML", "CSS"]'::jsonb,
  bio = '3年前端开发经验，熟悉 React 生态系统',
  location = '圣保罗',
  languages = '[
    {"language": "中文", "proficiency": "母语"},
    {"language": "葡萄牙语", "proficiency": "流利"},
    {"language": "英语", "proficiency": "良好"}
  ]'::jsonb,
  education = '[
    {
      "degree": "本科",
      "field": "计算机科学",
      "institution": "北京大学",
      "graduationYear": "2020"
    }
  ]'::jsonb,
  experience = '[
    {
      "title": "前端开发工程师",
      "company": "某科技公司",
      "startDate": "2020-07",
      "endDate": "2023-12",
      "description": "负责公司主要产品的前端开发，使用 React 和 TypeScript"
    }
  ]'::jsonb
WHERE user_id = (SELECT id FROM users WHERE email = 'zhangsan@qq.com');

-- 更新 lisi@qq.com 的简历
UPDATE jobseeker_profiles
SET 
  skills = '["Python", "Django", "PostgreSQL", "REST API", "Docker"]'::jsonb,
  bio = '2年后端开发经验，擅长 Python 和数据库设计',
  location = '里约热内卢',
  languages = '[
    {"language": "中文", "proficiency": "母语"},
    {"language": "葡萄牙语", "proficiency": "流利"}
  ]'::jsonb,
  education = '[
    {
      "degree": "本科",
      "field": "软件工程",
      "institution": "清华大学",
      "graduationYear": "2021"
    }
  ]'::jsonb,
  experience = '[
    {
      "title": "后端开发工程师",
      "company": "某互联网公司",
      "startDate": "2021-07",
      "endDate": "2024-01",
      "description": "负责后端 API 开发和数据库设计"
    }
  ]'::jsonb
WHERE user_id = (SELECT id FROM users WHERE email = 'lisi@qq.com');

-- 更新 wangwu@qq.com 的简历
UPDATE jobseeker_profiles
SET 
  skills = '["Java", "Spring Boot", "MySQL", "Redis", "Microservices"]'::jsonb,
  bio = '4年 Java 开发经验，熟悉微服务架构',
  location = '圣保罗',
  languages = '[
    {"language": "中文", "proficiency": "母语"},
    {"language": "葡萄牙语", "proficiency": "良好"}
  ]'::jsonb,
  education = '[
    {
      "degree": "硕士",
      "field": "计算机技术",
      "institution": "复旦大学",
      "graduationYear": "2019"
    }
  ]'::jsonb,
  experience = '[
    {
      "title": "Java 开发工程师",
      "company": "某大型企业",
      "startDate": "2019-07",
      "endDate": "2024-01",
      "description": "负责微服务架构设计和开发"
    }
  ]'::jsonb
WHERE user_id = (SELECT id FROM users WHERE email = 'wangwu@qq.com');

-- ============================================
-- 3. 创建测试职位
-- ============================================

-- 获取企业 ID（假设企业已注册并完善资料）
DO $$
DECLARE
  company1_id UUID;
  company2_id UUID;
BEGIN
  -- 获取企业 ID
  SELECT id INTO company1_id FROM employer_profiles WHERE user_id = (SELECT id FROM users WHERE email = 'company1@test.com');
  SELECT id INTO company2_id FROM employer_profiles WHERE user_id = (SELECT id FROM users WHERE email = 'company2@test.com');

  -- 如果企业存在，创建职位
  IF company1_id IS NOT NULL THEN
    -- 职位1：前端开发工程师（匹配 zhangsan）
    INSERT INTO jobs (
      employer_id,
      title,
      location,
      employment_type,
      description,
      requirements,
      required_skills,
      salary_range,
      status
    ) VALUES (
      company1_id,
      'React 前端开发工程师',
      '圣保罗',
      'full-time',
      '我们正在寻找一位经验丰富的 React 前端开发工程师，负责公司核心产品的前端开发。',
      '- 3年以上前端开发经验
- 精通 React 和 TypeScript
- 熟悉现代前端工具链
- 良好的团队协作能力',
      '["React", "TypeScript", "JavaScript", "HTML", "CSS"]'::jsonb,
      'R$ 8,000 - R$ 15,000',
      'active'
    ) ON CONFLICT DO NOTHING;

    -- 职位2：全栈开发工程师（匹配 zhangsan）
    INSERT INTO jobs (
      employer_id,
      title,
      location,
      employment_type,
      description,
      requirements,
      required_skills,
      salary_range,
      status
    ) VALUES (
      company1_id,
      'Full Stack Developer',
      '圣保罗',
      'full-time',
      '寻找全栈开发工程师，负责前后端开发。',
      '- 熟悉 React 和 Node.js
- 有全栈开发经验
- 了解数据库设计',
      '["React", "Node.js", "TypeScript", "MongoDB"]'::jsonb,
      'R$ 10,000 - R$ 18,000',
      'active'
    ) ON CONFLICT DO NOTHING;

    -- 职位3：Node.js 后端工程师（部分匹配 zhangsan）
    INSERT INTO jobs (
      employer_id,
      title,
      location,
      employment_type,
      description,
      requirements,
      required_skills,
      salary_range,
      status
    ) VALUES (
      company1_id,
      'Node.js 后端工程师',
      '里约热内卢',
      'full-time',
      '负责后端 API 开发和维护。',
      '- 熟悉 Node.js 和 Express
- 了解数据库设计
- 有 RESTful API 开发经验',
      '["Node.js", "Express", "MongoDB", "REST API"]'::jsonb,
      'R$ 9,000 - R$ 16,000',
      'active'
    ) ON CONFLICT DO NOTHING;
  END IF;

  IF company2_id IS NOT NULL THEN
    -- 职位4：Python 后端工程师（匹配 lisi）
    INSERT INTO jobs (
      employer_id,
      title,
      location,
      employment_type,
      description,
      requirements,
      required_skills,
      salary_range,
      status
    ) VALUES (
      company2_id,
      'Python 后端开发工程师',
      '里约热内卢',
      'full-time',
      '寻找 Python 后端开发工程师，负责后端系统开发。',
      '- 2年以上 Python 开发经验
- 熟悉 Django 或 Flask
- 了解数据库设计',
      '["Python", "Django", "PostgreSQL", "REST API"]'::jsonb,
      'R$ 7,000 - R$ 14,000',
      'active'
    ) ON CONFLICT DO NOTHING;

    -- 职位5：数据工程师（部分匹配 lisi）
    INSERT INTO jobs (
      employer_id,
      title,
      location,
      employment_type,
      description,
      requirements,
      required_skills,
      salary_range,
      status
    ) VALUES (
      company2_id,
      '数据工程师',
      '圣保罗',
      'full-time',
      '负责数据管道开发和数据处理。',
      '- 熟悉 Python 和 SQL
- 有数据处理经验
- 了解数据仓库',
      '["Python", "PostgreSQL", "SQL", "ETL"]'::jsonb,
      'R$ 8,000 - R$ 15,000',
      'active'
    ) ON CONFLICT DO NOTHING;

    -- 职位6：Java 开发工程师（匹配 wangwu）
    INSERT INTO jobs (
      employer_id,
      title,
      location,
      employment_type,
      description,
      requirements,
      required_skills,
      salary_range,
      status
    ) VALUES (
      company2_id,
      'Java 开发工程师',
      '圣保罗',
      'full-time',
      '寻找 Java 开发工程师，负责微服务开发。',
      '- 3年以上 Java 开发经验
- 熟悉 Spring Boot
- 了解微服务架构',
      '["Java", "Spring Boot", "MySQL", "Microservices"]'::jsonb,
      'R$ 9,000 - R$ 17,000',
      'active'
    ) ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- ============================================
-- 4. 验证数据
-- ============================================

-- 查看求职者技能
SELECT 
  u.email,
  u.full_name,
  jp.skills,
  jp.location
FROM users u
JOIN jobseeker_profiles jp ON u.id = jp.user_id
WHERE u.email IN ('zhangsan@qq.com', 'lisi@qq.com', 'wangwu@qq.com')
ORDER BY u.email;

-- 查看职位和要求技能
SELECT
  j.title,
  ep.company_name,
  j.location,
  j.required_skills,
  j.status
FROM jobs j
JOIN employer_profiles ep ON j.employer_id = ep.id
WHERE j.status = 'active'
ORDER BY j.created_at DESC;

-- ============================================
-- 完成提示
-- ============================================
SELECT '测试数据创建完成！' as message;
SELECT '请使用以下账号登录测试：' as message;
SELECT 'zhangsan@qq.com / 111111 (求职者 - 前端)' as account;
SELECT 'lisi@qq.com / 111111 (求职者 - 后端)' as account;
SELECT 'wangwu@qq.com / 111111 (求职者 - Java)' as account;

