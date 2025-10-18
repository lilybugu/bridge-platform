
# BRIDGE招聘平台 - PyCharm + Augment 开发指南

## 🎯 项目概述
开发连接中国企业与巴西求职者的招聘平台MVP。使用Next.js 14 + Supabase + TypeScript实现。

---

## 📊 开发环境信息

**已安装：**
- ✅ Node.js 22.11.0
- ✅ Yarn 1.22.22
- ✅ PyCharm 2024.3.6 Professional

**使用工具：**
- IDE: PyCharm Professional（已有Augment插件）
- 包管理器: **Yarn**（不使用npm）
- 终端: PyCharm内置终端

---

## 🛠️ 技术栈

### 前端
- **Next.js 14** (App Router) - React全栈框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 样式框架
- **shadcn/ui** - UI组件库（基于Radix UI）

### 后端
- **Supabase** - 云端PostgreSQL数据库 + 认证 + 文件存储（无需本地安装）
- **Next.js API Routes** - 后端接口

### 部署
- **Vercel** - 前端托管（免费HTTPS）
- **Supabase Cloud** - 数据库托管（免费500MB）

---

## 📁 项目架构

```
bridge-platform/
├── app/                          # Next.js App Router页面
│   ├── (auth)/                   # 认证相关页面组
│   │   ├── login/page.tsx        # 登录页
│   │   ├── register/page.tsx     # 注册页
│   │   └── layout.tsx            # 认证布局
│   ├── (marketing)/              # 营销页面组
│   │   ├── page.tsx              # 首页Landing Page
│   │   └── layout.tsx            # 营销布局
│   ├── jobseeker/                # 求职者端
│   │   ├── dashboard/page.tsx
│   │   ├── profile/page.tsx
│   │   └── applications/page.tsx
│   ├── employer/                 # 企业端
│   │   ├── dashboard/page.tsx
│   │   ├── profile/page.tsx
│   │   ├── jobs/
│   │   │   ├── page.tsx
│   │   │   ├── new/page.tsx
│   │   │   └── [id]/edit/page.tsx
│   │   └── applications/page.tsx
│   ├── jobs/                     # 公共职位浏览
│   │   ├── page.tsx
│   │   ├── [id]/page.tsx
│   │   └── [id]/apply/page.tsx
│   ├── api/                      # API路由
│   │   ├── auth/
│   │   ├── jobs/
│   │   └── applications/
│   ├── layout.tsx                # 根布局
│   └── globals.css               # 全局样式
├── components/                   # 可复用组件
│   ├── ui/                       # shadcn组件（自动生成）
│   ├── navigation.tsx
│   ├── job-card.tsx
│   └── ...
├── lib/                          # 工具函数
│   ├── supabase.ts               # Supabase客户端
│   ├── utils.ts                  # 通用工具
│   └── validations.ts            # Zod验证schemas
├── types/                        # TypeScript类型定义
│   └── database.ts               # 数据库类型
├── public/                       # 静态资源
├── .env.local                    # 环境变量（不提交Git）
├── tailwind.config.ts            # Tailwind配置
├── tsconfig.json                 # TypeScript配置
└── package.json                  # 依赖管理
```

---

## 🚀 开发步骤（分步实施 + 测试）

### 【步骤1】项目初始化

#### 1.1 创建Next.js项目
在PyCharm终端运行：
```bash
# 使用yarn创建项目
yarn create next-app bridge-platform --typescript --tailwind --app --eslint
cd bridge-platform
```

创建时的选项选择：
- TypeScript: **Yes**
- ESLint: **Yes**  
- Tailwind CSS: **Yes**
- `src/` directory: **No**
- App Router: **Yes**
- Import alias: **Yes** (`@/*`)

#### 1.2 打开项目
在PyCharm中：`File → Open → 选择bridge-platform文件夹`

#### 1.3 启动开发服务器
```bash
yarn dev
```

**✅ 测试点1：**
- 浏览器打开 http://localhost:3000
- 应该看到Next.js默认欢迎页面
- PyCharm终端显示 "Ready in Xms"

---

### 【步骤2】安装shadcn/ui组件库

#### 2.1 初始化shadcn/ui
```bash
npx shadcn-ui@latest init
```

配置选项：
- Style: **Default**
- Base color: **Slate**
- Global CSS: **app/globals.css**
- CSS variables: **Yes**
- React Server Components: **Yes**
- Tailwind config: **tailwind.config.ts**
- Import alias: **@/components** 和 **@/lib**

#### 2.2 安装基础UI组件
```bash
npx shadcn-ui@latest add button input card form select textarea label tabs dialog sheet badge
```

这个命令会：
- 在 `components/ui/` 下生成组件文件
- 你可以自由修改这些文件

**✅ 测试点2：**
创建测试页面 `app/test-ui/page.tsx`:
```typescript
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export default function TestUI() {
  return (
    <div className="flex min-h-screen items-center justify-center gap-4 p-4">
      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-4">UI组件测试</h2>
        <Button>默认按钮</Button>
        <Button variant="outline" className="ml-2">轮廓按钮</Button>
      </Card>
    </div>
  )
}
```
访问 http://localhost:3000/test-ui 应该看到漂亮的卡片和按钮。

---

### 【步骤3】配置Supabase（云端数据库）

#### 3.1 创建Supabase项目
1. 访问 https://supabase.com
2. 点击 "Start your project" → "Sign in with GitHub"
3. 点击 "New Project"
4. 填写信息：
   - **Organization**: 选择或创建
   - **Name**: `bridge-platform`
   - **Database Password**: 设置强密码（保存好！）
   - **Region**: 选择 `Southeast Asia (Singapore)` 或 `Northeast Asia (Tokyo)`
   - **Pricing Plan**: Free
5. 等待2-3分钟创建完成

#### 3.2 获取API密钥
在Supabase仪表盘：
- 左侧菜单 → Settings → API
- 复制以下信息：
  - `Project URL`
  - `anon public` key

