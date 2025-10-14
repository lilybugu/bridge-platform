-- ============================================
-- 测试职位数据脚本
-- 在 Supabase SQL Editor 中执行此脚本
-- ============================================

-- 注意：请先确保已有企业用户和企业资料
-- 如果没有，请先创建一个企业用户

-- 1. 查找第一个企业资料ID（如果有多个，会使用第一个）
DO $$
DECLARE
  v_employer_id UUID;
BEGIN
  -- 获取第一个企业资料ID
  SELECT id INTO v_employer_id
  FROM employer_profiles
  LIMIT 1;

  IF v_employer_id IS NULL THEN
    RAISE EXCEPTION '❌ 错误：未找到企业资料。请先创建企业用户和资料。';
  END IF;

  RAISE NOTICE '✅ 找到企业资料ID: %', v_employer_id;

  -- 2. 插入测试职位数据
  INSERT INTO jobs (employer_id, title, title_cn, description, requirements, required_skills, location, employment_type, salary_range, status)
  VALUES
  -- 职位1：全栈开发工程师
  (
    v_employer_id,
    'Full Stack Developer',
    '全栈开发工程师',
    'We are looking for an experienced Full Stack Developer to join our team in São Paulo. You will be responsible for developing and maintaining web applications using modern technologies.

Key Responsibilities:
- Develop and maintain web applications using React and Node.js
- Design and implement RESTful APIs
- Collaborate with cross-functional teams
- Write clean, maintainable code
- Participate in code reviews',
    'Requirements:
- 3+ years of experience in web development
- Strong knowledge of JavaScript, React, and Node.js
- Experience with PostgreSQL or similar databases
- Familiarity with Git and Agile methodologies
- Good communication skills in English
- Bachelor''s degree in Computer Science or related field',
    '["JavaScript", "React", "Node.js", "PostgreSQL", "Git"]'::jsonb,
    'São Paulo, Brazil',
    'full-time',
    '8000-12000',
    'active'
  ),

  -- 职位2：前端开发工程师
  (
    v_employer_id,
    'Frontend Developer',
    '前端开发工程师',
    'Join our dynamic team as a Frontend Developer! We are seeking a talented individual who is passionate about creating beautiful and responsive user interfaces.

What you will do:
- Build responsive web applications using React and TypeScript
- Implement pixel-perfect designs from Figma
- Optimize application performance
- Work closely with designers and backend developers
- Stay up-to-date with the latest frontend technologies',
    'What we are looking for:
- 2+ years of frontend development experience
- Proficiency in React, TypeScript, and CSS
- Experience with state management (Redux, Zustand, etc.)
- Understanding of responsive design principles
- Portfolio of previous work
- Fluent in Portuguese, English is a plus',
    '["React", "TypeScript", "CSS", "HTML", "Tailwind CSS"]'::jsonb,
    'Rio de Janeiro, Brazil',
    'full-time',
    '6000-10000',
    'active'
  ),

  -- 职位3：后端开发工程师
  (
    v_employer_id,
    'Backend Developer',
    '后端开发工程师',
    'We are hiring a Backend Developer to design and implement scalable server-side applications. You will work with cutting-edge technologies and contribute to our microservices architecture.

Responsibilities:
- Design and develop RESTful APIs
- Implement microservices using Node.js or Python
- Optimize database queries and performance
- Ensure application security and data protection
- Write unit and integration tests',
    'Requirements:
- 3+ years of backend development experience
- Strong knowledge of Node.js or Python
- Experience with SQL and NoSQL databases
- Understanding of microservices architecture
- Familiarity with Docker and Kubernetes
- Experience with cloud platforms (AWS, GCP, or Azure)',
    '["Node.js", "Python", "PostgreSQL", "MongoDB", "Docker", "AWS"]'::jsonb,
    'Brasília, Brazil',
    'full-time',
    '9000-14000',
    'active'
  ),

  -- 职位4：UI/UX设计师
  (
    v_employer_id,
    'UI/UX Designer',
    'UI/UX设计师',
    'We are looking for a creative UI/UX Designer to join our product team. You will be responsible for designing intuitive and visually appealing user interfaces for our web and mobile applications.

Your role:
- Create wireframes, prototypes, and high-fidelity designs
- Conduct user research and usability testing
- Collaborate with developers to implement designs
- Maintain and evolve our design system
- Present design concepts to stakeholders',
    'Qualifications:
- 2+ years of UI/UX design experience
- Proficiency in Figma or Adobe XD
- Strong portfolio demonstrating design skills
- Understanding of user-centered design principles
- Knowledge of HTML/CSS is a plus
- Excellent communication and presentation skills',
    '["Figma", "Adobe XD", "UI Design", "UX Design", "Prototyping"]'::jsonb,
    'São Paulo, Brazil',
    'full-time',
    '7000-11000',
    'active'
  ),

  -- 职位5：数据分析师
  (
    v_employer_id,
    'Data Analyst',
    '数据分析师',
    'Join our data team as a Data Analyst! You will analyze large datasets to provide insights that drive business decisions.

What you will do:
- Analyze business data and create reports
- Build dashboards using BI tools
- Perform statistical analysis
- Collaborate with stakeholders to understand data needs
- Present findings to management',
    'Requirements:
- 2+ years of data analysis experience
- Proficiency in SQL and Excel
- Experience with BI tools (Tableau, Power BI, etc.)
- Knowledge of Python or R for data analysis
- Strong analytical and problem-solving skills
- Bachelor''s degree in Statistics, Mathematics, or related field',
    '["SQL", "Python", "Tableau", "Excel", "Statistics"]'::jsonb,
    'São Paulo, Brazil',
    'full-time',
    '7000-10000',
    'active'
  ),

  -- 职位6：项目经理
  (
    v_employer_id,
    'Project Manager',
    '项目经理',
    'We are seeking an experienced Project Manager to lead our software development projects. You will be responsible for planning, executing, and delivering projects on time and within budget.

Responsibilities:
- Manage software development projects from initiation to closure
- Coordinate with cross-functional teams
- Create and maintain project plans and schedules
- Monitor project progress and report to stakeholders
- Identify and mitigate project risks',
    'Requirements:
- 4+ years of project management experience
- PMP or Scrum Master certification preferred
- Experience with Agile methodologies
- Strong leadership and communication skills
- Proficiency in project management tools (Jira, Asana, etc.)
- Fluent in Portuguese and English',
    '["Project Management", "Agile", "Scrum", "Jira", "Leadership"]'::jsonb,
    'São Paulo, Brazil',
    'full-time',
    '10000-15000',
    'active'
  ),

  -- 职位7：DevOps工程师
  (
    v_employer_id,
    'DevOps Engineer',
    'DevOps工程师',
    'We are looking for a DevOps Engineer to help us build and maintain our cloud infrastructure. You will work on automating deployment processes and ensuring system reliability.

Key responsibilities:
- Design and implement CI/CD pipelines
- Manage cloud infrastructure (AWS/GCP/Azure)
- Monitor system performance and reliability
- Automate infrastructure provisioning
- Implement security best practices',
    'Requirements:
- 3+ years of DevOps experience
- Strong knowledge of Linux and shell scripting
- Experience with Docker and Kubernetes
- Proficiency in Terraform or similar IaC tools
- Experience with CI/CD tools (Jenkins, GitLab CI, etc.)
- Understanding of networking and security',
    '["Docker", "Kubernetes", "AWS", "Terraform", "CI/CD", "Linux"]'::jsonb,
    'Remote',
    'full-time',
    '11000-16000',
    'active'
  ),

  -- 职位8：移动开发工程师（实习）
  (
    v_employer_id,
    'Mobile Developer Intern',
    '移动开发实习生',
    'We are offering an internship opportunity for aspiring Mobile Developers. You will work on real projects and learn from experienced developers.

What you will learn:
- Mobile app development using React Native or Flutter
- Working with RESTful APIs
- Version control with Git
- Agile development practices
- Code review and testing',
    'Requirements:
- Currently pursuing a degree in Computer Science or related field
- Basic knowledge of JavaScript or Dart
- Passion for mobile development
- Willingness to learn and grow
- Good communication skills
- Available for 6-month internship',
    '["React Native", "Flutter", "JavaScript", "Git", "Mobile Development"]'::jsonb,
    'São Paulo, Brazil',
    'internship',
    '2000-3000',
    'active'
  );

  RAISE NOTICE '✅ 成功插入 8 个测试职位！';
  RAISE NOTICE '';
  RAISE NOTICE '📝 职位列表：';
  RAISE NOTICE '1. Full Stack Developer (全栈开发工程师) - São Paulo';
  RAISE NOTICE '2. Frontend Developer (前端开发工程师) - Rio de Janeiro';
  RAISE NOTICE '3. Backend Developer (后端开发工程师) - Brasília';
  RAISE NOTICE '4. UI/UX Designer (UI/UX设计师) - São Paulo';
  RAISE NOTICE '5. Data Analyst (数据分析师) - São Paulo';
  RAISE NOTICE '6. Project Manager (项目经理) - São Paulo';
  RAISE NOTICE '7. DevOps Engineer (DevOps工程师) - Remote';
  RAISE NOTICE '8. Mobile Developer Intern (移动开发实习生) - São Paulo';
  RAISE NOTICE '';
  RAISE NOTICE '🎯 下一步：访问 http://localhost:3000/jobs 查看职位列表';

END $$;

