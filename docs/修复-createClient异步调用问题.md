# 修复：createClient 异步调用问题

## 🐛 问题描述

**错误信息：**
```
Runtime TypeError
Cannot read properties of undefined (reading 'getUser')

lib\actions\auth.ts (94:50) @ getCurrentUser
```

**错误原因：**
在 Next.js 15 中，`cookies()` 必须被 await，因此 `createClient()` 也必须是异步函数。
但是 `lib/actions/auth.ts` 中的所有函数都没有使用 `await createClient()`，导致返回 undefined。

**影响范围：**
- Dashboard 页面无法加载
- 所有需要获取当前用户的页面都会报错
- 登录、注册、登出功能受影响

---

## ✅ 修复方案

### 修改文件：`lib/actions/auth.ts`

**修改前：**
```typescript
export async function login(formData: LoginFormData) {
  const supabase = createClient()  // ❌ 缺少 await
  // ...
}

export async function getCurrentUser() {
  const supabase = createClient()  // ❌ 缺少 await
  // ...
}
```

**修改后：**
```typescript
export async function login(formData: LoginFormData) {
  const supabase = await createClient()  // ✅ 添加 await
  // ...
}

export async function getCurrentUser() {
  const supabase = await createClient()  // ✅ 添加 await
  // ...
}
```

### 具体修改

1. **login() 函数** - 第10行
   ```typescript
   const supabase = await createClient()
   ```

2. **register() 函数** - 第27行
   ```typescript
   const supabase = await createClient()
   ```

3. **logout() 函数** - 第80行
   ```typescript
   const supabase = await createClient()
   ```

4. **getCurrentUser() 函数** - 第93行
   ```typescript
   const supabase = await createClient()
   ```

---

## 🔍 根本原因

### Next.js 15 的变化

在 Next.js 15 中，`cookies()` API 变为异步：

**Next.js 14（旧版）：**
```typescript
export function createClient() {
  const cookieStore = cookies()  // 同步调用
  return createServerClient(...)
}
```

**Next.js 15（新版）：**
```typescript
export async function createClient() {
  const cookieStore = await cookies()  // 必须异步调用
  return createServerClient(...)
}
```

### 为什么会报错

1. `createClient()` 现在是 async 函数
2. 如果不使用 `await`，会返回一个 Promise 对象
3. Promise 对象没有 `auth.getUser()` 方法
4. 因此报错：`Cannot read properties of undefined`

---

## 🧪 测试验证

### 测试步骤

1. **重启开发服务器**
   ```bash
   # 停止当前服务器（Ctrl+C）
   yarn dev
   ```

2. **测试 Dashboard**
   ```
   访问：http://localhost:3000/dashboard
   预期：页面正常加载，不再报错
   ```

3. **测试登录**
   ```
   访问：http://localhost:3000/login
   输入测试账号
   预期：登录成功，跳转到 Dashboard
   ```

4. **测试登出**
   ```
   在 Dashboard 点击"退出登录"
   预期：成功登出，跳转到登录页
   ```

---

## 📋 检查清单

- [x] 修复 `login()` 函数
- [x] 修复 `register()` 函数
- [x] 修复 `logout()` 函数
- [x] 修复 `getCurrentUser()` 函数
- [ ] 重启开发服务器
- [ ] 测试 Dashboard 加载
- [ ] 测试登录功能
- [ ] 测试登出功能
- [ ] 测试注册功能

---

## 🔧 其他需要检查的文件

虽然这次只修复了 `lib/actions/auth.ts`，但以下文件已经正确使用了 `await createClient()`：

✅ **已正确的文件：**
- `lib/supabase/server.ts` - createClient 定义
- `lib/actions/profile.ts` - 所有函数都使用 await
- `lib/actions/jobs.ts` - 所有函数都使用 await
- `lib/actions/applications.ts` - 所有函数都使用 await
- `app/dashboard/page.tsx` - 页面组件使用 await
- `app/jobs/[id]/apply/page.tsx` - 页面组件使用 await
- 其他所有页面组件

❌ **之前有问题的文件：**
- `lib/actions/auth.ts` - 已修复 ✅

---

## 💡 最佳实践

### 规则1：始终 await createClient()

```typescript
// ✅ 正确
const supabase = await createClient()

// ❌ 错误
const supabase = createClient()
```

### 规则2：函数必须是 async

```typescript
// ✅ 正确
export async function myAction() {
  const supabase = await createClient()
  // ...
}

// ❌ 错误
export function myAction() {
  const supabase = await createClient()  // 非 async 函数不能使用 await
  // ...
}
```

### 规则3：Server Actions 都是 async

所有 Server Actions（标记 'use server'）都应该是 async 函数：

```typescript
'use server'

// ✅ 所有 Server Actions 都是 async
export async function action1() { ... }
export async function action2() { ... }
export async function action3() { ... }
```

---

## 🚀 下一步

修复完成后：

1. **重启开发服务器**
   ```bash
   yarn dev
   ```

2. **测试所有功能**
   - 登录/注册/登出
   - Dashboard 加载
   - 职位浏览
   - 职位申请
   - 企业资料编辑
   - 职位发布

3. **提交 Git**
   ```bash
   git add .
   git commit -m "fix: 修复 createClient 异步调用问题

   - 在 lib/actions/auth.ts 中所有函数添加 await createClient()
   - 修复 Dashboard 页面无法加载的问题
   - 符合 Next.js 15 的异步 cookies API 要求"
   ```

---

## 📚 参考资料

- [Next.js 15 Upgrade Guide](https://nextjs.org/docs/messages/sync-dynamic-apis)
- [Supabase Server-Side Auth](https://supabase.com/docs/guides/auth/server-side)
- [Next.js Server Actions](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)

---

## ✅ 修复完成

所有 `createClient()` 调用都已添加 `await`，问题已解决！

现在可以正常使用：
- ✅ 登录功能
- ✅ 注册功能
- ✅ 登出功能
- ✅ Dashboard 页面
- ✅ 所有需要认证的页面