#### 3.3 配置环境变量
在项目根目录创建 `.env.local` 文件：
```env
NEXT_PUBLIC_SUPABASE_URL=你的Project_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的anon_key
```

**⚠️ 重要：** 修改 `.gitignore`，确保包含这一行：
```
.env.local
```

#### 3.4 安装Supabase客户端
```bash
yarn add @supabase/supabase-js @supabase/ssr
```

#### 3.5 创建Supabase客户端文件
创建 `lib/supabase/client.ts`:
```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

创建 `lib/supabase/server.ts`:
```typescript
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function createClient() {
  const cookieStore = cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
      },
    }
  )
}
```

**✅ 测试点3：**
创建 `app/test-db/page.tsx`:
```typescript
'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function TestDB() {
  const [status, setStatus] = useState('测试中...')
  
  useEffect(() => {
    async function testConnection() {
      try {
        const supabase = createClient()
        const { data, error } = await supabase.from('users').select('count')
        
        if (error) {
          // 如果表不存在也算连接成功
          if (error.code === '42P01') {
            setStatus('✅ Supabase连接成功！（表尚未创建）')
          } else {
            setStatus('❌ 错误: ' + error.message)
          }
        } else {
          setStatus('✅ Supabase连接成功！')
        }
      } catch (err) {
        setStatus('❌ 连接失败: ' + err)
      }
    }
    testConnection()
  }, [])
  
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-2xl font-bold">{status}</div>
    </div>
  )
}
```
访问 http://localhost:3000/test-db 应该看到连接成功提示。

---

### 【步骤4】创建数据库表结构

#### 4.1 在Supabase执行SQL
在Supabase仪表盘：
- 左侧菜单 → SQL Editor
- 点击 "New Query"
- 复制粘贴以下SQL并执行（点击Run）：

```sql
-- 用户表
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  user_type VARCHAR(20) CHECK (user_type IN ('jobseeker', 'employer')) NOT NULL,
  full_name VARCHAR(255),
  phone VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 求职者资料表
CREATE TABLE jobseeker_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  nationality VARCHAR(100),
  location VARCHAR(255),
  skills JSONB DEFAULT '[]'::jsonb,
  education JSONB DEFAULT '[]'::jsonb,
  experience JSONB DEFAULT '[]'::jsonb,
  resume_url TEXT,
  profile_photo_url TEXT,
  languages JSONB DEFAULT '[]'::jsonb,
  bio TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 企业资料表
CREATE TABLE employer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  company_name VARCHAR(255) NOT NULL,
  company_name_cn VARCHAR(255),
  industry VARCHAR(100),
  company_size VARCHAR(50),
  website VARCHAR(255),
  description TEXT,
  logo_url TEXT,
  location VARCHAR(255),
  contact_person VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 职位表
CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_id UUID REFERENCES employer_profiles(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  title_cn VARCHAR(255),
  description TEXT NOT NULL,
  requirements TEXT,
  required_skills JSONB DEFAULT '[]'::jsonb,
  location VARCHAR(255),
  employment_type VARCHAR(50),
  salary_range VARCHAR(100),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'closed', 'draft')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 申请记录表
CREATE TABLE applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID REFERENCES jobs(id) ON DELETE CASCADE,
  jobseeker_id UUID REFERENCES jobseeker_profiles(id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'accepted', 'rejected')),
  cover_letter TEXT,
  applied_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(job_id, jobseeker_id)
);

-- 创建索引以提高查询性能
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_employer ON jobs(employer_id);
CREATE INDEX idx_applications_job ON applications(job_id);
CREATE INDEX idx_applications_jobseeker ON applications(jobseeker_id);
```

#### 4.2 配置存储桶（Storage Buckets）
在Supabase仪表盘：
- 左侧菜单 → Storage
- 点击 "Create a new bucket"
- 创建3个桶：
  1. **avatars** - Public
  2. **resumes** - Public  
  3. **logos** - Public

**✅ 测试点4：**
在SQL Editor运行：
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';
```
应该看到刚创建的5个表。

---

### 【步骤5】安装其他必要依赖

```bash
# 表单处理
yarn add react-hook-form @hookform/resolvers zod

# 图标库
yarn add lucide-react

# 日期处理
yarn add date-fns

# 工具函数
yarn add clsx tailwind-merge

# 国际化（多语言）
yarn add next-intl
```

**✅ 测试点5：**
运行 `yarn dev`，确保没有依赖错误。

---

### 【步骤6】创建通用工具函数

#### 6.1 样式合并工具
创建 `lib/utils.ts`:
```typescript
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

#### 6.2 表单验证Schemas
创建 `lib/validations.ts`:
```typescript
import { z } from 'zod'

// 登录表单验证
export const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(6, '密码至少6个字符'),
})

// 注册表单验证
export const registerSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(6, '密码至少6个字符'),
  confirmPassword: z.string(),
  fullName: z.string().min(2, '姓名至少2个字符'),
  userType: z.enum(['jobseeker', 'employer'], {
    required_error: '请选择用户类型',
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: '两次密码不一致',
  path: ['confirmPassword'],
})

// 职位发布验证
export const jobSchema = z.object({
  title: z.string().min(5, '职位标题至少5个字符'),
  description: z.string().min(50, '职位描述至少50个字符'),
  location: z.string().min(2, '请输入工作地点'),
  employmentType: z.enum(['Full-time', 'Part-time', 'Contract', 'Internship']),
  salaryRange: z.string().optional(),
  requiredSkills: z.array(z.string()).min(1, '至少选择1个技能要求'),
})
```

#### 6.3 TypeScript类型定义
创建 `types/database.ts`:
```typescript
export interface User {
  id: string
  email: string
  user_type: 'jobseeker' | 'employer'
  full_name: string | null
  phone: string | null
  created_at: string
  updated_at: string
}

export interface JobseekerProfile {
  id: string
  user_id: string
  nationality: string | null
  location: string | null
  skills: string[]
  education: Education[]
  experience: Experience[]
  resume_url: string | null
  profile_photo_url: string | null
  languages: Language[]
  bio: string | null
  created_at: string
  updated_at: string
}

