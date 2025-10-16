import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getCourseForLearning } from '@/lib/actions/learning'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  ArrowLeft,
  Video,
  FileText,
  Download,
  CheckCircle,
  Award,
  Clock,
  BookOpen,
} from 'lucide-react'
import { ProgressUpdater } from '@/components/progress-updater'

export default async function LearnCoursePage({
  params,
}: {
  params: { id: string }
}) {
  const result = await getCourseForLearning(params.id)

  if (result.error) {
    redirect('/jobseeker/courses')
  }

  const { course, enrollment } = result

  // 解析课程资料
  const materials = course.course_materials || []

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/jobseeker/courses">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                返回我的课程
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">
                进度: {enrollment.progress_percentage}%
              </span>
              {enrollment.enrollment_status === 'completed' && (
                <span className="flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
                  <CheckCircle className="h-4 w-4" />
                  已完成
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 主要内容 */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* 左侧主要内容 */}
          <div className="lg:col-span-2">
            {/* 课程标题 */}
            <div className="mb-6">
              <h1 className="mb-2 text-3xl font-bold text-gray-900">
                {course.title}
              </h1>
              {course.title_cn && (
                <p className="text-xl text-gray-600">{course.title_cn}</p>
              )}
            </div>

            {/* 进度条 */}
            <Card className="mb-6 p-6">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">学习进度</h2>
                <span className="text-2xl font-bold text-teal-600">
                  {enrollment.progress_percentage}%
                </span>
              </div>
              <div className="mb-4 h-3 overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full bg-gradient-to-r from-teal-500 to-cyan-600 transition-all"
                  style={{ width: `${enrollment.progress_percentage}%` }}
                />
              </div>
              <ProgressUpdater
                courseId={params.id}
                currentProgress={enrollment.progress_percentage}
                enrollmentStatus={enrollment.enrollment_status}
              />
            </Card>

            {/* 线上课程视频 */}
            {(course.course_type === 'online' ||
              course.course_type === 'hybrid') &&
              course.video_url && (
                <Card className="mb-6 p-6">
                  <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-gray-900">
                    <Video className="h-5 w-5" />
                    课程视频
                  </h2>
                  <div className="aspect-video overflow-hidden rounded-lg bg-gray-900">
                    {/* 这里可以集成视频播放器，如 YouTube, Vimeo, Bilibili 等 */}
                    {course.video_url.includes('youtube.com') ||
                    course.video_url.includes('youtu.be') ? (
                      <iframe
                        src={getYouTubeEmbedUrl(course.video_url)}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : course.video_url.includes('vimeo.com') ? (
                      <iframe
                        src={getVimeoEmbedUrl(course.video_url)}
                        className="h-full w-full"
                        allow="autoplay; fullscreen; picture-in-picture"
                        allowFullScreen
                      />
                    ) : course.video_url.includes('bilibili.com') ? (
                      <iframe
                        src={getBilibiliEmbedUrl(course.video_url)}
                        className="h-full w-full"
                        scrolling="no"
                        frameBorder="no"
                        allowFullScreen
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <a
                          href={course.video_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-white hover:underline"
                        >
                          打开视频链接
                        </a>
                      </div>
                    )}
                  </div>
                </Card>
              )}

            {/* 课程描述 */}
            <Card className="mb-6 p-6">
              <h2 className="mb-4 text-xl font-semibold text-gray-900">
                课程介绍
              </h2>
              <p className="whitespace-pre-wrap text-gray-700">
                {course.description}
              </p>
            </Card>

            {/* 课程资料 */}
            {materials.length > 0 && (
              <Card className="mb-6 p-6">
                <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-gray-900">
                  <FileText className="h-5 w-5" />
                  课程资料
                </h2>
                <div className="space-y-3">
                  {materials.map((material: any, index: number) => (
                    <div
                      key={index}
                      className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-gray-50"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-gray-400" />
                        <div>
                          <p className="font-medium text-gray-900">
                            {material.name || `资料 ${index + 1}`}
                          </p>
                          {material.description && (
                            <p className="text-sm text-gray-600">
                              {material.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <a
                        href={material.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                      >
                        <Button variant="outline" size="sm" className="gap-2">
                          <Download className="h-4 w-4" />
                          下载
                        </Button>
                      </a>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* 右侧边栏 */}
          <div className="lg:col-span-1">
            {/* 课程信息 */}
            <Card className="mb-6 p-6">
              <h3 className="mb-4 text-lg font-semibold text-gray-900">
                课程信息
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <BookOpen className="h-4 w-4" />
                  <span>
                    {course.course_type === 'online'
                      ? '线上课程'
                      : course.course_type === 'offline'
                      ? '线下课程'
                      : '混合课程'}
                  </span>
                </div>
                {course.duration_hours && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="h-4 w-4" />
                    <span>{course.duration_hours} 小时</span>
                  </div>
                )}
                {course.difficulty_level && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <span className="font-medium">难度:</span>
                    <span>
                      {course.difficulty_level === 'beginner'
                        ? '初级'
                        : course.difficulty_level === 'intermediate'
                        ? '中级'
                        : '高级'}
                    </span>
                  </div>
                )}
              </div>
            </Card>

            {/* 证书信息 */}
            {course.has_certificate && (
              <Card className="mb-6 p-6">
                <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
                  <Award className="h-5 w-5" />
                  证书
                </h3>
                <p className="mb-4 text-sm text-gray-600">
                  {course.certificate_name || '课程完成证书'}
                </p>
                {enrollment.enrollment_status === 'completed' ? (
                  <Button className="w-full gap-2 bg-gradient-to-r from-teal-500 to-cyan-600">
                    <Award className="h-4 w-4" />
                    查看证书
                  </Button>
                ) : (
                  <p className="text-sm text-gray-500">
                    完成课程后可获得证书
                  </p>
                )}
              </Card>
            )}

            {/* 培训机构 */}
            <Card className="p-6">
              <h3 className="mb-4 text-lg font-semibold text-gray-900">
                培训机构
              </h3>
              <p className="mb-2 font-medium text-gray-900">
                {course.trainer_profiles?.organization_name || '未知机构'}
              </p>
              {course.trainer_profiles?.organization_name_cn && (
                <p className="mb-3 text-sm text-gray-600">
                  {course.trainer_profiles.organization_name_cn}
                </p>
              )}
              {course.trainer_profiles?.contact_email && (
                <p className="text-sm text-gray-600">
                  {course.trainer_profiles.contact_email}
                </p>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

// 辅助函数：获取 YouTube 嵌入链接
function getYouTubeEmbedUrl(url: string): string {
  const videoId = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/
  )?.[1]
  return videoId ? `https://www.youtube.com/embed/${videoId}` : url
}

// 辅助函数：获取 Vimeo 嵌入链接
function getVimeoEmbedUrl(url: string): string {
  const videoId = url.match(/vimeo\.com\/(\d+)/)?.[1]
  return videoId ? `https://player.vimeo.com/video/${videoId}` : url
}

// 辅助函数：获取 Bilibili 嵌入链接
function getBilibiliEmbedUrl(url: string): string {
  // 支持多种 Bilibili URL 格式
  // 1. https://www.bilibili.com/video/BV1xx411c7XZ
  // 2. https://www.bilibili.com/video/av12345678
  // 3. https://b23.tv/xxxxx (短链接)

  // 提取 BV 号
  const bvMatch = url.match(/\/video\/(BV[a-zA-Z0-9]+)/)
  if (bvMatch) {
    return `https://player.bilibili.com/player.html?bvid=${bvMatch[1]}&high_quality=1&danmaku=0`
  }

  // 提取 AV 号
  const avMatch = url.match(/\/video\/av(\d+)/)
  if (avMatch) {
    return `https://player.bilibili.com/player.html?aid=${avMatch[1]}&high_quality=1&danmaku=0`
  }

  // 如果都不匹配，返回原链接
  return url
}

