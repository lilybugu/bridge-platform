import { createClient } from '@supabase/supabase-js'

// 从环境变量获取 Supabase 配置
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

async function createTestEmployer() {
  // 使用普通客户端（和注册页面一样）
  const supabase = createClient(supabaseUrl, supabaseAnonKey)

  const testEmployer = {
    email: 'hr@testcompany.com',
    password: 'Test123456',
    fullName: '张伟',
    phone: '+86 13800138000',
    userType: 'employer'
  }

  console.log('🚀 开始创建企业测试账号...')
  console.log('📧 邮箱:', testEmployer.email)
  console.log('🔑 密码:', testEmployer.password)

  try {
    // 1. 创建认证用户
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: testEmployer.email,
      password: testEmployer.password,
    })

    if (authError) {
      console.error('❌ 创建认证用户失败:', authError.message)
      return
    }

    if (!authData.user) {
      console.error('❌ 未能获取用户数据')
      return
    }

    console.log('✅ 认证用户创建成功, ID:', authData.user.id)

    // 2. 创建用户记录
    const { error: userError } = await supabase.from('users').insert({
      id: authData.user.id,
      email: testEmployer.email,
      user_type: testEmployer.userType,
      full_name: testEmployer.fullName,
      phone: testEmployer.phone,
    })

    if (userError) {
      console.error('❌ 创建用户记录失败:', userError.message)
      return
    }

    console.log('✅ 用户记录创建成功')
    console.log('\n🎉 企业测试账号创建完成！')
    console.log('\n📝 登录信息:')
    console.log('   邮箱:', testEmployer.email)
    console.log('   密码:', testEmployer.password)
    console.log('   类型: 企业HR (Employer)')
    console.log('\n🔗 登录地址: http://localhost:3000/login')
    console.log('\n⚠️  注意: 如果 Supabase 开启了邮箱验证，您可能需要在 Supabase 控制台手动确认邮箱')

  } catch (error) {
    console.error('❌ 发生错误:', error)
  }
}

createTestEmployer()