export interface Education {
  degree: string
  school: string
  field: string
  startYear: string
  endYear: string
}

export interface Experience {
  title: string
  company: string
  location: string
  startDate: string
  endDate: string
  description: string
}

export interface Language {
  language: string
  level: 'Basic' | 'Intermediate' | 'Advanced' | 'Native'
}

export interface EmployerProfile {
  id: string
  user_id: string
  company_name: string
  company_name_cn: string | null
  industry: string | null
  company_size: string | null
  website: string | null
  description: string | null
  logo_url: string | null
  location: string | null
  contact_person: string | null
  created_at: string
  updated_at: string
}

export interface Job {
  id: string
  employer_id: string
  title: string
  title_cn: string | null
  description: string
  requirements: string | null
  required_skills: string[]
  location: string | null
  employment_type: string | null
  salary_range: string | null
  status: 'active' | 'closed' | 'draft'
  created_at: string
  updated_at: string
}

export interface Application {
  id: string
  job_id: string
  jobseeker_id: string
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected'
  cover_letter: string | null
  applied_at: string
  updated_at: string
}
```

**✅ 测试点6：**
重启开发服务器，确保TypeScript没有报错。

---

### 【步骤7】创建用户认证系统

#### 7.1 配置Supabase Auth
在Supabase仪表盘：
- Authentication → Providers
- 确保 Email 已启用
- Site URL: `http://localhost:3000`
- Redirect URLs: 添加 `http://localhost:3000/auth/callback`

#### 7.2 创建认证回调处理
创建 `app/auth/callback/route.ts`:
```typescript
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')

  if (code) {
    const supabase = createClient()
    await supabase.auth.exchangeCodeForSession(code)
  }

  return NextResponse.redirect(requestUrl.origin)
}
```

#### 7.3 创建注册页面
创建 `app/(auth)/register/page.tsx`:
```typescript
'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { registerSchema } from '@/lib/validations'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { z } from 'zod'

type RegisterForm = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  })

  const userType = watch('userType')

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true)
    setError(null)

    try {
      // 1. 创建Supabase认证用户
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      })

      if (authError) throw authError

      // 2. 创建用户记录
      if (authData.user) {
        const { error: userError } = await supabase
          .from('users')
          .insert({
            id: authData.user.id,
            email: data.email,
            full_name: data.fullName,
            user_type: data.userType,
          })

        if (userError) throw userError

        // 3. 创建对应的profile
        if (data.userType === 'jobseeker') {
          await supabase.from('jobseeker_profiles').insert({
            user_id: authData.user.id,
          })
        } else {
          await supabase.from('employer_profiles').insert({
            user_id: authData.user.id,
            company_name: data.fullName, // 临时使用
          })
        }

        // 4. 跳转到对应的dashboard
        router.push(data.userType === 'jobseeker' ? '/jobseeker/dashboard' : '/employer/dashboard')
      }
    } catch (err: any) {
      setError(err.message || '注册失败，请重试')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">创建BRIDGE账户</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* 用户类型选择 */}
            <div className="space-y-2">
              <Label>我是</Label>
              <Select onValueChange={(value) => setValue('userType', value as 'jobseeker' | 'employer')}>
                <SelectTrigger>
                  <SelectValue placeholder="选择用户类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="jobseeker">求职者 (Jobseeker)</SelectItem>
                  <SelectItem value="employer">企业 (Employer)</SelectItem>
                </SelectContent>
              </Select>
              {errors.userType && (
                <p className="text-sm text-red-500">{errors.userType.message}</p>
              )}
            </div>

            {/* 姓名 */}
            <div className="space-y-2">
              <Label htmlFor="fullName">姓名 / Nome Completo</Label>
              <Input
                id="fullName"
                {...register('fullName')}
                placeholder={userType === 'employer' ? '公司名称' : '您的姓名'}
              />
              {errors.fullName && (
                <p className="text-sm text-red-500">{errors.fullName.message}</p>
              )}
            </div>

            {/* 邮箱 */}
            <div className="space-y-2">
              <Label htmlFor="email">邮箱 / E-mail</Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                placeholder="your@email.com"
              />
              {errors.email && (
                <p className="text-sm text-red-500">{errors.email.message}</p>
              )}
            </div>

            {/* 密码 */}
            <div className="space-y-2">
              <Label htmlFor="password">密码 / Senha</Label>
              <Input
                id="password"
                type="password"
                {...register('password')}
                placeholder="至少6个字符"
              />
              {errors.password && (
                <p className="text-sm text-red-500">{errors.password.message}</p>
              )}
            </div>

            {/* 确认密码 */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">确认密码 / Confirmar Senha</Label>
              <Input
                id="confirmPassword"
                type="password"
                {...register('confirmPassword')}
                placeholder="再次输入密码"
              />
              {errors.confirmPassword && (
                <p className="text-sm text-red-500">{errors.confirmPassword.message}</p>
              )}
            </div>

            {/* 错误提示 */}
            {error && (
              <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
                {error}
              </div>
            )}

            {/* 提交按钮 */}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? '注册中...' : '注册 / Registrar'}
            </Button>

            {/* 登录链接 */}
            <p className="text-center text-sm text-gray-600">
              已有账户？{' '}
              <Link href="/login" className="text-blue-600 hover:underline">
                立即登录
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
```

