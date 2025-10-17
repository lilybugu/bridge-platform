# 步骤22：Vercel部署完整指南

## 📋 目录
1. [什么是Vercel](#什么是vercel)
2. [部署前准备](#部署前准备)
3. [Vercel账号注册](#vercel账号注册)
4. [连接GitHub仓库](#连接github仓库)
5. [配置环境变量](#配置环境变量)
6. [部署项目](#部署项目)
7. [配置自定义域名](#配置自定义域名)
8. [常见问题](#常见问题)

---

## 什么是Vercel

### 简介
**Vercel** 是一个专为前端框架和静态网站优化的云平台，特别适合部署 Next.js 应用。

### 为什么选择Vercel？
1. ✅ **Next.js官方推荐** - Vercel是Next.js的开发公司
2. ✅ **零配置部署** - 自动检测Next.js项目并配置
3. ✅ **免费套餐** - 个人项目完全免费
4. ✅ **全球CDN** - 自动部署到全球边缘网络
5. ✅ **自动HTTPS** - 免费SSL证书
6. ✅ **Git集成** - 推送代码自动部署
7. ✅ **预览部署** - 每个PR都有独立预览URL
8. ✅ **环境变量管理** - 安全的环境变量配置

### 免费套餐限制
- ✅ 无限个人项目
- ✅ 100GB带宽/月
- ✅ 无限部署次数
- ✅ 自动HTTPS
- ✅ 全球CDN
- ⚠️ 商业项目需要付费（$20/月起）

---

## 部署前准备

### 1. 确保代码已推送到GitHub

检查您的代码是否已经在GitHub上：
```bash
# 查看远程仓库
git remote -v

# 如果还没有推送，执行：
git add .
git commit -m "准备部署到Vercel"
git push origin main
```

### 2. 检查项目配置

#### ✅ 确认 `package.json` 中的脚本
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  }
}
```

#### ✅ 确认 `next.config.js` 配置
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  // 确保没有阻止部署的配置
}

module.exports = nextConfig
```

### 3. 准备Supabase环境变量

您需要从Supabase获取以下信息：
1. **Project URL** - 项目URL
2. **Anon Key** - 匿名密钥

**获取方式**：
1. 登录 [Supabase Dashboard](https://supabase.com/dashboard)
2. 选择您的项目
3. 点击左侧 **Settings** → **API**
4. 复制以下信息：
   - `Project URL` → 这是 `NEXT_PUBLIC_SUPABASE_URL`   
   https://xfgwwlzduiypqtlbd.supabase.co
   - `anon public` → 这是 `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhmemd3dWx6ZHVqeHB4bGl0ZG9mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAzNzQwMTIsImV4cCI6MjA3NTk1MDAxMn0.5TXMeGWOwE0cqoB_VT8ZUICfP316cPBRmWTTjS2hMP4

---

## Vercel账号注册

### 步骤1：访问Vercel官网
打开浏览器，访问：https://vercel.com

### 步骤2：注册账号
1. 点击右上角 **Sign Up** 按钮
2. 选择 **Continue with GitHub**（推荐）
3. 授权Vercel访问您的GitHub账号
4. 完成注册

**为什么用GitHub登录？**
- ✅ 自动关联GitHub仓库
- ✅ 无需额外密码
- ✅ 更安全

### 步骤3：完成账号设置
1. 输入您的名字
2. 选择 **Personal Account**（个人账号）
3. 点击 **Continue**

---

## 连接GitHub仓库

### 步骤1：创建新项目
1. 登录Vercel后，点击 **Add New...** → **Project**
2. 或直接访问：https://vercel.com/new

### 步骤2：导入Git仓库
1. 在 **Import Git Repository** 页面
2. 找到您的 `bridge-platform` 仓库
3. 点击 **Import** 按钮

**如果看不到仓库？**
1. 点击 **Adjust GitHub App Permissions**
2. 选择 **All repositories** 或选择特定仓库
3. 点击 **Save**
4. 返回Vercel，刷新页面

### 步骤3：配置项目
1. **Project Name**: `bridge-platform`（可自定义）
2. **Framework Preset**: 自动检测为 `Next.js`
3. **Root Directory**: `./`（保持默认）
4. **Build Command**: `next build`（自动填充）
5. **Output Directory**: `.next`（自动填充）
6. **Install Command**: `yarn install`（自动填充）

---

## 配置环境变量

### 步骤1：添加环境变量
在 **Environment Variables** 部分，添加以下变量：

#### 必需的环境变量

| 变量名 | 值 | 说明 |
|--------|-----|------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://your-project.supabase.co` | Supabase项目URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` | Supabase匿名密钥 |

**添加方式**：
1. 在 **Environment Variables** 输入框中：
   - **Key**: `NEXT_PUBLIC_SUPABASE_URL`
   - **Value**: 粘贴您的Supabase URL
2. 点击 **Add**
3. 重复步骤添加 `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 步骤2：选择环境
确保环境变量应用到所有环境：
- ✅ **Production** - 生产环境
- ✅ **Preview** - 预览环境
- ✅ **Development** - 开发环境

---

## 部署项目

### 步骤1：开始部署
1. 确认所有配置正确
2. 点击 **Deploy** 按钮
3. 等待部署完成（通常需要2-5分钟）

### 步骤2：部署过程
您会看到以下步骤：
1. ✅ **Building** - 构建项目
2. ✅ **Deploying** - 部署到全球CDN
3. ✅ **Ready** - 部署完成

### 步骤3：查看部署结果
部署成功后，您会看到：
- 🎉 **Congratulations!** 祝贺信息
- 🔗 **Visit** 按钮 - 访问您的网站
- 📋 **Deployment URL** - 部署URL（例如：`https://bridge-platform.vercel.app`）

### 步骤4：测试网站
1. 点击 **Visit** 按钮
2. 测试以下功能：
   - ✅ 首页加载
   - ✅ 用户注册/登录
   - ✅ 数据库连接（Supabase）
   - ✅ 所有页面路由

---

## 配置自定义域名

### 如果您有自己的域名

#### 步骤1：添加域名
1. 在项目页面，点击 **Settings** → **Domains**
2. 输入您的域名（例如：`bridge.com.br`）
3. 点击 **Add**

#### 步骤2：配置DNS
Vercel会提供DNS配置说明：

**A记录方式**：
```
Type: A
Name: @
Value: 76.76.21.21
```

**CNAME方式**（推荐）：
```
Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

#### 步骤3：等待DNS生效
- ⏱️ 通常需要几分钟到24小时
- ✅ Vercel会自动配置SSL证书

### 如果没有域名
- ✅ 使用Vercel提供的免费域名：`https://your-project.vercel.app`
- ✅ 完全免费，支持HTTPS
- ✅ 可以随时更换为自定义域名

---

## 自动部署

### Git集成自动部署
配置完成后，每次推送代码到GitHub都会自动部署：

```bash
# 修改代码后
git add .
git commit -m "更新功能"
git push origin main

# Vercel会自动：
# 1. 检测到代码变更
# 2. 开始构建
# 3. 部署到生产环境
# 4. 发送邮件通知
```

### 预览部署
- ✅ 每个Pull Request都有独立的预览URL
- ✅ 可以在合并前测试功能
- ✅ 不影响生产环境

---

## 常见问题

### 1. 部署失败：Build Error

**问题**：构建过程中出错

**解决方案**：
```bash
# 本地测试构建
yarn build

# 如果本地构建成功，检查：
# 1. 环境变量是否正确配置
# 2. package.json 中的依赖是否完整
# 3. 查看Vercel部署日志
```

### 2. 环境变量未生效

**问题**：网站无法连接Supabase

**解决方案**：
1. 检查环境变量名称是否正确（区分大小写）
2. 确保变量值没有多余空格
3. 重新部署项目：**Deployments** → **...** → **Redeploy**

### 3. 页面404错误

**问题**：某些页面返回404

**解决方案**：
- Next.js App Router会自动处理路由
- 检查文件路径是否正确
- 确保 `page.tsx` 文件存在

### 4. 数据库连接失败

**问题**：无法连接Supabase

**解决方案**：
1. 检查Supabase项目是否暂停（免费版7天不活动会暂停）
2. 验证环境变量是否正确
3. 检查Supabase项目的API设置

### 5. 构建时间过长

**问题**：部署超过10分钟

**解决方案**：
- 免费版构建时间限制：45分钟
- 检查是否有大文件或依赖
- 优化 `node_modules`

---

## 下一步

部署成功后，您可以：

1. ✅ **分享链接** - 将部署URL分享给用户测试
2. ✅ **监控性能** - 在Vercel Dashboard查看访问统计
3. ✅ **配置域名** - 绑定自定义域名
4. ✅ **设置团队** - 邀请团队成员协作
5. ✅ **优化性能** - 使用Vercel Analytics分析性能

---

## 🎯 部署检查清单

部署前确认：
- [ ] 代码已推送到GitHub
- [ ] `package.json` 配置正确
- [ ] Supabase环境变量已准备
- [ ] 本地 `yarn build` 成功

部署后验证：
- [ ] 网站可以访问
- [ ] 用户注册/登录正常
- [ ] 数据库连接正常
- [ ] 所有页面路由正常
- [ ] 图片和资源加载正常

---

## 📚 相关资源

- [Vercel官方文档](https://vercel.com/docs)
- [Next.js部署文档](https://nextjs.org/docs/deployment)
- [Supabase + Vercel指南](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
- [Vercel环境变量文档](https://vercel.com/docs/concepts/projects/environment-variables)

---

**准备好了吗？让我们开始部署！** 🚀

