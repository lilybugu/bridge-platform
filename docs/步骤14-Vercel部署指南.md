# 步骤14：部署到 Vercel

## 🎯 目标
将 BRIDGE 招聘平台部署到 Vercel，实现生产环境访问。

---

## 📋 前置条件

### 1. 确认项目状态
- ✅ 所有功能已开发完成并测试通过
- ✅ 代码已提交到 Git 仓库
- ✅ `.env.local` 文件已添加到 `.gitignore`（不会被提交）
- ✅ Supabase 项目已创建并配置完成

### 2. 准备账号
- GitHub 账号（用于代码托管）
- Vercel 账号（可以用 GitHub 账号登录）

---

## 🚀 部署步骤

### 步骤 1：推送代码到 GitHub

#### 1.1 检查 Git 状态
```bash
# 查看当前状态
git status

# 查看远程仓库
git remote -v
```

#### 1.2 如果还没有 GitHub 仓库，创建一个
1. 访问 https://github.com/new
2. 创建新仓库：
   - Repository name: `bridge-platform`
   - Description: `BRIDGE招聘平台 - 连接中国企业与巴西求职者`
   - 选择 **Private**（私有仓库）
   - **不要**勾选 "Add a README file"
   - 点击 "Create repository"

#### 1.3 关联远程仓库并推送
```bash
# 如果是新仓库，添加远程仓库
git remote add origin https://github.com/你的用户名/bridge-platform.git

# 推送代码
git push -u origin main
```

**注意：** 如果遇到认证问题，需要使用 GitHub Personal Access Token：
1. 访问 https://github.com/settings/tokens
2. 生成新 token（勾选 `repo` 权限）
3. 使用 token 作为密码

---

### 步骤 2：在 Vercel 上部署

#### 2.1 登录 Vercel
1. 访问 https://vercel.com
2. 点击 "Sign Up" 或 "Log In"
3. 选择 "Continue with GitHub"
4. 授权 Vercel 访问你的 GitHub 账号

#### 2.2 导入项目
1. 在 Vercel Dashboard，点击 "Add New..." → "Project"
2. 找到 `bridge-platform` 仓库
3. 点击 "Import"

#### 2.3 配置项目
在 "Configure Project" 页面：

**Framework Preset:**
- 自动检测为 `Next.js`（无需修改）

**Root Directory:**
- 保持默认 `./`（无需修改）

**Build and Output Settings:**
- Build Command: `next build --turbopack`（已在 package.json 中配置）
- Output Directory: `.next`（默认）
- Install Command: `yarn install`（自动检测）