#### 7.4 创建登录页面
创建 `app/(auth)/login/page.tsx`:
```typescript
'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema } from '@/lib/validations'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { z } from 'zod'

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true)
    setError(null)

    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      if (authError) throw authError

      // 获取用户类型
      const { data: userData } = await supabase
        .from('users')
        .select('user_type')
        .eq('id', authData.user.id)
        .single()

      // 根据用户类型跳转
      if (userData?.user_type === 'jobseeker') {
        router.push('/jobseeker/dashboard')
      } else {
        router.push('/employer/dashboard')
      }
    } catch (err: any) {
      setError('邮箱或密码错误')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">登录BRIDGE</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">邮箱 / E-mail</Label>
              <Input
                id="email"
                type="email"
                {...register('email')}
                placeholder="your@email.com"
              />
              {errors.email && (
                <p className="text-sm text-red-500">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">密码 / Senha</Label>
              <Input
                id="password"
                type="password"
                {...register('password')}
                placeholder="输入密码"
              />
              {errors.password && (
                <p className="text-sm text-red-500">{errors.password.message}</p>
              )}
            </div>

            {error && (
              <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? '登录中...' : '登录 / Entrar'}
            </Button>

            <p className="text-center text-sm text-gray-600">
              没有账户？{' '}
              <Link href="/register" className="text-blue-600 hover:underline">
                立即注册
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
```

#### 7.5 创建认证布局
创建 `app/(auth)/layout.tsx`:
```typescript
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
```

**✅ 测试点7：**
1. 访问 http://localhost:3000/register
2. 填写表单注册一个求职者账户
3. 检查Supabase中 `users` 和 `jobseeker_profiles` 表是否有新记录
4. 尝试登录刚注册的账户

---

### 【步骤8】创建Dashboard页面

#### 8.1 求职者Dashboard
创建 `app/jobseeker/dashboard/page.tsx`:
```typescript
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default async function JobseekerDashboard() {
  const supabase = createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: userData } = await supabase
    .from('users')
    .select('full_name, user_type')
    .eq('id', user.id)
    .single()

  if (userData?.user_type !== 'jobseeker') redirect('/employer/dashboard')

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">欢迎, {userData?.full_name}!</h1>
          <form action="/auth/signout" method="post">
            <Button variant="outline">退出登录</Button>
          </form>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>我的简历</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">完善您的简历以获得更多机会</p>
              <Link href="/jobseeker/profile">
                <Button className="w-full">编辑简历</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>浏览职位</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">发现适合您的工作机会</p>
              <Link href="/jobs">
                <Button className="w-full">查看职位</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>我的申请</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">查看您的求职申请状态</p>
              <Link href="/jobseeker/applications">
                <Button className="w-full">查看申请</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
```

#### 8.2 企业Dashboard
创建 `app/employer/dashboard/page.tsx`:
```typescript
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default async function EmployerDashboard() {
  const supabase = createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: userData } = await supabase
    .from('users')
    .select('full_name, user_type')
    .eq('id', user.id)
    .single()

  if (userData?.user_type !== 'employer') redirect('/jobseeker/dashboard')

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">企业管理中心</h1>
          <Button variant="outline">退出登录</Button>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>发布职位</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">发布新的招聘职位</p>
              <Link href="/employer/jobs/new">
                <Button className="w-full">创建职位</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>管理职位</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">查看和编辑已发布职位</p>
              <Link href="/employer/jobs">
                <Button className="w-full">管理职位</Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>候选人管理</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">查看求职申请</p>
              <Link href="/employer/applications">
                <Button className="w-full">查看申请</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
```

#### 8.3 创建退出登录API
创建 `app/auth/signout/route.ts`:
```typescript
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function POST() {
  const supabase = createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
```

**✅ 测试点8：**
1. 登录后应该自动跳转到对应的dashboard
2. Dashboard显示正确的用户信息
3. 退出登录功能正常

---

## 🎯 后续步骤预告

完成上述8个步骤后，你已经有了：
- ✅ 完整的项目框架
- ✅ 用户注册/登录系统
- ✅ 数据库表结构
- ✅ 基础UI组件
- ✅ Dashboard页面

**下一阶段功能：**
- 步骤9：求职者简历编辑页面
- 步骤10：职位浏览和搜索
- 步骤11：申请职位功能
- 步骤12：企业发布职位
- 步骤13：候选人管理
- 步骤14：部署到Vercel
- 步骤15：添加多语言支持

---

## 💡 如何与Augment协作

### 请求代码时的最佳实践

**格式模板：**
```
我需要实现[功能名称]

技术要求：
- 文件路径：[具体路径]
- 使用组件：[shadcn组件列表]
- 数据操作：[Supabase查询]
- 表单验证：[Zod schema]
- TypeScript类型：[引用types/database.ts]

功能需求：
1. [需求1]
2. [需求2]
3. [需求3]

请给出完整代码，包括所有import和类型定义。
```

**示例1：请求生成职位列表页面**
```
我需要实现职位浏览页面

技术要求：
- 文件路径：app/jobs/page.tsx
- 使用shadcn组件：Card, Button, Input, Badge
- 数据操作：从Supabase的jobs表查询所有active状态的职位
- 包含关联查询：employer_profiles表获取公司信息
- TypeScript类型：使用types/database.ts中的Job类型

功能需求：
1. 显示职位列表（卡片布局）
2. 每个职位卡片显示：职位名称、公司名、地点、薪资、技能标签
3. 点击卡片跳转到职位详情页 /jobs/[id]
4. 添加搜索框（按职位名称搜索）
5. 分页显示（每页12条）
6. 使用Server Component获取数据

请给出完整代码。
```

**示例2：调试错误时**
```
我的代码报错了：
[粘贴完整错误信息]

相关代码：
[粘贴出错的代码]

请帮我：
1. 解释错误原因
2. 提供修复方案
3. 给出修正后的完整代码
```

---

## 🐛 常见问题与解决方案

### 问题1：Supabase连接错误
**错误信息：** `Invalid API key`
**解决方案：**
1. 检查 `.env.local` 文件是否在项目根目录
2. 确认环境变量名称正确（NEXT_PUBLIC_前缀）
3. 重启开发服务器：Ctrl+C → yarn dev

### 问题2：shadcn组件找不到
**错误信息：** `Cannot find module '@/components/ui/button'`
**解决方案：**
```bash
# 重新安装该组件
npx shadcn-ui@latest add button
```

### 问题3：TypeScript类型错误
**错误信息：** `Property 'xxx' does not exist`
**解决方案：**
1. 确保 `types/database.ts` 已创建
2. 重启TypeScript服务器：PyCharm中按 Ctrl+Shift+P → Restart TS Server

