# 修复：profile.ts 中的 createClient 异步调用问题

## 🐛 问题描述

**错误信息：**
```
TypeError: Cannot read properties of undefined (reading 'getUser')
    at updateJobseekerProfile (lib\actions\profile.ts:11:68)
    at getJobseekerProfile (lib\actions\profile.ts:55:68)
```

**错误原因：**
在 `lib/actions/profile.ts` 中，有两个函数缺少 `await createClient()`：
- `updateJobseekerProfile()` - 第8行
- `getJobseekerProfile()` - 第53行

**影响范围：**
- 求职者无法编辑简历
- 求职者简历页面无法加载
- 新注册的求职者无法完善资料

---

## ✅ 修复方案

### 修改文件：`lib/actions/profile.ts`

#### 修复1：updateJobseekerProfile() 函数

**修改前：**
```typescript
export async function updateJobseekerProfile(data: JobseekerProfileData) {
  const supabase = createClient()  // ❌ 缺少 await
  
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  // ...
}
```

**修改后：**
```typescript
export async function updateJobseekerProfile(data: JobseekerProfileData) {
  const supabase = await createClient()  // ✅ 添加 await
  
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  // ...
}
```

#### 修复2：getJobseekerProfile() 函数

**修改前：**
```typescript
export async function getJobseekerProfile() {
  const supabase = createClient()  // ❌ 缺少 await
  
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  // ...
}
```

**修改后：**
```typescript
export async function getJobseekerProfile() {
  const supabase = await createClient()  // ✅ 添加 await
  
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  // ...
}
```

---

## 📋 修复清单

### lib/actions/profile.ts 中的所有函数

- [x] `updateJobseekerProfile()` - 第8行 ✅ 已修复
- [x] `getJobseekerProfile()` - 第53行 ✅ 已修复
- [x] `updateEmployerProfile()` - 第95行 ✅ 已正确（已有 await）
- [x] `getEmployerProfile()` - 第136行 ✅ 已正确（已有 await）

---

## 🧪 测试验证

### 测试步骤

1. **重启开发服务器**
   ```bash
   # 停止当前服务器（Ctrl+C）
   yarn dev
   ```

2. **测试求职者简历编辑**
   ```
   1. 使用求职者账号登录
   2. 访问：http://localhost:3000/profile
   3. 填写简历信息
   4. 点击"保存"
   预期：保存成功，不再报错
   ```

3. **测试新求职者注册**
   ```
   1. 注册新的求职者账号
   2. 自动跳转到 Dashboard
   3. 点击"编辑简历"
   4. 填写简历信息
   5. 保存
   预期：保存成功，页面正常显示
   ```

---

## 🔍 完整检查

### 所有 Server Actions 文件的 createClient() 使用情况

| 文件 | 函数 | 状态 |
|------|------|------|
| `lib/actions/auth.ts` | `login()` | ✅ 已修复 |
| | `register()` | ✅ 已修复 |
| | `logout()` | ✅ 已修复 |
| | `getCurrentUser()` | ✅ 已修复 |
| `lib/actions/profile.ts` | `updateJobseekerProfile()` | ✅ 已修复 |
| | `getJobseekerProfile()` | ✅ 已修复 |
| | `updateEmployerProfile()` | ✅ 已正确 |
| | `getEmployerProfile()` | ✅ 已正确 |
| `lib/actions/jobs.ts` | 所有函数 | ✅ 已正确 |
| `lib/actions/applications.ts` | 所有函数 | ✅ 已正确 |

---

## 💡 根本原因

### Next.js 15 的异步 API

在 Next.js 15 中，`cookies()` 必须被 await：

```typescript
// lib/supabase/server.ts
export async function createClient() {
  const cookieStore = await cookies()  // 必须 await
  return createServerClient(...)
}
```

因此，所有调用 `createClient()` 的地方都必须使用 `await`：

```typescript
// ✅ 正确
const supabase = await createClient()

// ❌ 错误 - 会返回 Promise 对象，不是 Supabase 客户端
const supabase = createClient()
```

---

## 🚀 修复完成

现在所有 Server Actions 都已正确使用 `await createClient()`：

### 已修复的文件
1. ✅ `lib/actions/auth.ts` - 4个函数
2. ✅ `lib/actions/profile.ts` - 2个函数（另外2个已正确）

### 已验证正确的文件
1. ✅ `lib/actions/jobs.ts` - 所有函数
2. ✅ `lib/actions/applications.ts` - 所有函数
3. ✅ 所有页面组件（app 目录下）

---

## 📝 测试报告

**测试日期：** ____年__月__日

**测试项目：**
- [ ] 求职者简历编辑（/profile）
- [ ] 求职者简历加载
- [ ] 新求职者注册并完善资料
- [ ] 企业资料编辑（/employer/profile）
- [ ] 企业资料加载
- [ ] 登录功能
- [ ] 登出功能
- [ ] Dashboard 加载

**测试结果：** [通过/失败]

**发现的问题：**
1. _______________
2. _______________

---

## 🎯 下一步

修复完成并测试通过后：

1. **提交 Git**
   ```bash
   git add .
   git commit -m "fix: 修复 profile.ts 中的 createClient 异步调用问题
   
   - 在 updateJobseekerProfile() 添加 await createClient()
   - 在 getJobseekerProfile() 添加 await createClient()
   - 修复求职者简历编辑功能
   - 符合 Next.js 15 的异步 cookies API 要求"
   ```

2. **继续测试候选人管理功能**
   - 现在可以正常添加新的求职者
   - 完善简历后申请职位
   - 企业查看候选人信息

---

## ✅ 总结

**问题：** `lib/actions/profile.ts` 中两个函数缺少 `await createClient()`

**影响：** 求职者无法编辑简历，新用户无法完善资料

**修复：** 在两个函数中添加 `await`

**状态：** ✅ 已修复

**测试：** 请重启服务器并测试求职者简历编辑功能

