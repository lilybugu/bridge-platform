-- ============================================
-- 培训系统数据库表创建脚本
-- 在 Supabase SQL Editor 中执行此脚本
-- ============================================

-- 1. 扩展用户类型以支持培训机构
ALTER TABLE users 
DROP CONSTRAINT IF EXISTS users_user_type_check;

ALTER TABLE users 
ADD CONSTRAINT users_user_type_check 
CHECK (user_type IN ('jobseeker', 'employer', 'trainer'));

-- 2. 培训机构资料表
CREATE TABLE IF NOT EXISTS trainer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  organization_name VARCHAR(255) NOT NULL,
  organization_name_cn VARCHAR(255),
  organization_type VARCHAR(50) CHECK (organization_type IN ('company', 'institution', 'individual')),
  description TEXT,
  website VARCHAR(255),
  logo_url TEXT,
  location VARCHAR(255),
  contact_person VARCHAR(255),
  contact_email VARCHAR(255),
  contact_phone VARCHAR(50),
  certifications JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_trainer_profiles_user ON trainer_profiles(user_id);

-- 3. 培训课程表
CREATE TABLE IF NOT EXISTS training_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trainer_id UUID REFERENCES trainer_profiles(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  title_cn VARCHAR(255),
  description TEXT NOT NULL,
  course_type VARCHAR(20) CHECK (course_type IN ('online', 'offline', 'hybrid')),
  
  -- 技能关联（核心字段）
  target_skills JSONB DEFAULT '[]'::jsonb,
  
  -- 线上课程字段
  video_url TEXT,
  course_materials JSONB DEFAULT '[]'::jsonb,
  duration_hours INTEGER,
  
  -- 线下课程字段
  training_location VARCHAR(255),
  training_schedule JSONB DEFAULT '[]'::jsonb,
  max_participants INTEGER,
  current_participants INTEGER DEFAULT 0,
  
  -- 通用字段
  difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced')),
  language VARCHAR(50),
  price DECIMAL(10, 2),
  currency VARCHAR(10) DEFAULT 'BRL',
  
  -- 认证相关
  has_certificate BOOLEAN DEFAULT false,
  certificate_name VARCHAR(255),
  
  -- 状态
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'draft')),
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_courses_trainer ON training_courses(trainer_id);
CREATE INDEX IF NOT EXISTS idx_courses_status ON training_courses(status);
CREATE INDEX IF NOT EXISTS idx_courses_type ON training_courses(course_type);

-- 4. 课程注册表
CREATE TABLE IF NOT EXISTS course_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES training_courses(id) ON DELETE CASCADE,
  jobseeker_id UUID REFERENCES jobseeker_profiles(id) ON DELETE CASCADE,
  
  -- 学习进度
  enrollment_status VARCHAR(20) DEFAULT 'enrolled' 
    CHECK (enrollment_status IN ('enrolled', 'in_progress', 'completed', 'dropped')),
  progress_percentage INTEGER DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
  
  -- 时间记录
  enrolled_at TIMESTAMP DEFAULT NOW(),
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  
  -- 学习数据
  learning_data JSONB DEFAULT '{}'::jsonb,
  
  UNIQUE(course_id, jobseeker_id)
);