### 问题4：Yarn命令失败
**解决方案：**
```bash
# 清除缓存
yarn cache clean

# 删除node_modules重新安装
rm -rf node_modules
yarn install
```

### 问题5：页面404错误
**原因：** Next.js App Router的路由规则
**检查清单：**
- [ ] 文件名是否为 `page.tsx`
- [ ] 文件是否在 `app/` 目录下
- [ ] 路径是否正确（如 `app/jobs/page.tsx` → `/jobs`）

---

## 📚 学习资源

- **Next.js文档：** https://nextjs.org/docs
- **Supabase文档：** https://supabase.com/docs
- **shadcn/ui：** https://ui.shadcn.com
- **React Hook Form：** https://react-hook-form.com
- **Tailwind CSS：** https://tailwindcss.com

---
注意：把所有界面做得更专业和引人注目！目前的青绿色方案就很好，其他界面请与它保持一致。
测试时请给我提供测试数据
## ✅ 开发检查清单

### 阶段一：基础功能（已完成）
- [x] 步骤1：项目初始化 ✅ 已完成
- [x] 步骤2：shadcn/ui安装 ✅ 已完成（使用Yarn手动配置，兼容Tailwind v4）
- [x] 步骤3：Supabase配置 ✅ 已完成（项目创建、环境变量配置、客户端设置）
- [x] 步骤4：数据库表创建 ✅ 已完成（5个核心表+索引）
- [x] 步骤5：依赖安装 ✅ 已完成
- [x] 步骤6：工具函数 ✅ 已完成
- [x] 步骤7：认证系统 ✅ 已完成（登录、注册、退出功能）
- [x] 步骤8：Dashboard页面 ✅ 已完成（青绿色配色方案）
- [x] 步骤9：简历编辑 ✅ 已完成（完整的简历编辑功能）

### 阶段二：招聘核心功能
- [x] 步骤10：职位浏览和搜索 ✅ 已完成
  - [x] 职位列表页面（/jobs）
  - [x] 职位详情页面（/jobs/[id]）
  - [x] 搜索和筛选功能
  - [x] 分页功能
- [x] 步骤11：职位申请 ✅ 已完成
  - [x] 申请职位页面（/jobs/[id]/apply）
  - [x] 我的申请列表（/jobseeker/applications）
  - [x] 申请状态跟踪
- [x] 步骤12：企业发布职位 ✅ 已完成
  - [x] 企业资料编辑（/employer/profile）
  - [x] 发布职位页面（/employer/jobs/new）
  - [x] 编辑职位页面（/employer/jobs/[id]/edit）
  - [x] 职位管理列表（/employer/jobs）
- [x] 步骤13：候选人管理 ✅ 已完成
  - [x] 所有申请列表（/employer/applications）
  - [x] 单个职位申请列表（/employer/jobs/[id]/applications）
  - [x] 候选人卡片组件（显示详细信息）
  - [x] 申请状态更新（待处理/已查看/已录用/未通过）

### 阶段三：培训系统（新增）
- [x] 步骤14：培训系统基础架构 ✅
  - [x] 创建培训相关数据库表（7个新表）
  - [x] 扩展用户角色系统（支持 trainer）
  - [x] 创建 TypeScript 类型定义
  - [x] 创建表单验证 schemas
- [x] 步骤15：培训机构功能 ✅
  - [x] 培训机构注册流程
  - [x] 培训机构资料编辑（/trainer/profile）
  - [x] 培训机构 Dashboard（/trainer/dashboard）
- [x] 步骤16：课程管理 ✅
  - [x] 发布课程页面（/trainer/courses/new）
  - [x] 编辑课程页面（/trainer/courses/[id]/edit）
  - [x] 课程列表管理（/trainer/courses）
  - [x] 学员管理（/trainer/courses/[id]/students）
- [x] 步骤17：课程浏览 ✅
  - [x] 课程列表页面（/courses）
  - [x] 课程详情页面（/courses/[id]）
  - [x] 课程搜索和筛选
  - [x] 课程报名功能
- [x] 步骤18：学习功能 ✅
  - [x] 我的课程列表（/jobseeker/courses）
  - [x] 线上课程学习页面（/jobseeker/courses/[id]/learn）
  - [x] 学习进度跟踪
  - [x] 课程资料下载
  - [x] 视频播放支持（YouTube/Vimeo/Bilibili）
- [ ] 步骤19：测试与认证（⏸️ 暂时跳过，后续补充）
  - [ ] 测试题目管理（/trainer/courses/[id]/assessments）
  - [ ] 在线测试页面（/jobseeker/courses/[id]/test）
  - [ ] 自动评分系统
  - [ ] 证书生成和下载
  - [ ] 证书验证页面（/verify-certificate/[number]）
- [x] 步骤20：智能推荐 ✅
  - [x] 技能匹配算法实现
  - [x] 基于认证的职位推荐
  - [x] 推荐列表页面（/jobseeker/recommendations）
  - [x] 推荐卡片组件
  - [x] 刷新推荐功能
- [x] 步骤21：数据分析 ✅
  - [x] 培训机构数据统计（/trainer/analytics）
  - [x] 求职者学习报告（/jobseeker/analytics）
  - [x] 企业招聘效果分析（/employer/analytics）

### 阶段四：部署与优化
- [x] 步骤22：Vercel部署 ✅ **已完成**
  - [x] 环境变量配置
  - [x] 生产环境测试
  - [x] 域名配置
  - [x] Supabase URL配置修复
  - [x] 部署成功验证
- [x] 步骤23：多语言支持 ✅ **已完成（核心页面）**
  - [x] 中文界面
  - [x] 葡萄牙语界面
  - [x] 语言切换功能
  - [x] 首页多语言适配
  - [x] 登录页多语言适配
  - [x] Dashboard多语言适配
  - [x] 翻译文件完善（200+条目）
  - [ ] 其他页面适配（可选，后续完善）
