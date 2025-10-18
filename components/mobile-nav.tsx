'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X, Home, Briefcase, BookOpen, User, LogIn } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n/context'
import { LanguageSwitcher } from './language-switcher'

interface MobileNavProps {
  isAuthenticated?: boolean
  userType?: 'jobseeker' | 'employer' | 'trainer'
}

export function MobileNav({ isAuthenticated, userType }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { t } = useI18n()

  const closeMenu = () => setIsOpen(false)

  return (
    <div className="lg:hidden">
      {/* 汉堡菜单按钮 */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="rounded-md p-2 text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
        aria-label={isOpen ? '关闭菜单' : '打开菜单'}
        aria-expanded={isOpen}
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {/* 移动端菜单 */}
      {isOpen && (
        <>
          {/* 遮罩层 */}
          <div
            className="fixed inset-0 z-40 bg-black/50"
            onClick={closeMenu}
            aria-hidden="true"
          />

          {/* 侧边栏 */}
          <div className="fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-white shadow-xl">
            <div className="flex h-full flex-col">
              {/* 头部 */}
              <div className="flex items-center justify-between border-b border-gray-200 p-4">
                <h2 className="text-lg font-semibold text-gray-900">菜单</h2>
                <button
                  onClick={closeMenu}
                  className="rounded-md p-2 text-gray-500 hover:bg-gray-100"
                  aria-label="关闭菜单"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* 导航链接 */}
              <nav className="flex-1 overflow-y-auto p-4">
                <ul className="space-y-2">
                  <li>
                    <Link
                      href="/"
                      onClick={closeMenu}
                      className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-700 hover:bg-teal-50 hover:text-teal-700"
                    >
                      <Home className="h-5 w-5" />
                      <span>{t.nav.home}</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/jobs"
                      onClick={closeMenu}
                      className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-700 hover:bg-teal-50 hover:text-teal-700"
                    >
                      <Briefcase className="h-5 w-5" />
                      <span>{t.nav.jobs}</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/courses"
                      onClick={closeMenu}
                      className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-700 hover:bg-teal-50 hover:text-teal-700"
                    >
                      <BookOpen className="h-5 w-5" />
                      <span>{t.nav.courses}</span>
                    </Link>
                  </li>

                  {isAuthenticated ? (
                    <>
                      <li className="pt-4">
                        <div className="mb-2 px-4 text-xs font-semibold uppercase text-gray-500">
                          我的账户
                        </div>
                      </li>
                      <li>
                        <Link
                          href="/dashboard"
                          onClick={closeMenu}
                          className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-700 hover:bg-teal-50 hover:text-teal-700"
                        >
                          <User className="h-5 w-5" />
                          <span>Dashboard</span>
                        </Link>
                      </li>
                      {userType === 'jobseeker' && (
                        <>
                          <li>
                            <Link
                              href="/jobseeker/applications"
                              onClick={closeMenu}
                              className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-700 hover:bg-teal-50 hover:text-teal-700"
                            >
                              <span>我的申请</span>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/jobseeker/profile"
                              onClick={closeMenu}
                              className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-700 hover:bg-teal-50 hover:text-teal-700"
                            >
                              <span>个人资料</span>
                            </Link>
                          </li>
                        </>
                      )}
                      {userType === 'employer' && (
                        <>
                          <li>
                            <Link
                              href="/employer/jobs"
                              onClick={closeMenu}
                              className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-700 hover:bg-teal-50 hover:text-teal-700"
                            >
                              <span>职位管理</span>
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/employer/profile"
                              onClick={closeMenu}
                              className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-700 hover:bg-teal-50 hover:text-teal-700"
                            >
                              <span>公司资料</span>
                            </Link>
                          </li>
                        </>
                      )}
                    </>
                  ) : (
                    <li className="pt-4">
                      <Link
                        href="/login"
                        onClick={closeMenu}
                        className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-700 hover:bg-teal-50 hover:text-teal-700"
                      >
                        <LogIn className="h-5 w-5" />
                        <span>{t.nav.login}</span>
                      </Link>
                    </li>
                  )}
                </ul>
              </nav>

              {/* 底部 */}
              <div className="border-t border-gray-200 p-4">
                <div className="mb-4">
                  <LanguageSwitcher />
                </div>
                {isAuthenticated && (
                  <form action="/logout" method="POST">
                    <Button
                      type="submit"
                      variant="outline"
                      className="w-full"
                      onClick={closeMenu}
                    >
                      退出登录
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

