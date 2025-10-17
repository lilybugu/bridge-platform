'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { LogoutButton } from '@/components/logout-button';
import { LanguageSwitcher } from '@/components/language-switcher';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n/context';

interface DashboardContentProps {
  user: {
    id: string;
    email: string;
    full_name: string;
    user_type: 'jobseeker' | 'employer' | 'trainer';
  };
}

export function DashboardContent({ user }: DashboardContentProps) {
  const { t } = useI18n();

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-cyan-50">
      {/* 顶部导航栏 */}
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-cyan-600 text-lg font-bold text-white shadow-lg shadow-teal-500/30">
              B
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">BRIDGE</h1>
              <p className="text-xs text-gray-600">
                {user.user_type === 'jobseeker' ? t.dashboard.jobseeker.title : t.dashboard.employer.title}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <LogoutButton />
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="mx-auto max-w-7xl p-6">
        {/* 欢迎卡片 */}
        <Card className="mb-8 border-0 bg-gradient-to-r from-teal-500 to-cyan-600 p-8 text-white shadow-xl shadow-teal-500/20">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="mb-2 text-3xl font-bold">
                {t.dashboard.welcome}, {user.full_name}! 👋
              </h2>
              <p className="text-teal-50">{user.email}</p>
              <div className="mt-4 inline-block rounded-full bg-white/20 px-4 py-1 text-sm font-medium backdrop-blur-sm">
                {user.user_type === 'jobseeker' ? t.dashboard.jobseeker.badge : t.dashboard.employer.badge}
              </div>
            </div>
            <div className="hidden md:block">
              <div className="text-6xl opacity-50">
                {user.user_type === 'jobseeker' ? '💼' : '🏢'}
              </div>
            </div>
          </div>
        </Card>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {user.user_type === 'jobseeker' ? (
            <>
              <Card className="group relative overflow-hidden border-0 p-6 shadow-lg transition-all hover:shadow-xl">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-gradient-to-br from-teal-400/20 to-cyan-400/20 blur-2xl"></div>
                <div className="relative">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-teal-100 text-2xl">
                    📝
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">{t.dashboard.jobseeker.myResume}</h3>
                  <p className="mb-4 text-sm text-gray-600">
                    {t.dashboard.jobseeker.myResumeDesc}
                  </p>
                  <Link href="/profile">
                    <Button className="w-full bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 shadow-md shadow-teal-500/30">
                      {t.dashboard.jobseeker.editResume}
                    </Button>
                  </Link>
                </div>
              </Card>

              <Card className="group relative overflow-hidden border-0 p-6 shadow-lg transition-all hover:shadow-xl">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-gradient-to-br from-cyan-400/20 to-sky-400/20 blur-2xl"></div>
                <div className="relative">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-cyan-100 text-2xl">
                    🔍
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">{t.dashboard.jobseeker.browseJobs}</h3>
                  <p className="mb-4 text-sm text-gray-600">
                    {t.dashboard.jobseeker.browseJobsDesc}
                  </p>
                  <Link href="/jobs">
                    <Button className="w-full bg-gradient-to-r from-cyan-500 to-sky-600 hover:from-cyan-600 hover:to-sky-700 shadow-md shadow-cyan-500/30">
                      {t.dashboard.jobseeker.viewJobs}
                    </Button>
                  </Link>
                </div>
              </Card>

              <Card className="group relative overflow-hidden border-0 p-6 shadow-lg transition-all hover:shadow-xl">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-gradient-to-br from-emerald-400/20 to-teal-400/20 blur-2xl"></div>
                <div className="relative">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100 text-2xl">
                    📋
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">{t.dashboard.jobseeker.myApplications}</h3>
                  <p className="mb-4 text-sm text-gray-600">
                    {t.dashboard.jobseeker.myApplicationsDesc}
                  </p>
                  <Link href="/jobseeker/applications">
                    <Button className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-md shadow-emerald-500/30">
                      {t.dashboard.jobseeker.viewApplications}
                    </Button>
                  </Link>
                </div>
              </Card>

              <Card className="group relative overflow-hidden border-0 p-6 shadow-lg transition-all hover:shadow-xl">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-gradient-to-br from-purple-400/20 to-indigo-400/20 blur-2xl"></div>
                <div className="relative">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 text-2xl">
                    🎓
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">{t.dashboard.jobseeker.myCourses}</h3>
                  <p className="mb-4 text-sm text-gray-600">
                    {t.dashboard.jobseeker.myCoursesDesc}
                  </p>
                  <Link href="/jobseeker/courses">
                    <Button className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 shadow-md shadow-purple-500/30">
                      {t.dashboard.jobseeker.viewCourses}
                    </Button>
                  </Link>
                </div>
              </Card>

              <Card className="group relative overflow-hidden border-0 p-6 shadow-lg transition-all hover:shadow-xl">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-gradient-to-br from-amber-400/20 to-orange-400/20 blur-2xl"></div>
                <div className="relative">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100 text-2xl">
                    📚
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">{t.dashboard.jobseeker.trainingCourses}</h3>
                  <p className="mb-4 text-sm text-gray-600">
                    {t.dashboard.jobseeker.trainingCoursesDesc}
                  </p>
                  <Link href="/courses">
                    <Button className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 shadow-md shadow-amber-500/30">
                      {t.dashboard.jobseeker.browseCourses}
                    </Button>
                  </Link>
                </div>
              </Card>

              <Card className="group relative overflow-hidden border-0 p-6 shadow-lg transition-all hover:shadow-xl">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-gradient-to-br from-pink-400/20 to-rose-400/20 blur-2xl"></div>
                <div className="relative">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-pink-100 text-2xl">
                    ✨
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">{t.dashboard.jobseeker.smartRecommendations}</h3>
                  <p className="mb-4 text-sm text-gray-600">
                    {t.dashboard.jobseeker.smartRecommendationsDesc}
                  </p>
                  <Link href="/jobseeker/recommendations">
                    <Button className="w-full bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 shadow-md shadow-pink-500/30">
                      {t.dashboard.jobseeker.viewRecommendations}
                    </Button>
                  </Link>
                </div>
              </Card>

              <Card className="group relative overflow-hidden border-0 p-6 shadow-lg transition-all hover:shadow-xl">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-gradient-to-br from-green-400/20 to-teal-400/20 blur-2xl"></div>
                <div className="relative">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 text-2xl">
                    📊
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">{t.dashboard.jobseeker.learningReport}</h3>
                  <p className="mb-4 text-sm text-gray-600">
                    {t.dashboard.jobseeker.learningReportDesc}
                  </p>
                  <Link href="/jobseeker/analytics">
                    <Button className="w-full bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 shadow-md shadow-green-500/30">
                      {t.dashboard.jobseeker.viewReport}
                    </Button>
                  </Link>
                </div>
              </Card>
            </>
          ) : (
            <>
              <Card className="group relative overflow-hidden border-0 p-6 shadow-lg transition-all hover:shadow-xl">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-gradient-to-br from-teal-400/20 to-cyan-400/20 blur-2xl"></div>
                <div className="relative">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-teal-100 text-2xl">
                    🏢
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">{t.dashboard.employer.companyProfile}</h3>
                  <p className="mb-4 text-sm text-gray-600">
                    {t.dashboard.employer.companyProfileDesc}
                  </p>
                  <Link href="/employer/profile">
                    <Button className="w-full bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 shadow-md shadow-teal-500/30">
                      {t.dashboard.employer.editProfile}
                    </Button>
                  </Link>
                </div>
              </Card>

              <Card className="group relative overflow-hidden border-0 p-6 shadow-lg transition-all hover:shadow-xl">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-gradient-to-br from-cyan-400/20 to-sky-400/20 blur-2xl"></div>
                <div className="relative">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-cyan-100 text-2xl">
                    ➕
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">{t.dashboard.employer.postJob}</h3>
                  <p className="mb-4 text-sm text-gray-600">
                    {t.dashboard.employer.postJobDesc}
                  </p>
                  <Link href="/employer/jobs/new">
                    <Button className="w-full bg-gradient-to-r from-cyan-500 to-sky-600 hover:from-cyan-600 hover:to-sky-700 shadow-md shadow-cyan-500/30">
                      {t.dashboard.employer.postJobButton}
                    </Button>
                  </Link>
                </div>
              </Card>

              <Card className="group relative overflow-hidden border-0 p-6 shadow-lg transition-all hover:shadow-xl">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-gradient-to-br from-emerald-400/20 to-teal-400/20 blur-2xl"></div>
                <div className="relative">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100 text-2xl">
                    👥
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">{t.dashboard.employer.candidateManagement}</h3>
                  <p className="mb-4 text-sm text-gray-600">
                    {t.dashboard.employer.candidateManagementDesc}
                  </p>
                  <Link href="/employer/applications">
                    <Button className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-md shadow-emerald-500/30">
                      {t.dashboard.employer.viewCandidates}
                    </Button>
                  </Link>
                </div>
              </Card>

              <Card className="group relative overflow-hidden border-0 p-6 shadow-lg transition-all hover:shadow-xl">
                <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-gradient-to-br from-indigo-400/20 to-purple-400/20 blur-2xl"></div>
                <div className="relative">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-100 text-2xl">
                    📊
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-gray-900">{t.dashboard.employer.recruitmentAnalytics}</h3>
                  <p className="mb-4 text-sm text-gray-600">
                    {t.dashboard.employer.recruitmentAnalyticsDesc}
                  </p>
                  <Link href="/employer/analytics">
                    <Button className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 shadow-md shadow-indigo-500/30">
                      {t.dashboard.employer.viewAnalytics}
                    </Button>
                  </Link>
                </div>
              </Card>
            </>
          )}
        </div>

        {/* 开发提示 */}
        <Card className="mt-8 border-0 bg-gradient-to-r from-teal-50 to-cyan-50 p-6 shadow-md">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-100 text-xl">
              🚧
            </div>
            <div className="flex-1">
              <h3 className="mb-2 font-semibold text-teal-900">{t.dashboard.devNote.title}</h3>
              <p className="mb-3 text-sm text-teal-800">
                {t.dashboard.devNote.description}
              </p>
              <div className="rounded-lg bg-white/50 p-3 text-xs text-teal-700">
                <p className="mb-1"><strong>{t.dashboard.devNote.userId}:</strong> {user.id}</p>
                <p><strong>{t.dashboard.devNote.userType}:</strong> {user.user_type === 'jobseeker' ? t.dashboard.devNote.jobseeker : t.dashboard.devNote.employer}</p>
              </div>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}