- [x] 步骤24：性能优化 ✅ **已完成**
  - [x] 图片优化配置（WebP/AVIF）
  - [x] 代码分割（Next.js自动）
  - [x] 缓存策略（静态资源、字体、图片）
  - [x] 性能监控（Vercel Analytics）
  - [x] 字体优化（next/font）
  - [x] 压缩配置（gzip）
  - [x] 包导入优化（Tree Shaking）
- [x] 步骤25：用户体验优化 ✅ **已完成**
  - [x] Toast通知系统（Sonner）
  - [x] 通用UI组件（Skeleton、LoadingSpinner、EmptyState）
  - [x] 错误处理（全局错误边界、404页面）
  - [x] 移动端导航（侧边栏抽屉）
  - [x] 响应式设计完善
  - [x] 加载状态优化
  - [x] 可访问性改进（ARIA、键盘导航）

---

## 📝 开发日志

### 2025-01-15 - 步骤9完成（简历编辑页面）
**完成内容：**
- ✅ 创建完整的简历编辑页面（app/profile/page.tsx）
- ✅ 实现基本信息编辑（姓名、电话、国籍、所在地、个人简介）
- ✅ 实现技能标签管理（添加、删除）
- ✅ 实现语言能力管理（动态添加、编辑、删除）
- ✅ 实现教育背景管理（多条记录）
- ✅ 实现工作经验管理（多条记录）
- ✅ 创建简历数据验证schema（lib/validations/profile.ts）
- ✅ 创建简历Server Actions（lib/actions/profile.ts）
- ✅ 添加UI组件：Textarea, Badge
- ✅ 更新Dashboard页面，添加"编辑简历"链接
- ✅ 创建测试数据脚本和测试指南

**技术要点：**
- 使用react-hook-form进行表单管理，提升性能
- 使用zod进行表单验证，确保数据完整性
- 客户端组件实现动态交互（添加/删除项目）
- Server Actions处理数据保存，安全可靠
- JSONB字段存储复杂数据结构（教育、经验、语言）
- 表单状态管理：skills, languages, education, experience数组

**设计亮点：**
- 保持青绿色配色方案（teal-cyan主题）
- 每个卡片使用不同的渐变色，增加视觉层次
- 基本信息：teal-cyan渐变
- 技能：cyan-sky渐变
- 语言能力：emerald-teal渐变
- 教育背景：teal-cyan渐变
- 工作经验：cyan-sky渐变
- 响应式设计，适配移动端和桌面端
- 流畅的交互体验（添加/删除动画）

**测试数据：**
- 提供SQL脚本快速导入测试数据
- 提供详细的手动测试指南
- 包含完整的巴西求职者简历示例

**下一步：**
开发职位浏览页面，展示企业发布的职位列表

### 2025-01-15 - 培训系统规划完成
**完成内容：**
- ✅ 完成培训系统可行性分析
- ✅ 设计完整的数据库架构（7个新表）
- ✅ 规划用户角色扩展方案
- ✅ 设计核心功能模块
- ✅ 制定开发优先级和时间表
- ✅ 更新开发检查清单

**系统设计亮点：**
- **完整闭环**：学习 → 认证 → 推荐 → 就业
- **多方共赢**：求职者、企业、培训机构、平台
- **技术可行**：与现有架构无缝集成
- **灵活扩展**：支持线上/线下/混合培训
- **智能推荐**：基于技能匹配和认证的职位推荐

**核心功能模块：**
1. 培训课程管理（发布、编辑、搜索）
2. 学习管理（注册、进度跟踪、资料下载）
3. 测试与认证（在线测试、自动评分、证书生成）
4. 智能推荐（技能匹配、职位推荐）
5. 数据分析（学习统计、就业转化）

**数据库设计：**
- `trainer_profiles` - 培训机构资料
- `training_courses` - 培训课程
- `course_enrollments` - 课程注册
- `course_assessments` - 课程测试
- `assessment_attempts` - 测试结果
- `skill_certifications` - 技能认证
- `job_recommendations` - 职位推荐

**开发计划：**
- 第一阶段：基础架构（2-3周）
- 第二阶段：课程管理（2-3周）
- 第三阶段：学习功能（2-3周）
- 第四阶段：测试认证（2-3周）
- 第五阶段：智能推荐（1-2周）
- 第六阶段：优化完善（1-2周）
- **总计：10-14周（约2.5-3.5个月）**

**技术挑战与解决方案：**
1. 视频进度跟踪 → 使用第三方平台API + JSONB存储
2. 技能匹配算法 → 加权评分系统
3. 证书生成验证 → UUID + PDF生成 + 公开验证页面
4. 线下培训管理 → 数据库事务 + 乐观锁

**下一步：**
选择继续开发招聘核心功能（步骤10-13）或启动培训系统开发（步骤14-21）

### 2025-01-15 - 职位浏览和搜索功能完成
**完成内容：**
- ✅ 创建职位列表页面（/jobs）
- ✅ 创建职位详情页面（/jobs/[id]）
- ✅ 实现搜索和筛选功能
- ✅ 实现分页功能
- ✅ 创建测试数据脚本
- ✅ 创建测试指南文档

**新增文件：**
1. `types/database.ts` - 数据库类型定义
2. `lib/actions/jobs.ts` - 职位相关 Server Actions
3. `app/jobs/page.tsx` - 职位列表页面
4. `app/jobs/[id]/page.tsx` - 职位详情页面
5. `components/job-list.tsx` - 职位列表组件
6. `components/job-filters.tsx` - 筛选组件
7. `scripts/seed-test-jobs.sql` - 测试数据脚本
8. `docs/职位浏览功能测试指南.md` - 测试指南

**功能特点：**
- **智能搜索**：支持职位标题和描述的关键词搜索
- **多维筛选**：地点、雇佣类型、技能标签
- **组合筛选**：支持多条件同时筛选
- **分页浏览**：每页 12 个职位，支持页码跳转
- **职位详情**：完整的职位信息和公司介绍
- **响应式设计**：适配桌面、平板、移动端
- **青绿色主题**：保持统一的视觉风格

