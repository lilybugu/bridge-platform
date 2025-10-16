import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-blue-50">
      {/* 导航栏 */}
      <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-lg font-bold text-white shadow-md">
              B
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">BRIDGE</h1>
              <p className="text-xs text-slate-500">招聘平台</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link href="/courses">
              <Button variant="ghost" className="text-slate-700">培训课程</Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" className="border-slate-300">登录</Button>
            </Link>
            <Link href="/register">
              <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                免费注册
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* 主内容 */}
      <main className="mx-auto max-w-7xl px-4 py-20">
        {/* Hero Section */}
        <div className="mb-20 text-center">
          <div className="mb-6 inline-block rounded-full bg-blue-100 px-4 py-2 text-sm font-medium text-blue-700">
            🌉 连接两国，共创未来
          </div>
          <h2 className="mb-6 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-6xl font-extrabold text-transparent">
            连接中国企业与巴西人才
          </h2>
          <p className="mb-4 text-2xl font-medium text-slate-700">
            Connecting Chinese Companies with Brazilian Talent
          </p>
          <p className="mx-auto mb-10 max-w-2xl text-lg text-slate-600">
            专业的跨国招聘平台，为中国企业寻找优秀的巴西人才，为巴西求职者提供优质的工作机会
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="h-12 bg-gradient-to-r from-blue-600 to-indigo-600 px-8 text-base hover:from-blue-700 hover:to-indigo-700">
                🚀 立即开始
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="h-12 border-slate-300 px-8 text-base">
                了解更多 →
              </Button>
            </Link>
          </div>
        </div>

        {/* 功能介绍 */}
        <div className="mb-20 grid gap-6 md:grid-cols-2">
          <Card className="group relative overflow-hidden border-0 p-8 shadow-lg transition-all hover:shadow-2xl">
            <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-gradient-to-br from-green-400/20 to-blue-400/20 blur-2xl"></div>
            <div className="relative">
              <div className="mb-4 text-5xl">🇧🇷</div>
              <h3 className="mb-3 text-2xl font-bold text-slate-900">求职者</h3>
              <p className="mb-6 text-slate-600">
                巴西求职者可以浏览中国企业发布的职位，提交简历，获得工作机会
              </p>
              <ul className="space-y-3 text-sm text-slate-700">
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600">✓</span>
                  创建专业简历
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600">✓</span>
                  浏览优质职位
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600">✓</span>
                  在线申请工作
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600">✓</span>
                  跟踪申请状态
                </li>
              </ul>
            </div>
          </Card>

          <Card className="group relative overflow-hidden border-0 p-8 shadow-lg transition-all hover:shadow-2xl">
            <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-gradient-to-br from-red-400/20 to-yellow-400/20 blur-2xl"></div>
            <div className="relative">
              <div className="mb-4 text-5xl">🇨🇳</div>
              <h3 className="mb-3 text-2xl font-bold text-slate-900">企业HR</h3>
              <p className="mb-6 text-slate-600">
                中国企业可以发布职位，浏览巴西求职者简历，寻找合适的人才
              </p>
              <ul className="space-y-3 text-sm text-slate-700">
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-blue-600">✓</span>
                  发布招聘职位
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-blue-600">✓</span>
                  浏览候选人简历
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-blue-600">✓</span>
                  管理求职申请
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-blue-600">✓</span>
                  联系优秀人才
                </li>
              </ul>
            </div>
          </Card>
        </div>

        {/* 数据统计 */}
        <div className="mb-20 grid gap-8 md:grid-cols-3">
          <div className="text-center">
            <div className="mb-2 text-4xl font-bold text-blue-600">1000+</div>
            <div className="text-slate-600">优质职位</div>
          </div>
          <div className="text-center">
            <div className="mb-2 text-4xl font-bold text-indigo-600">500+</div>
            <div className="text-slate-600">合作企业</div>
          </div>
          <div className="text-center">
            <div className="mb-2 text-4xl font-bold text-purple-600">5000+</div>
            <div className="text-slate-600">注册用户</div>
          </div>
        </div>

        {/* 测试链接 */}
        <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 shadow-md">
          <h3 className="mb-4 font-semibold text-slate-900">🧪 开发测试页面</h3>
          <div className="flex flex-wrap gap-2">
            <Link href="/test-ui">
              <Button variant="outline" size="sm" className="border-blue-300 bg-white hover:bg-blue-50">
                UI组件测试
              </Button>
            </Link>
            <Link href="/test-db">
              <Button variant="outline" size="sm" className="border-blue-300 bg-white hover:bg-blue-50">
                数据库连接测试
              </Button>
            </Link>
          </div>
        </Card>
      </main>

      {/* 页脚 */}
      <footer className="border-t bg-gradient-to-r from-slate-50 to-blue-50 py-12">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-8 flex items-center justify-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-xl font-bold text-white shadow-md">
              B
            </div>
            <div>
              <div className="text-lg font-bold text-slate-900">BRIDGE</div>
              <div className="text-xs text-slate-600">连接中国企业与巴西人才</div>
            </div>
          </div>
          <div className="text-center text-sm text-slate-600">
            <p>© 2025 BRIDGE Platform. All rights reserved.</p>
            <p className="mt-2 text-xs text-slate-500">
              Connecting Chinese Companies with Brazilian Talent
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
