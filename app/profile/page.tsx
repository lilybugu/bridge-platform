'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { jobseekerProfileSchema, type JobseekerProfileData, type Education, type Experience, type Language } from '@/lib/validations/profile'
import { updateJobseekerProfile, getJobseekerProfile } from '@/lib/actions/profile'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function ProfilePage() {
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const [skills, setSkills] = useState<string[]>([])
  const [currentSkill, setCurrentSkill] = useState('')
  const [languages, setLanguages] = useState<Language[]>([])
  const [education, setEducation] = useState<Education[]>([])
  const [experience, setExperience] = useState<Experience[]>([])
  const router = useRouter()

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<JobseekerProfileData>({
    resolver: zodResolver(jobseekerProfileSchema),
    defaultValues: {
      skills: [],
      languages: [],
      education: [],
      experience: [],
    },
  })

  // 加载现有数据
  useEffect(() => {
    async function loadProfile() {
      const result = await getJobseekerProfile()
      if (result.success && result.data) {
        setValue('fullName', result.data.full_name || '')
        setValue('phone', result.data.phone || '')
        setValue('nationality', result.data.nationality || '')
        setValue('location', result.data.location || '')
        setValue('bio', result.data.bio || '')
        
        const profileSkills = result.data.skills || []
        setSkills(profileSkills)
        setValue('skills', profileSkills)
        
        const profileLanguages = result.data.languages || []
        setLanguages(profileLanguages)
        setValue('languages', profileLanguages)
        
        const profileEducation = result.data.education || []
        setEducation(profileEducation)
        setValue('education', profileEducation)
        
        const profileExperience = result.data.experience || []
        setExperience(profileExperience)
        setValue('experience', profileExperience)
      }
    }
    loadProfile()
  }, [setValue])

  const onSubmit = async (data: JobseekerProfileData) => {
    try {
      setIsLoading(true)
      setMessage(null)

      console.log('=== 开始提交简历 ===')
      console.log('提交的数据:', data)
      console.log('技能:', skills)
      console.log('语言:', languages)
      console.log('教育:', education)
      console.log('经验:', experience)

      const result = await updateJobseekerProfile(data)

      console.log('=== 保存结果 ===')
      console.log('result:', result)

      if (result.error) {
        console.error('保存失败:', result.error)
        setMessage({ type: 'error', text: result.error })
        window.scrollTo({ top: 0, behavior: 'smooth' })
        setIsLoading(false)
        return // 不要跳转
      }

      if (result.success) {
        console.log('保存成功！')
        setMessage({ type: 'success', text: '简历保存成功！' })
        window.scrollTo({ top: 0, behavior: 'smooth' })
        setTimeout(() => {
          console.log('跳转到 Dashboard')
          router.push('/dashboard')
        }, 1500)
      } else {
        console.error('未知错误：result 既没有 error 也没有 success')
        setMessage({ type: 'error', text: '保存失败，请重试' })
        window.scrollTo({ top: 0, behavior: 'smooth' })
        setIsLoading(false)
      }
    } catch (error) {
      console.error('=== 保存简历时出错 ===')
      console.error('错误:', error)
      setMessage({ type: 'error', text: '保存失败，请重试' })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      setIsLoading(false)
    }
  }

  // 处理表单验证错误
  const onError = (errors: any) => {
    console.error('表单验证错误:', errors)
    setMessage({ type: 'error', text: '请检查表单中的必填项' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // 技能管理
  const addSkill = () => {
    if (currentSkill.trim() && !skills.includes(currentSkill.trim())) {
      const newSkills = [...skills, currentSkill.trim()]
      setSkills(newSkills)
      setValue('skills', newSkills)
      setCurrentSkill('')
    }
  }

  const removeSkill = (skill: string) => {
    const newSkills = skills.filter(s => s !== skill)
    setSkills(newSkills)
    setValue('skills', newSkills)
  }

  // 语言管理
  const addLanguage = () => {
    const newLang: Language = { language: '', level: 'Basic' }
    const newLanguages = [...languages, newLang]
    setLanguages(newLanguages)
    setValue('languages', newLanguages)
  }

  const updateLanguage = (index: number, field: keyof Language, value: string) => {
    const newLanguages = [...languages]
    newLanguages[index] = { ...newLanguages[index], [field]: value }
    setLanguages(newLanguages)
    setValue('languages', newLanguages)
  }

  const removeLanguage = (index: number) => {
    const newLanguages = languages.filter((_, i) => i !== index)
    setLanguages(newLanguages)
    setValue('languages', newLanguages)
  }

  // 教育背景管理
  const addEducation = () => {
    const newEdu: Education = {
      degree: '',
      school: '',
      field: '',
      startYear: '',
      endYear: '',
    }
    const newEducation = [...education, newEdu]
    setEducation(newEducation)
    setValue('education', newEducation)
  }

  const updateEducation = (index: number, field: keyof Education, value: string) => {
    const newEducation = [...education]
    newEducation[index] = { ...newEducation[index], [field]: value }
    setEducation(newEducation)
    setValue('education', newEducation)
  }

  const removeEducation = (index: number) => {
    const newEducation = education.filter((_, i) => i !== index)
    setEducation(newEducation)
    setValue('education', newEducation)
  }

  // 工作经验管理
  const addExperience = () => {
    const newExp: Experience = {
      title: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      description: '',
    }
    const newExperience = [...experience, newExp]
    setExperience(newExperience)
    setValue('experience', newExperience)
  }

  const updateExperience = (index: number, field: keyof Experience, value: string) => {
    const newExperience = [...experience]
    newExperience[index] = { ...newExperience[index], [field]: value }
    setExperience(newExperience)
    setValue('experience', newExperience)
  }

  const removeExperience = (index: number) => {
    const newExperience = experience.filter((_, i) => i !== index)
    setExperience(newExperience)
    setValue('experience', newExperience)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-cyan-50">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-cyan-600 text-lg font-bold text-white shadow-lg shadow-teal-500/30 cursor-pointer hover:shadow-xl transition-shadow">
                B
              </div>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-gray-900">编辑简历</h1>
              <p className="text-xs text-gray-600">完善您的个人信息</p>
            </div>
          </div>
          <Link href="/dashboard">
            <Button variant="outline" size="sm">返回</Button>
          </Link>
        </div>
      </header>

      {/* 主内容 */}
      <main className="mx-auto max-w-5xl p-6">
        <form onSubmit={handleSubmit(onSubmit, onError)} className="space-y-6">
          {/* 基本信息 */}
          <Card className="border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">👤</span>
                基本信息
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">姓名 / Nome Completo *</Label>
                  <Input
                    id="fullName"
                    {...register('fullName')}
                    placeholder="请输入您的姓名"
                  />
                  {errors.fullName && (
                    <p className="text-sm text-red-500">{errors.fullName.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">电话 / Telefone</Label>
                  <Input
                    id="phone"
                    {...register('phone')}
                    placeholder="+55 11 98765-4321"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nationality">国籍 / Nacionalidade *</Label>
                  <Input
                    id="nationality"
                    {...register('nationality')}
                    placeholder="例如: 巴西 / Brasil"
                  />
                  {errors.nationality && (
                    <p className="text-sm text-red-500">{errors.nationality.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">所在地 / Localização *</Label>
                  <Input
                    id="location"
                    {...register('location')}
                    placeholder="例如: 圣保罗 / São Paulo"
                  />
                  {errors.location && (
                    <p className="text-sm text-red-500">{errors.location.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">个人简介 / Sobre Mim</Label>
                <Textarea
                  id="bio"
                  {...register('bio')}
                  placeholder="简单介绍一下您自己..."
                  rows={4}
                />
                {errors.bio && (
                  <p className="text-sm text-red-500">{errors.bio.message}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* 技能标签 */}
          <Card className="border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-cyan-500 to-sky-600 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">💡</span>
                技能 / Habilidades
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="flex gap-2">
                <Input
                  value={currentSkill}
                  onChange={(e) => setCurrentSkill(e.target.value)}
                  placeholder="输入技能，例如: Python, React, 葡萄牙语"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                />
                <Button type="button" onClick={addSkill} className="bg-gradient-to-r from-cyan-500 to-sky-600 hover:from-cyan-600 hover:to-sky-700">
                  添加
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                {skills.map((skill, index) => (
                  <Badge key={index} variant="teal" className="text-sm px-3 py-1">
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="ml-2 hover:text-red-200"
                    >
                      ×
                    </button>
                  </Badge>
                ))}
                {skills.length === 0 && (
                  <p className="text-sm text-gray-500">暂无技能标签，请添加</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* 语言能力 */}
          <Card className="border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">🌍</span>
                语言能力 / Idiomas
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              {languages.map((lang, index) => (
                <div key={index} className="flex gap-4 items-start p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1 grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>语言</Label>
                      <Input
                        value={lang.language}
                        onChange={(e) => updateLanguage(index, 'language', e.target.value)}
                        placeholder="例如: 葡萄牙语 / Português"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>水平</Label>
                      <Select
                        value={lang.level}
                        onValueChange={(value) => updateLanguage(index, 'level', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Basic">基础 / Básico</SelectItem>
                          <SelectItem value="Intermediate">中级 / Intermediário</SelectItem>
                          <SelectItem value="Advanced">高级 / Avançado</SelectItem>
                          <SelectItem value="Native">母语 / Nativo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeLanguage(index)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    删除
                  </Button>
                </div>
              ))}

              <Button
                type="button"
                onClick={addLanguage}
                variant="outline"
                className="w-full border-dashed border-2 border-emerald-300 text-emerald-600 hover:bg-emerald-50"
              >
                + 添加语言
              </Button>
            </CardContent>
          </Card>

          {/* 教育背景 */}
          <Card className="border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">🎓</span>
                教育背景 / Educação
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              {education.map((edu, index) => (
                <div key={index} className="p-4 bg-gray-50 rounded-lg space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-semibold text-gray-700">教育经历 #{index + 1}</h4>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeEducation(index)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      删除
                    </Button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>学位 / Grau</Label>
                      <Input
                        value={edu.degree}
                        onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                        placeholder="例如: 学士 / Bacharelado"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>学校 / Instituição</Label>
                      <Input
                        value={edu.school}
                        onChange={(e) => updateEducation(index, 'school', e.target.value)}
                        placeholder="学校名称"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>专业 / Curso</Label>
                      <Input
                        value={edu.field}
                        onChange={(e) => updateEducation(index, 'field', e.target.value)}
                        placeholder="专业名称"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-2">
                        <Label>开始年份</Label>
                        <Input
                          value={edu.startYear}
                          onChange={(e) => updateEducation(index, 'startYear', e.target.value)}
                          placeholder="2018"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>结束年份</Label>
                        <Input
                          value={edu.endYear}
                          onChange={(e) => updateEducation(index, 'endYear', e.target.value)}
                          placeholder="2022"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <Button
                type="button"
                onClick={addEducation}
                variant="outline"
                className="w-full border-dashed border-2 border-teal-300 text-teal-600 hover:bg-teal-50"
              >
                + 添加教育背景
              </Button>
            </CardContent>
          </Card>

          {/* 工作经验 */}
          <Card className="border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-cyan-500 to-sky-600 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">💼</span>
                工作经验 / Experiência Profissional
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              {experience.map((exp, index) => (
                <div key={index} className="p-4 bg-gray-50 rounded-lg space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-semibold text-gray-700">工作经历 #{index + 1}</h4>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeExperience(index)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      删除
                    </Button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>职位 / Cargo</Label>
                      <Input
                        value={exp.title}
                        onChange={(e) => updateExperience(index, 'title', e.target.value)}
                        placeholder="例如: 软件工程师"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>公司 / Empresa</Label>
                      <Input
                        value={exp.company}
                        onChange={(e) => updateExperience(index, 'company', e.target.value)}
                        placeholder="公司名称"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>地点 / Local</Label>
                      <Input
                        value={exp.location}
                        onChange={(e) => updateExperience(index, 'location', e.target.value)}
                        placeholder="工作地点"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-2">
                        <Label>开始日期</Label>
                        <Input
                          value={exp.startDate}
                          onChange={(e) => updateExperience(index, 'startDate', e.target.value)}
                          placeholder="2020-01"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>结束日期</Label>
                        <Input
                          value={exp.endDate}
                          onChange={(e) => updateExperience(index, 'endDate', e.target.value)}
                          placeholder="2023-12"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>工作描述 / Descrição</Label>
                    <Textarea
                      value={exp.description}
                      onChange={(e) => updateExperience(index, 'description', e.target.value)}
                      placeholder="描述您的工作职责和成就..."
                      rows={3}
                    />
                  </div>
                </div>
              ))}

              <Button
                type="button"
                onClick={addExperience}
                variant="outline"
                className="w-full border-dashed border-2 border-cyan-300 text-cyan-600 hover:bg-cyan-50"
              >
                + 添加工作经验
              </Button>
            </CardContent>
          </Card>

          {/* 提交按钮 */}
          {message && (
            <div className={`p-4 rounded-lg ${
              message.type === 'success'
                ? 'bg-teal-50 text-teal-800 border border-teal-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {message.text}
            </div>
          )}

          <div className="flex gap-4">
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700 shadow-lg shadow-teal-500/30 text-lg py-6"
            >
              {isLoading ? '保存中...' : '💾 保存简历'}
            </Button>
            <Link href="/dashboard" className="flex-1">
              <Button
                type="button"
                variant="outline"
                className="w-full text-lg py-6"
              >
                取消
              </Button>
            </Link>
          </div>
        </form>
      </main>
    </div>
  )
}