**Server Actions 功能：**
- `getJobs()` - 获取职位列表（带筛选和分页）
- `getJobById()` - 获取单个职位详情
- `getRecommendedJobs()` - 获取推荐职位（基于技能匹配）
- `getAllSkills()` - 获取所有技能标签
- `getAllLocations()` - 获取所有地点

**UI 组件特点：**
- 职位卡片：白色背景，悬停阴影效果
- 技能标签：青绿色系，可点击筛选
- 分页控件：当前页高亮，支持省略号
- 筛选栏：sticky 定位，固定在左侧
- 空状态：友好的提示信息

**测试数据：**
- 8 个测试职位，涵盖不同职位类型
- 包含全职、兼职、实习等雇佣类型
- 覆盖多个城市和远程工作
- 包含丰富的技能标签

**下一步：**
开发步骤11：职位申请功能

### 2025-01-15 - 添加 Dashboard 页面跳转链接
**完成内容：**
- ✅ 为求职者 Dashboard 添加链接
  - "查看职位" → `/jobs`
  - "查看申请" → `/jobseeker/applications`
- ✅ 为企业 Dashboard 添加链接
  - "编辑资料" → `/employer/profile`
  - "发布职位" → `/employer/jobs/new`
  - "查看候选人" → `/employer/applications`

**修改文件：**
- `app/dashboard/page.tsx` - 为所有按钮添加 Link 组件

**用户体验改进：**
- 用户可以从 Dashboard 直接跳转到各个功能页面
- 保持了统一的青绿色主题
- 所有链接都使用 Next.js Link 组件，实现客户端路由

**下一步：**
开发步骤12：企业发布职位功能

### 2025-01-15 - 职位申请功能完成
**完成内容：**
- ✅ 创建申请职位页面（/jobs/[id]/apply）
- ✅ 创建我的申请列表页面（/jobseeker/applications）
- ✅ 实现申请提交功能
- ✅ 实现申请撤回功能
- ✅ 申请状态跟踪和显示

**新增文件：**
1. `lib/actions/applications.ts` - 申请相关 Server Actions
2. `app/jobs/[id]/apply/page.tsx` - 申请页面
3. `app/jobseeker/applications/page.tsx` - 我的申请列表页面
4. `components/apply-form.tsx` - 申请表单组件
5. `components/application-card.tsx` - 申请卡片组件

**修改文件：**
- `types/database.ts` - 修复 Application 类型定义，添加 ApplicationWithJob 类型

**功能特点：**
- **申请页面**：
  - 显示职位信息预览
  - 显示求职者信息预览
  - 求职信输入（选填，最多1000字）
  - 字数统计和提示
  - 表单验证和错误提示

- **申请列表页面**：
  - 统计卡片（全部/待处理/已查看/已录用）
  - 申请卡片展示
  - 状态标签（待处理/已查看/已录用/未通过）
  - 查看求职信（可展开/收起）
  - 撤回申请功能（仅待处理状态）
  - 空状态提示
  - 成功提示（申请提交后）

- **Server Actions**：
  - `applyForJob()` - 提交申请
  - `getMyApplications()` - 获取我的申请列表
  - `withdrawApplication()` - 撤回申请

**申请状态说明：**
- `pending` - 待处理（黄色）
- `reviewed` - 已查看（蓝色）
- `accepted` - 已录用（绿色）
- `rejected` - 未通过（灰色）

**用户体验优化：**
- 防止重复申请（已申请则跳转回职位详情）
- 未登录用户自动跳转到登录页
- 未完善简历的用户跳转到简历编辑页
- 申请成功后显示成功提示
- 撤回申请需要确认
- 只能撤回待处理的申请

**UI 设计：**
- 保持青绿色主题
- 状态标签使用不同颜色区分
- 申请卡片悬停效果
- 响应式设计

**下一步：**
开发步骤12：企业发布职位功能

### 2025-01-15 - 修复申请页面显示问题
**完成内容：**
- ✅ 修复申请页面姓名和邮箱显示为空的问题
- ✅ 修复 Next.js 15 cookies 警告

**问题原因：**
- `jobseeker_profiles` 表中没有 `full_name` 和 `email` 字段
- 这些字段存储在 `users` 表中
- Next.js 15 要求 `cookies()` 必须被 await

**修改文件：**
1. `lib/supabase/server.ts` - 将 `createClient()` 改为 async 函数，使用 `await cookies()`
2. `app/jobs/[id]/apply/page.tsx` - 从 `users` 表获取用户信息并合并到 profile 数据

**技术要点：**
- 分别从 `users` 表和 `jobseeker_profiles` 表获取数据
- 合并两个表的数据到 `fullProfile` 对象
- 符合 Next.js 15 的 async cookies 要求

**新增文档：**
- `docs/修复-申请页面显示问题.md` - 详细的问题分析和修复说明

**下一步：**
开发步骤12：企业发布职位功能

### 2025-01-14 - 步骤5-8完成（Dashboard青绿色配色）
**完成内容：**
- ✅ 安装所有必要依赖（react-hook-form, zod, lucide-react等）
- ✅ 创建工具函数和类型定义（lib/utils.ts, lib/validations.ts, types/database.ts）
- ✅ 实现完整认证系统（登录、注册、退出登录）
- ✅ 创建统一Dashboard页面（app/dashboard/page.tsx）
- ✅ 应用青绿色配色方案（teal-cyan主题）
- ✅ 实现用户类型自动识别和路由跳转
- ✅ 创建退出登录组件（LogoutButton）

**技术要点：**
- 使用Server Component获取用户信息，提高性能
- 统一的Dashboard页面根据user_type动态显示不同内容
- 青绿色配色方案：from-teal-500 to-cyan-600 渐变
- 所有卡片和按钮都添加了阴影效果，提升视觉层次
- 使用Tailwind CSS实现响应式设计

**设计亮点：**
- 清新的青绿色主题，专业且现代
- 渐变背景和阴影效果增强视觉吸引力
- 统一的配色方案贯穿整个界面
- 响应式布局适配不同屏幕尺寸

