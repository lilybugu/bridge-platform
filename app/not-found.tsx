import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Home, Search, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-teal-50 to-cyan-50 px-4">
      <div className="w-full max-w-md text-center">
        {/* 404图标 */}
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-teal-600">404</h1>
          <div className="mt-4 text-6xl">🔍</div>
        </div>

        {/* 标题 */}
        <h2 className="mb-3 text-3xl font-bold text-gray-900">
          页面未找到
        </h2>

        {/* 描述 */}
        <p className="mb-8 text-gray-600">
          抱歉，您访问的页面不存在或已被移除。
        </p>

        {/* 操作按钮 */}
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/">
            <Button className="w-full bg-teal-600 hover:bg-teal-700 sm:w-auto">
              <Home className="mr-2 h-4 w-4" />
              返回首页
            </Button>
          </Link>
          <Link href="/jobs">
            <Button variant="outline" className="w-full sm:w-auto">
              <Search className="mr-2 h-4 w-4" />
              浏览职位
            </Button>
          </Link>
        </div>

        {/* 常用链接 */}
        <div className="mt-12">
          <p className="mb-4 text-sm text-gray-500">您可能想访问：</p>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <Link
              href="/jobs"
              className="text-teal-600 hover:text-teal-700 hover:underline"
            >
              职位列表
            </Link>
            <Link
              href="/courses"
              className="text-teal-600 hover:text-teal-700 hover:underline"
            >
              培训课程
            </Link>
            <Link
              href="/login"
              className="text-teal-600 hover:text-teal-700 hover:underline"
            >
              登录
            </Link>
            <Link
              href="/register"
              className="text-teal-600 hover:text-teal-700 hover:underline"
            >
              注册
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

