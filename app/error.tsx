'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { AlertCircle, RefreshCw, Home } from 'lucide-react'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // 记录错误到错误报告服务
    console.error('Application error:', error)
  }, [error])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-lg">
        {/* 错误图标 */}
        <div className="mb-6 flex justify-center">
          <div className="rounded-full bg-red-100 p-4">
            <AlertCircle className="h-12 w-12 text-red-600" />
          </div>
        </div>

        {/* 错误标题 */}
        <h1 className="mb-3 text-center text-2xl font-bold text-gray-900">
          哎呀，出错了！
        </h1>

        {/* 错误描述 */}
        <p className="mb-6 text-center text-gray-600">
          抱歉，页面遇到了一些问题。请尝试刷新页面或返回首页。
        </p>

        {/* 错误详情（开发环境） */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mb-6 rounded-lg bg-red-50 p-4">
            <p className="mb-2 text-sm font-semibold text-red-800">
              错误详情：
            </p>
            <p className="text-xs text-red-700 font-mono break-all">
              {error.message}
            </p>
            {error.digest && (
              <p className="mt-2 text-xs text-red-600">
                错误ID: {error.digest}
              </p>
            )}
          </div>
        )}

        {/* 操作按钮 */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            onClick={reset}
            className="flex-1 bg-teal-600 hover:bg-teal-700"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            重试
          </Button>
          <Link href="/" className="flex-1">
            <Button variant="outline" className="w-full">
              <Home className="mr-2 h-4 w-4" />
              返回首页
            </Button>
          </Link>
        </div>

        {/* 帮助提示 */}
        <p className="mt-6 text-center text-xs text-gray-500">
          如果问题持续存在，请联系技术支持
        </p>
      </div>
    </div>
  )
}