**下一步：**
开发简历编辑页面，保持青绿色配色风格

### 2025-01-13 - 步骤3&4完成
**完成内容：**
- ✅ 创建Supabase云端项目（Region: Americas）
- ✅ 配置环境变量文件 .env.local
- ✅ 安装Supabase客户端：@supabase/supabase-js, @supabase/ssr
- ✅ 创建Supabase客户端文件：lib/supabase/client.ts, lib/supabase/server.ts
- ✅ 创建数据库表：users, jobseeker_profiles, employer_profiles, jobs, applications
- ✅ 创建数据库索引以优化查询性能
- ✅ 测试页面验证通过：http://localhost:3000/test-db

**技术要点：**
- 使用@supabase/ssr实现服务端和客户端的Supabase连接
- 数据库表设计包含完整的外键约束和CHECK约束
- 使用UUID作为主键，确保数据安全性
- JSONB字段存储技能、教育、经验等复杂数据

**下一步：**
安装其他必要依赖（react-hook-form, zod等）并创建认证系统

### 2025-01-XX - 步骤2完成
**完成内容：**
- ✅ 手动配置shadcn/ui（因npm不可用，使用Yarn替代方案）
- ✅ 安装核心依赖：class-variance-authority, clsx, tailwind-merge, lucide-react, @radix-ui/react-slot
- ✅ 创建配置文件：components.json, tailwind.config.ts
- ✅ 更新globals.css以兼容Tailwind CSS v4
- ✅ 创建基础UI组件：Button, Card, Input
- ✅ 创建工具函数：lib/utils.ts
- ✅ 测试页面验证通过：http://localhost:3000/test-ui

**技术要点：**
- 使用Tailwind v4的@theme语法替代@layer base
- 组件样式使用具体颜色类（如slate-900）而非CSS变量引用
- 所有组件正常显示，样式符合预期

**下一步：**
配置Supabase云端数据库

---

## 📝 开发日志

### 2025-01-XX - 步骤12：企业发布职位功能完成

**新增文件：**
1. `lib/actions/profile.ts` - 添加企业资料 Server Actions
   - `updateEmployerProfile()` - 更新企业资料
   - `getEmployerProfile()` - 获取企业资料
2. `lib/actions/jobs.ts` - 添加职位管理 Server Actions
   - `getEmployerJobs()` - 获取企业发布的所有职位
   - `createJob()` - 创建新职位
   - `updateJob()` - 更新职位
   - `deleteJob()` - 删除职位
3. `app/employer/profile/page.tsx` - 企业资料编辑页面
4. `components/employer-profile-form.tsx` - 企业资料表单组件
5. `app/employer/jobs/page.tsx` - 职位管理列表页面
6. `components/job-management-card.tsx` - 职位管理卡片组件
7. `app/employer/jobs/new/page.tsx` - 发布新职位页面
8. `app/employer/jobs/[id]/edit/page.tsx` - 编辑职位页面
9. `components/job-form.tsx` - 职位表单组件（创建/编辑通用）

**功能特性：**
- ✅ 企业资料编辑（公司名称、行业、规模、地址、简介等）
- ✅ 职位发布（标题、描述、要求、技能、地点、薪资等）
- ✅ 职位编辑（更新已发布的职位）
- ✅ 职位管理列表（查看、编辑、删除）
- ✅ 职位状态管理（草稿/招聘中/已关闭）
- ✅ 技能标签动态添加/删除
- ✅ 统计卡片（全部/招聘中/草稿/已关闭）
- ✅ 权限验证（仅企业用户可访问）
- ✅ 所有权验证（仅可编辑自己的职位）
- ✅ 资料完善检查（发布职位前需完善企业资料）

**UI设计：**
- 青绿色主题（teal-cyan gradient）
- 响应式设计
- 表单验证和错误提示
- 成功提示和页面跳转
- 空状态提示

---

## 📝 开发日志

### 2025-01-XX - 步骤13：候选人管理功能开发完成

**新增文件：**
1. `types/database.ts` - 添加 ApplicationWithJobseeker 类型
2. `lib/actions/applications.ts` - 添加企业端 Server Actions
   - `getEmployerApplications()` - 获取企业所有申请
   - `getJobApplications(jobId)` - 获取特定职位的申请
   - `updateApplicationStatus()` - 更新申请状态
3. `components/candidate-card.tsx` - 候选人卡片组件
4. `app/employer/applications/page.tsx` - 所有申请列表页面
5. `app/employer/jobs/[id]/applications/page.tsx` - 单个职位申请列表页面
6. `docs/步骤13-候选人管理功能测试指南.md` - 测试指南
7. `docs/步骤13-候选人管理功能说明.md` - 功能说明文档

**修改文件：**
1. `components/job-management-card.tsx` - 更新"查看申请"按钮链接

**功能特性：**
- ✅ 企业查看所有职位的申请列表
- ✅ 企业查看单个职位的申请列表
- ✅ 显示候选人详细信息（教育、经验、技能等）
- ✅ 查看求职信（可展开/收起）
- ✅ 更新申请状态（待处理/已查看/已录用/未通过）
- ✅ 统计卡片（按状态分类统计）
- ✅ 权限验证（仅企业可访问，仅可操作自己的申请）
- ✅ 响应式设计
- ✅ 青绿色主题

**技术亮点：**
- 使用 JOIN 查询一次性获取所有需要的数据
- 候选人信息从 users 和 jobseeker_profiles 两个表合并
- 实时状态更新，无需刷新页面
- 相对时间显示（如"3天前"）
- 技能标签智能显示（最多8个，超出显示"+N"）

---

## 🚀 开始开发！

现在请打开PyCharm终端，按照步骤1开始执行。
每完成一个步骤，运行对应的测试点验证功能正常。
遇到问题随时询问Augment或寻求帮助。

**记住：**
- ✅ 使用 `yarn` 而不是 `npm`
- ✅ 每步完成后测试
- ✅ 保持增量开发，不要一次做太多



