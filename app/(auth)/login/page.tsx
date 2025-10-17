'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { loginSchema, type LoginFormData } from '@/lib/validations/auth'
import { login } from '@/lib/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { useI18n } from '@/lib/i18n/context'
import { LanguageSwitcher } from '@/components/language-switcher'

export default function LoginPage() {
  const { t } = useI18n()
  const [error, setError] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  async function onSubmit(data: LoginFormData) {
    setIsLoading(true)
    setError('')

    try {
      const result = await login(data)
      if (result?.error) {
        setError(result.error)
        setIsLoading(false)
      }
      // 如果没有错误，redirect() 会抛出特殊错误来触发重定向
      // 不要在这里捕获，让它传播出去
    } catch (err) {
      // 检查是否是 Next.js 的 redirect 错误
      // redirect 错误有特殊的 digest 属性，以 'NEXT_REDIRECT' 开头
      if (err && typeof err === 'object' && 'digest' in err) {
        // 这是 redirect 抛出的错误，重新抛出以完成重定向
        throw err
      }
      // 其他错误才显示错误提示
      setError(t.auth.login.error)
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-teal-500 via-cyan-500 to-teal-600 p-4">
      {/* 语言切换器 */}
      <div className="absolute top-4 right-4 z-10">
        <LanguageSwitcher />
      </div>
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -left-4 top-0 h-72 w-72 rounded-full bg-teal-400/30 blur-3xl"></div>
        <div className="absolute -right-4 bottom-0 h-96 w-96 rounded-full bg-cyan-400/30 blur-3xl"></div>
        <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-300/20 blur-3xl"></div>
      </div>

      <Card className="relative w-full max-w-md border-0 bg-white p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 text-2xl font-bold text-white shadow-lg shadow-teal-500/50">
              B
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">{t.auth.login.title}</h1>
          <p className="mt-2 text-gray-600">{t.auth.login.subtitle}</p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.auth.login.email}</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder={t.auth.login.emailPlaceholder}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.auth.login.password}</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder={t.auth.login.passwordPlaceholder}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {error && (
              <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 text-white shadow-lg shadow-teal-500/30"
              disabled={isLoading}
            >
              {isLoading ? t.auth.login.loggingIn : t.auth.login.loginButton}
            </Button>
          </form>
        </Form>

        <div className="mt-6 text-center text-sm">
          <span className="text-gray-600">{t.auth.login.noAccount}</span>{' '}
          <Link
            href="/register"
            className="font-medium text-teal-600 hover:text-teal-700 hover:underline"
          >
            {t.auth.login.registerLink}
          </Link>
        </div>

        <div className="mt-8 border-t border-gray-200 pt-6">
          <p className="text-center text-xs text-gray-500">
            {t.auth.login.footer}
          </p>
        </div>
      </Card>
    </div>
  )
}

