'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { 
  ArrowLeft, 
  Lightbulb, 
  Users, 
  FileText, 
  Rocket,
  CheckCircle,
  Brain
} from 'lucide-react'
import Link from 'next/link'

const projectSchema = z.object({
  name: z.string().min(1, '프로젝트 이름을 입력해주세요').max(200, '프로젝트 이름은 200자 이하여야 합니다'),
  description: z.string().max(1000, '설명은 1000자 이하여야 합니다').optional(),
  founder_input: z.string().min(10, '아이디어는 최소 10자 이상 입력해주세요').max(5000, '아이디어는 5000자 이하여야 합니다'),
})

type ProjectForm = z.infer<typeof projectSchema>

export default function NewProjectPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ProjectForm>({
    resolver: zodResolver(projectSchema),
  })

  const founderInput = watch('founder_input') || ''

  const onSubmit = async (data: ProjectForm) => {
    try {
      setLoading(true)
      setError('')

      // Check usage limit before creating project
      const usageCheck = await fetch('/api/usage/check?estimated_cost=50', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      
      const usageResult = await usageCheck.json()
      if (!usageResult.allowed) {
        throw new Error(`사용량 한도 초과: ${usageResult.message}`)
      }

      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || '프로젝트 생성에 실패했습니다.')
      }

      const project = await response.json()
      router.push(`/projects/${project.id}/collaboration`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '프로젝트 생성에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  const exampleIdeas = [
    {
      title: "온라인 교육 플랫폼",
      description: "개인 맞춤형 학습 경로를 제공하는 AI 기반 온라인 교육 플랫폼을 만들고 싶습니다. 학습자의 진도와 이해도를 분석하여 최적의 학습 콘텐츠를 추천하고, 실시간 질의응답 기능을 제공합니다."
    },
    {
      title: "배달 음식 주문 앱",
      description: "지역 맛집과 고객을 연결하는 배달 앱을 개발하려고 합니다. 실시간 주문 추적, 리뷰 시스템, 포인트 적립 기능을 포함하며, 음식점 사장님들을 위한 관리 대시보드도 필요합니다."
    },
    {
      title: "개발자 코드 리뷰 도구",
      description: "개발팀의 코드 품질 향상을 위한 자동화된 코드 리뷰 도구입니다. AI가 코드를 분석하여 버그, 보안 취약점, 성능 이슈를 찾아내고, 개선 방안을 제시합니다."
    }
  ]

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">새 프로젝트 만들기</h1>
            <p className="text-gray-600 mt-1">AI 개발팀과 함께 아이디어를 현실로 만들어보세요</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Lightbulb className="h-5 w-5 mr-2 text-yellow-500" />
                  프로젝트 정보
                </CardTitle>
                <CardDescription>
                  프로젝트의 기본 정보를 입력해주세요
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  {error && (
                    <div className="p-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg">
                      {error}
                    </div>
                  )}

                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                      프로젝트 이름 *
                    </label>
                    <Input
                      id="name"
                      placeholder="예: 온라인 교육 플랫폼"
                      {...register('name')}
                      error={errors.name?.message}
                    />
                  </div>

                  <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                      간단한 설명 (선택사항)
                    </label>
                    <textarea
                      id="description"
                      rows={3}
                      className="textarea"
                      placeholder="프로젝트에 대한 간단한 설명을 입력하세요"
                      {...register('description')}
                    />
                    {errors.description && (
                      <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="founder_input" className="block text-sm font-medium text-gray-700 mb-2">
                      아이디어 상세 설명 *
                    </label>
                    <textarea
                      id="founder_input"
                      rows={8}
                      className="textarea"
                      placeholder="당신의 아이디어를 자세히 설명해주세요. 어떤 문제를 해결하고 싶은지, 누가 사용할지, 어떤 기능이 필요한지 등을 포함해주세요."
                      {...register('founder_input')}
                    />
                    <div className="flex justify-between items-center mt-2">
                      {errors.founder_input && (
                        <p className="text-sm text-red-600">{errors.founder_input.message}</p>
                      )}
                      <p className="text-sm text-gray-500 ml-auto">
                        {founderInput.length}/5000자
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-4">
                    <Link href="/dashboard">
                      <Button variant="outline">취소</Button>
                    </Link>
                    <Button type="submit" loading={loading}>
                      <Brain className="w-4 h-4 mr-2" />
                      AI 팀과 협업 시작
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Process Steps */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">진행 과정</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-medium text-primary-600">1</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">아이디어 입력</h4>
                    <p className="text-sm text-gray-600">당신의 비즈니스 아이디어를 상세히 설명</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-medium text-gray-600">2</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">AI 팀 협업</h4>
                    <p className="text-sm text-gray-600">10개 역할의 AI 전문가가 실시간 협업</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-medium text-gray-600">3</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">산출물 생성</h4>
                    <p className="text-sm text-gray-600">완전한 개발 문서와 계획서 자동 생성</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* AI Team */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Users className="h-5 w-5 mr-2" />
                  AI 개발팀
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    'PM', '백엔드', '프론트엔드', '시스템관리자',
                    '데이터전문가', '마케팅', '투자', '디자이너',
                    '법률', '소비자분석'
                  ].map((role) => (
                    <div key={role} className="flex items-center space-x-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span className="text-gray-700">{role}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Generated Artifacts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <FileText className="h-5 w-5 mr-2" />
                  생성될 산출물
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  {[
                    'PRD (제품 요구사항)',
                    'SRS (소프트웨어 요구사항)',
                    'ERD (데이터베이스 설계)',
                    'API 명세서',
                    '와이어프레임',
                    '정책 문서',
                    '사업 계획서',
                    '투자 제안서',
                    'UI 설계서'
                  ].map((artifact) => (
                    <div key={artifact} className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-primary-600 rounded-full" />
                      <span className="text-gray-700">{artifact}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Example Ideas */}
        <Card>
          <CardHeader>
            <CardTitle>아이디어 예시</CardTitle>
            <CardDescription>
              참고할 수 있는 아이디어 예시들입니다. 클릭하면 내용이 자동으로 입력됩니다.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              {exampleIdeas.map((idea, index) => (
                <div
                  key={index}
                  className="p-4 border border-gray-200 rounded-lg hover:border-primary-300 cursor-pointer transition-colors"
                  onClick={() => {
                    const form = document.getElementById('founder_input') as HTMLTextAreaElement
                    if (form) {
                      form.value = idea.description
                      form.dispatchEvent(new Event('input', { bubbles: true }))
                    }
                  }}
                >
                  <h4 className="font-medium text-gray-900 mb-2">{idea.title}</h4>
                  <p className="text-sm text-gray-600 line-clamp-3">{idea.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}