CREATE INDEX IF NOT EXISTS idx_enrollments_course ON course_enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_jobseeker ON course_enrollments(jobseeker_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_status ON course_enrollments(enrollment_status);

-- 5. 课程测试表
CREATE TABLE IF NOT EXISTS course_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES training_courses(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  questions JSONB NOT NULL,
  passing_score INTEGER DEFAULT 70,
  time_limit_minutes INTEGER,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assessments_course ON course_assessments(course_id);

-- 6. 测试结果表
CREATE TABLE IF NOT EXISTS assessment_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID REFERENCES course_assessments(id) ON DELETE CASCADE,
  enrollment_id UUID REFERENCES course_enrollments(id) ON DELETE CASCADE,
  
  -- 测试结果
  score INTEGER NOT NULL,
  passed BOOLEAN NOT NULL,
  answers JSONB NOT NULL,
  
  -- 时间记录
  started_at TIMESTAMP NOT NULL,
  submitted_at TIMESTAMP NOT NULL,
  
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_attempts_assessment ON assessment_attempts(assessment_id);
CREATE INDEX IF NOT EXISTS idx_attempts_enrollment ON assessment_attempts(enrollment_id);

-- 7. 技能认证表
CREATE TABLE IF NOT EXISTS skill_certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  jobseeker_id UUID REFERENCES jobseeker_profiles(id) ON DELETE CASCADE,
  course_id UUID REFERENCES training_courses(id) ON DELETE CASCADE,
  enrollment_id UUID REFERENCES course_enrollments(id) ON DELETE CASCADE,
  
  -- 认证信息
  certificate_name VARCHAR(255) NOT NULL,
  skills_acquired JSONB NOT NULL,
  certificate_url TEXT,
  certificate_number VARCHAR(100) UNIQUE,
  
  -- 有效期
  issued_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP,
  
  -- 验证
  is_verified BOOLEAN DEFAULT true,
  
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_certifications_jobseeker ON skill_certifications(jobseeker_id);
CREATE INDEX IF NOT EXISTS idx_certifications_course ON skill_certifications(course_id);
CREATE INDEX IF NOT EXISTS idx_certifications_number ON skill_certifications(certificate_number);

-- 8. 职位推荐表
CREATE TABLE IF NOT EXISTS job_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  jobseeker_id UUID REFERENCES jobseeker_profiles(id) ON DELETE CASCADE,
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  
  -- 推荐原因
  recommendation_reason VARCHAR(20) CHECK (recommendation_reason IN ('skill_match', 'certification', 'location', 'experience')),
  match_score INTEGER CHECK (match_score >= 0 AND match_score <= 100),
  matched_skills JSONB DEFAULT '[]'::jsonb,
  
  -- 基于认证的推荐
  certification_id UUID REFERENCES skill_certifications(id) ON DELETE SET NULL,
  
  -- 状态
  is_viewed BOOLEAN DEFAULT false,
  is_applied BOOLEAN DEFAULT false,
  
  created_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(jobseeker_id, job_id)
);

CREATE INDEX IF NOT EXISTS idx_recommendations_jobseeker ON job_recommendations(jobseeker_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_job ON job_recommendations(job_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_certification ON job_recommendations(certification_id);

-- ============================================
-- 验证表创建
-- ============================================

-- 查看所有表
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN (
    'trainer_profiles',
    'training_courses',
    'course_enrollments',
    'course_assessments',
    'assessment_attempts',
    'skill_certifications',
    'job_recommendations'
  )
ORDER BY table_name;

-- 查看用户类型约束
SELECT conname, pg_get_constraintdef(oid) 
FROM pg_constraint 
WHERE conrelid = 'users'::regclass 
  AND conname = 'users_user_type_check';

-- ============================================
-- 完成提示
-- ============================================

DO $$
BEGIN
  RAISE NOTICE '✅ 培训系统数据库表创建完成！';
  RAISE NOTICE '📊 已创建 7 个新表：';
  RAISE NOTICE '   1. trainer_profiles - 培训机构资料';
  RAISE NOTICE '   2. training_courses - 培训课程';
  RAISE NOTICE '   3. course_enrollments - 课程注册';
  RAISE NOTICE '   4. course_assessments - 课程测试';
  RAISE NOTICE '   5. assessment_attempts - 测试结果';
  RAISE NOTICE '   6. skill_certifications - 技能认证';
  RAISE NOTICE '   7. job_recommendations - 职位推荐';
  RAISE NOTICE '';
  RAISE NOTICE '🔧 已扩展用户类型支持：jobseeker, employer, trainer';
  RAISE NOTICE '';
  RAISE NOTICE '📝 下一步：创建 TypeScript 类型定义和表单验证';
END $$;

