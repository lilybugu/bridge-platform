import { Suspense } from 'react'
import { getJobs, getAllSkills, getAllLocations } from '@/lib/actions/jobs'
import JobList from '@/components/job-list'
import JobFilters from '@/components/job-filters'

interface SearchParams {
  search?: string
  location?: string
  employmentType?: string
  skills?: string
  page?: string
}

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  
  // 解析查询参数
  const filters = {
    search: params.search || '',
    location: params.location || '',
    employmentType: params.employmentType || '',
    skills: params.skills ? params.skills.split(',') : [],
    page: params.page ? parseInt(params.page) : 1,
    pageSize: 12,
  }

  // 获取职位列表和筛选选项
  const [jobsData, allSkills, allLocations] = await Promise.all([
    getJobs(filters),
    getAllSkills(),
    getAllLocations(),
  ])

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50">
      {/* 顶部导航栏 */}
      <nav className="bg-white shadow-sm border-b border-teal-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-teal-500/30">
                <span className="text-white font-bold text-xl">B</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">BRIDGE</h1>
                <p className="text-xs text-teal-600">职位浏览</p>
              </div>
            </div>
            <a
              href="/dashboard"
              className="px-4 py-2 text-sm font-medium text-teal-600 hover:text-teal-700 hover:bg-teal-50 rounded-lg transition-colors"
            >
              返回首页
            </a>
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            发现您的理想职位
          </h2>
          <p className="text-gray-600">
            共找到 <span className="font-semibold text-teal-600">{jobsData.total}</span> 个职位
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* 左侧筛选栏 */}
          <div className="lg:col-span-1">
            <Suspense fallback={<div className="animate-pulse bg-white rounded-lg h-96" />}>
              <JobFilters
                allSkills={allSkills}
                allLocations={allLocations}
                currentFilters={filters}
              />
            </Suspense>
          </div>

          {/* 右侧职位列表 */}
          <div className="lg:col-span-3">
            <Suspense fallback={<JobListSkeleton />}>
              <JobList jobsData={jobsData} />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  )
}

// 加载骨架屏
function JobListSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="bg-white rounded-lg p-6 shadow-sm animate-pulse"
        >
          <div className="h-6 bg-gray-200 rounded w-3/4 mb-4" />
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-2/3" />
        </div>
      ))}
    </div>
  )
}