**Environment Variables:**
点击 "Environment Variables"，添加以下变量：

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xfzgwulzdujxpxlitdof.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`（完整的 key） |

**重要：** 
- 从你的 `.env.local` 文件复制这两个值
- 确保变量名完全一致（包括 `NEXT_PUBLIC_` 前缀）

#### 2.4 开始部署
1. 点击 "Deploy"
2. 等待部署完成（通常需要 2-5 分钟）
3. 部署成功后，会显示 "Congratulations!" 页面

---

### 步骤 3：配置 Supabase 允许的域名

#### 3.1 获取 Vercel 部署的 URL
部署成功后，Vercel 会分配一个 URL，格式如下：
```
https://bridge-platform-xxx.vercel.app
```

#### 3.2 在 Supabase 中添加允许的域名
1. 访问 https://supabase.com/dashboard
2. 选择你的项目 `bridge-platform`
3. 点击左侧菜单 "Authentication" → "URL Configuration"
4. 在 "Site URL" 中填写你的 Vercel URL：
   ```
   https://bridge-platform-xxx.vercel.app
   ```
5. 在 "Redirect URLs" 中添加：
   ```
   https://bridge-platform-xxx.vercel.app/**
   ```
6. 点击 "Save"

---

### 步骤 4：测试生产环境

#### 4.1 访问部署的网站
打开 Vercel 分配的 URL：
```
https://bridge-platform-xxx.vercel.app
```

#### 4.2 测试核心功能
- [ ] 首页加载正常
- [ ] 用户注册功能
- [ ] 用户登录功能
- [ ] 求职者 Dashboard
- [ ] 企业 Dashboard
- [ ] 职位浏览
- [ ] 职位申请
- [ ] 企业发布职位
- [ ] 候选人管理

#### 4.3 检查控制台错误
1. 按 F12 打开开发者工具
2. 查看 Console 是否有错误
3. 查看 Network 是否有失败的请求

---

## 🔧 常见问题与解决方案

### 问题 1：部署失败 - Build Error

**错误信息：**
```
Error: Build failed with exit code 1
```

**解决方案：**
1. 检查本地是否能成功构建：
   ```bash
   yarn build
   ```
2. 如果本地构建失败，修复错误后重新提交代码
3. 如果本地构建成功，检查 Vercel 的环境变量是否正确

---

### 问题 2：环境变量未生效

**症状：**
- 网站打开后显示 "Invalid API key"
- Supabase 连接失败

**解决方案：**
1. 在 Vercel Dashboard 中检查环境变量：
   - 项目 → Settings → Environment Variables
2. 确认变量名和值都正确
3. 重新部署：
   - Deployments → 最新部署 → 右上角 "..." → "Redeploy"

---

### 问题 3：认证重定向失败

**症状：**
- 登录后跳转到错误页面
- 注册后无法跳转

**解决方案：**
1. 检查 Supabase 的 "Site URL" 和 "Redirect URLs" 配置
2. 确保 URL 以 `https://` 开头
3. 确保 Redirect URLs 包含 `/**` 通配符

---

### 问题 4：Turbopack 构建问题

**错误信息：**
```
Error: Turbopack is not supported in production
```

**解决方案：**
修改 `package.json` 中的 build 命令：
```json
{
  "scripts": {
    "build": "next build"
  }
}
```

然后重新提交并部署。

---

## 🎨 自定义域名（可选）

### 步骤 1：购买域名
推荐域名注册商：
- Namecheap
- GoDaddy
- Cloudflare

### 步骤 2：在 Vercel 中添加域名
1. 在 Vercel 项目中，点击 "Settings" → "Domains"
2. 输入你的域名，点击 "Add"
3. 按照提示配置 DNS 记录

### 步骤 3：更新 Supabase 配置
在 Supabase 的 "URL Configuration" 中：
- Site URL: `https://你的域名.com`
- Redirect URLs: `https://你的域名.com/**`

---

## 📊 监控和分析

### Vercel Analytics（可选）
1. 在 Vercel 项目中，点击 "Analytics"
2. 点击 "Enable Analytics"
3. 查看访问量、性能指标等

### Vercel Logs
1. 在 Vercel 项目中，点击 "Deployments"
2. 点击最新的部署
3. 点击 "Functions" 查看 Server Actions 的日志

---

## ✅ 部署检查清单

部署完成后，确认以下事项：

- [ ] 网站可以正常访问
- [ ] 所有页面都能正常加载
- [ ] 用户注册和登录功能正常
- [ ] 数据库操作正常（创建、读取、更新、删除）
- [ ] 图片和静态资源加载正常
- [ ] 没有控制台错误
- [ ] 移动端显示正常
- [ ] Supabase URL 配置正确
- [ ] 环境变量配置正确

---

## 🚀 持续部署

### 自动部署
Vercel 已经配置了自动部署：
- 每次推送到 `main` 分支，Vercel 会自动重新部署
- 可以在 Vercel Dashboard 查看部署历史

### 手动部署
如果需要手动触发部署：
1. 在 Vercel Dashboard，点击 "Deployments"
2. 点击最新部署右侧的 "..." 菜单
3. 选择 "Redeploy"

---

## 📝 下一步

部署完成后，你可以：
1. 分享网站链接给测试用户
2. 收集用户反馈
3. 继续开发新功能（步骤15：多语言支持）
4. 优化性能和用户体验

---

## 🎉 恭喜！

你已经成功将 BRIDGE 招聘平台部署到生产环境！

现在你的平台可以被全世界访问了 🌍

