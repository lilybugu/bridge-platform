# 🌉 BRIDGE 招聘平台

<div align="center">

**连接中国企业与巴西人才的智能招聘与培训平台**

[![Next.js](https://img.shields.io/badge/Next.js-15.5.5-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Database-green)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black)](https://vercel.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[在线演示](https://bridge-platform-coral.vercel.app) · [功能文档](docs/BRIDGE平台功能文档.md) · [快速开始](docs/快速开始指南.md) · [报告问题](https://github.com/lilybugu/bridge-platform/issues)

</div>

---

## 📋 目录

- [项目简介](#项目简介)
- [核心功能](#核心功能)
- [技术栈](#技术栈)
- [快速开始](#快速开始)
- [测试账号](#测试账号)
- [项目结构](#项目结构)
- [开发指南](#开发指南)
- [部署](#部署)
- [文档](#文档)
- [贡献](#贡献)
- [许可证](#许可证)

---

## 项目简介

**BRIDGE（金桥）招聘平台** 是一个专为连接中国企业与巴西求职者设计的综合性招聘与培训平台。

### 🎯 项目目标

- 🌉 **搭建桥梁**：连接中国企业与巴西人才市场
- 🎓 **培训赋能**：提供职业技能培训，提升求职者竞争力
- 🤖 **智能匹配**：基于AI的职位推荐系统
- 📊 **数据驱动**：全方位的数据分析与洞察

### 👥 用户角色

- **求职者（Job Seeker）**：寻找工作机会的巴西求职者
- **企业HR（Employer）**：中国企业的人力资源部门
- **培训机构（Trainer）**：提供职业培训的机构或讲师

---

## 核心功能

### 🔍 招聘管理系统

- ✅ **职位发布与管理** - 企业发布职位，管理招聘流程
- ✅ **职位浏览与搜索** - 求职者浏览职位，多维度筛选
- ✅ **在线申请** - 一键申请，自动填充简历
- ✅ **候选人管理** - 企业查看和管理候选人
- ✅ **申请状态跟踪** - 实时查看申请进度

### 🎓 培训系统

- ✅ **课程创建与管理** - 培训机构创建和管理课程
- ✅ **多种内容类型** - 支持视频、文档、文本
- ✅ **在线学习** - 观看视频，阅读资料
- ✅ **自动进度跟踪** - 实时记录学习进度
- ✅ **学员管理** - 查看学员学习数据

### 🤖 智能推荐

- ✅ **职位推荐算法** - 基于技能、经验、教育背景匹配
- ✅ **匹配分数** - 显示匹配度和原因
- ✅ **实时刷新** - 手动刷新获取最新推荐

### 📊 数据分析

- ✅ **求职者分析** - 申请统计、学习数据、技能分析
- ✅ **企业分析** - 招聘效率、候选人质量、热门职位
- ✅ **培训分析** - 课程统计、学员数据、学习效果

### 👤 个人信息管理

- ✅ **简历管理** - 完整的简历编辑功能
- ✅ **企业资料** - 公司信息管理
- ✅ **机构资料** - 培训机构信息管理

---

## 技术栈

### 前端

- **框架**：[Next.js 15.5.5](https://nextjs.org/) (App Router)
- **语言**：[TypeScript](https://www.typescriptlang.org/)
- **样式**：[Tailwind CSS](https://tailwindcss.com/)
- **UI组件**：[Radix UI](https://www.radix-ui.com/) + [shadcn/ui](https://ui.shadcn.com/)
- **表单**：[React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/)
- **图标**：[Lucide React](https://lucide.dev/)

### 后端

- **数据库**：[Supabase](https://supabase.com/) (PostgreSQL)
- **认证**：Supabase Auth
- **API**：Next.js Server Actions
- **文件存储**：Supabase Storage

### 部署

- **前端部署**：[Vercel](https://vercel.com/)
- **数据库**：Supabase Cloud
- **CDN**：Vercel Edge Network

---

## 快速开始

### 在线体验

**生产环境**：https://bridge-platform-coral.vercel.app

### 本地开发

#### 1. 克隆项目

```bash
git clone https://github.com/lilybugu/bridge-platform.git
cd bridge-platform
```

#### 2. 安装依赖

```bash
yarn install
# 或
npm install
```

#### 3. 配置环境变量

创建 `.env.local` 文件：

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

#### 4. 启动开发服务器

```bash
yarn dev
# 或
npm run dev
```

访问 http://localhost:3000

#### 5. 构建生产版本

```bash
yarn build
yarn start
```

---

## 测试账号

系统已预置三种角色的测试账号：

### 求职者账号
```
邮箱：john@example.com
密码：password123
```

### 企业HR账号
```
邮箱：hr@testcompany.com
密码：password123
```

### 培训机构账号
```
邮箱：trainer@test.com
密码：password123
```

---

## 项目结构

```
bridge-platform/
├── app/                      # Next.js App Router
│   ├── (auth)/              # 认证相关页面
│   │   ├── login/           # 登录页面
│   │   └── register/        # 注册页面
│   ├── courses/             # 课程浏览
│   ├── dashboard/           # 用户Dashboard
│   ├── employer/            # 企业功能模块
│   │   ├── analytics/       # 招聘数据分析
│   │   ├── applications/    # 候选人管理
│   │   ├── jobs/            # 职位管理
│   │   └── profile/         # 企业资料
│   ├── jobseeker/           # 求职者功能模块
│   │   ├── analytics/       # 求职数据分析
│   │   ├── applications/    # 我的申请
│   │   ├── courses/         # 我的课程
│   │   └── recommendations/ # 职位推荐
│   ├── jobs/                # 职位浏览
│   ├── trainer/             # 培训机构功能模块
│   │   ├── analytics/       # 培训数据分析
│   │   ├── courses/         # 课程管理
│   │   ├── dashboard/       # 培训机构Dashboard
│   │   ├── profile/         # 机构资料
│   │   └── students/        # 学员管理
│   └── profile/             # 个人资料
├── components/              # React组件
│   ├── ui/                  # UI基础组件
│   └── ...                  # 业务组件
├── lib/                     # 工具库
│   ├── actions/             # Server Actions
│   ├── supabase/            # Supabase客户端
│   └── utils.ts             # 工具函数
├── docs/                    # 项目文档
│   ├── BRIDGE平台功能文档.md
│   ├── 快速开始指南.md
│   ├── 截图清单.md
│   └── ...
└── public/                  # 静态资源
```

---

## 开发指南

### 代码规范

- 使用 TypeScript 进行类型检查
- 遵循 ESLint 规则
- 使用 Prettier 格式化代码

### 提交规范

```bash
# 功能开发
git commit -m "feat: 添加新功能"

# Bug修复
git commit -m "fix: 修复某个问题"

# 文档更新
git commit -m "docs: 更新文档"

# 样式调整
git commit -m "style: 调整样式"
```

### 分支管理

- `main` - 生产分支
- `develop` - 开发分支
- `feature/*` - 功能分支
- `fix/*` - 修复分支

---

## 部署

### Vercel部署

1. Fork本项目到您的GitHub账号
2. 在Vercel中导入项目
3. 配置环境变量
4. 点击Deploy

详细步骤请参考：[Vercel部署完整指南](docs/步骤22-Vercel部署完整指南.md)

### 环境变量配置

在Vercel中配置以下环境变量：

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

---

## 文档

- 📚 [完整功能文档](docs/BRIDGE平台功能文档.md) - 详细的功能说明
- 🚀 [快速开始指南](docs/快速开始指南.md) - 5分钟快速体验
- 📸 [截图清单](docs/截图清单.md) - 功能截图指南
- 🚢 [部署指南](docs/步骤22-Vercel部署完整指南.md) - Vercel部署步骤
- 🎓 [培训系统指南](docs/培训系统快速开始指南.md) - 培训功能详解

---

## 贡献

欢迎贡献代码！请遵循以下步骤：

1. Fork本项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'feat: Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建Pull Request

---

## 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

---

## 联系方式

- **项目仓库**：https://github.com/lilybugu/bridge-platform
- **在线演示**：https://bridge-platform-coral.vercel.app
- **问题反馈**：[GitHub Issues](https://github.com/lilybugu/bridge-platform/issues)

---

<div align="center">

**用技术搭建桥梁，让机会跨越国界** 🌉

Made with ❤️ by BRIDGE Team

</div>
