-- 为现有求职者账号添加测试简历数据
-- 请在 Supabase SQL Editor 中执行此脚本

-- 1. 查找您的求职者账号 ID（请替换邮箱）
-- SELECT id FROM auth.users WHERE email = 'your@qq.com';

-- 2. 更新求职者资料（请将 'YOUR_USER_ID' 替换为上面查询到的 ID）
UPDATE jobseeker_profiles
SET 
  nationality = '巴西',
  location = '圣保罗',
  bio = '我是一名充满热情的软件工程师，拥有5年的全栈开发经验。精通Python、JavaScript和React，热衷于学习新技术。我希望能在中国的科技公司工作，为中巴两国的技术交流做出贡献。',
  skills = ARRAY['Python', 'JavaScript', 'React', 'Node.js', 'PostgreSQL', '葡萄牙语', '英语', '中文（基础）'],
  languages = '[
    {
      "language": "葡萄牙语",
      "level": "Native"
    },
    {
      "language": "英语",
      "level": "Advanced"
    },
    {
      "language": "中文",
      "level": "Intermediate"
    }
  ]'::jsonb,
  education = '[
    {
      "degree": "计算机科学学士",
      "school": "圣保罗大学 (USP)",
      "field": "计算机科学",
      "startYear": "2015",
      "endYear": "2019"
    },
    {
      "degree": "软件工程硕士",
      "school": "坎皮纳斯州立大学 (UNICAMP)",
      "field": "软件工程",
      "startYear": "2019",
      "endYear": "2021"
    }
  ]'::jsonb,
  experience = '[
    {
      "title": "高级全栈工程师",
      "company": "TechBrasil Ltda",
      "location": "圣保罗，巴西",
      "startDate": "2021-03",
      "endDate": "2024-12",
      "description": "负责开发和维护公司的核心产品，使用React和Node.js构建高性能的Web应用。领导团队完成了多个重要项目，提升了系统性能30%。"
    },
    {
      "title": "全栈开发工程师",
      "company": "StartupSP",
      "location": "圣保罗，巴西",
      "startDate": "2019-06",
      "endDate": "2021-02",
      "description": "参与开发电商平台，使用Python Django和React。实现了支付系统集成和用户认证模块，服务超过10万用户。"
    }
  ]'::jsonb,
  updated_at = NOW()
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'your@qq.com');

-- 验证更新结果
SELECT 
  u.email,
  u.full_name,
  jp.nationality,
  jp.location,
  jp.bio,
  jp.skills,
  jp.languages,
  jp.education,
  jp.experience
FROM users u
JOIN jobseeker_profiles jp ON u.id = jp.user_id
WHERE u.email = 'your@qq.com';

