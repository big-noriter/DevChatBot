'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { 
  Send, 
  Users, 
  Brain, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Lightbulb,
  FileText,
  Code,
  TrendingUp,
  Shield,
  Palette,
  Database,
  Settings,
  MessageSquare
} from 'lucide-react'
import { formatRelativeTime } from '@/lib/utils'

interface Message {
  id: string
  role: string
  content: string
  decisions?: any
  created_at: string
}

interface CollaborationSession {
  id: string
  status: 'PENDING' | 'ACTIVE' | 'COMPLETED' | 'FAILED'
  messages: Message[]
  progress: number
  current_step: string
}

const roleConfig = {
  PM: { name: '프로젝트 매니저', icon: Users, color: 'bg-blue-100 text-blue-700' },
  BE: { name: '백엔드 개발자', icon: Database, color: 'bg-green-100 text-green-700' },
  FE: { name: '프론트엔드 개발자', icon: Code, color: 'bg-purple-100 text-purple-700' },
  OPS: { name: '시스템 관리자', icon: Settings, color: 'bg-gray-100 text-gray-700' },
  DATA: { name: '데이터 전문가', icon: TrendingUp, color: 'bg-indigo-100 text-indigo-700' },
  MKT: { name: '마케팅 전문가', icon: Lightbulb, color: 'bg-yellow-100 text-yellow-700' },
  INV: { name: '투자 전문가', icon: TrendingUp, color: 'bg-emerald-100 text-emerald-700' },
  DES: { name: '디자이너', icon: Palette, color: 'bg-pink-100 text-pink-700' },
  LEGAL: { name: '법률 전문가', icon: Shield, color: 'bg-red-100 text-red-700' },
  CA: { name: '소비자 분석가', icon: Users, color: 'bg-orange-100 text-orange-700' },
}

const progressSteps = [
  { key: 'analysis', name: '아이디어 분석', description: '요구사항 파악 및 목표 설정' },
  { key: 'planning', name: '계획 수립', description: '기술 스택 및 아키텍처 설계' },
  { key: 'design', name: '설계', description: 'UI/UX 및 데이터베이스 설계' },
  { key: 'documentation', name: '문서화', description: '산출물 생성 및 정리' },
  { key: 'review', name: '검토', description: '최종 검토 및 보완' },
  { key: 'completion', name: '완료', description: '프로젝트 완성' },
]

export default function CollaborationPage() {
  const params = useParams()
  const projectId = params.id as string
  const [userMessage, setUserMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const queryClient = useQueryClient()

  const { data: project } = useQuery({
    queryKey: ['project', projectId],
    queryFn: async () => {
      const response = await fetch(`/api/projects/${projectId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      return response.json()
    }
  })

  const { data: session, isLoading } = useQuery({
    queryKey: ['collaboration', projectId],
    queryFn: async () => {
      const response = await fetch(`/api/projects/${projectId}/collaboration`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      return response.json()
    },
    refetchInterval: session?.status === 'ACTIVE' ? 2000 : false,
  })

  const startCollaboration = useMutation({
    mutationFn: async (idea: string) => {
      const response = await fetch(`/api/projects/${projectId}/collaboration/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ idea }),
      })
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collaboration', projectId] })
      setUserMessage('')
    },
  })

  const sendMessage = useMutation({
    mutationFn: async (message: string) => {
      const response = await fetch(`/api/projects/${projectId}/collaboration/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ content: message }),
      })
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collaboration', projectId] })
      setUserMessage('')
    },
  })

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [session?.messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!userMessage.trim()) return

    if (!session || session.status === 'PENDING') {
      startCollaboration.mutate(userMessage)
    } else {
      sendMessage.mutate(userMessage)
    }
  }

  const getCurrentStepIndex = () => {
    if (!session?.current_step) return 0
    return progressSteps.findIndex(step => step.key === session.current_step)
  }

  const currentStepIndex = getCurrentStepIndex()

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Brain className="h-12 w-12 text-primary-600 mx-auto mb-4 animate-pulse" />
            <p className="text-gray-600">AI 팀을 준비하고 있습니다...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-4 gap-6 h-[calc(100vh-12rem)]">
          {/* Main Chat Area */}
          <div className="lg:col-span-3 flex flex-col">
            {/* Header */}
            <Card className="mb-4">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center">
                      <MessageSquare className="h-5 w-5 mr-2" />
                      {project?.name || '프로젝트'} - AI 협업
                    </CardTitle>
                    <p className="text-sm text-gray-600 mt-1">
                      10개 역할의 AI 전문가와 실시간 협업
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                      session?.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                      session?.status === 'COMPLETED' ? 'bg-blue-100 text-blue-700' :
                      session?.status === 'FAILED' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {session?.status === 'ACTIVE' ? '진행중' :
                       session?.status === 'COMPLETED' ? '완료' :
                       session?.status === 'FAILED' ? '실패' : '대기중'}
                    </div>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Messages */}
            <Card className="flex-1 flex flex-col">
              <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                {!session?.messages?.length ? (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <Brain className="h-16 w-16 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      AI 개발팀과 협업을 시작하세요
                    </h3>
                    <p className="text-gray-600 mb-6 max-w-md">
                      아이디어나 질문을 입력하면 10개 역할의 AI 전문가가 순차적으로 협업하여 완전한 프로젝트를 만들어드립니다.
                    </p>
                  </div>
                ) : (
                  <>
                    {session.messages.map((message: Message) => {
                      const roleInfo = roleConfig[message.role as keyof typeof roleConfig]
                      const RoleIcon = roleInfo?.icon || MessageSquare
                      
                      return (
                        <div key={message.id} className="flex space-x-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${roleInfo?.color || 'bg-gray-100'}`}>
                            <RoleIcon className="h-5 w-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="font-medium text-gray-900">
                                {roleInfo?.name || message.role}
                              </span>
                              <span className="text-xs text-gray-500">
                                {formatRelativeTime(message.created_at)}
                              </span>
                            </div>
                            <div className="prose prose-sm max-w-none">
                              <div className="whitespace-pre-wrap text-gray-700">
                                {message.content}
                              </div>
                            </div>
                            {message.decisions && (
                              <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                                <h4 className="text-sm font-medium text-blue-900 mb-1">결정사항</h4>
                                <div className="text-sm text-blue-700">
                                  {JSON.stringify(message.decisions, null, 2)}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })}
                    {isTyping && (
                      <div className="flex space-x-3">
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                          <Brain className="h-5 w-5 text-gray-600 animate-pulse" />
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-gray-900 mb-1">AI 팀</div>
                          <div className="flex items-center space-x-1 text-gray-600">
                            <span className="loading-dots">협업 중</span>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </CardContent>

              {/* Input */}
              <div className="border-t p-4">
                <form onSubmit={handleSubmit} className="flex space-x-2">
                  <textarea
                    value={userMessage}
                    onChange={(e) => setUserMessage(e.target.value)}
                    placeholder={
                      !session?.messages?.length 
                        ? "프로젝트 아이디어를 자세히 설명해주세요..." 
                        : "추가 질문이나 요청사항을 입력하세요..."
                    }
                    className="flex-1 resize-none border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    rows={3}
                    disabled={session?.status === 'COMPLETED' || startCollaboration.isPending || sendMessage.isPending}
                  />
                  <Button 
                    type="submit" 
                    disabled={!userMessage.trim() || session?.status === 'COMPLETED'}
                    loading={startCollaboration.isPending || sendMessage.isPending}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">진행 상황</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {progressSteps.map((step, index) => (
                    <div key={step.key} className="flex items-start space-x-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                        index < currentStepIndex ? 'bg-green-100' :
                        index === currentStepIndex ? 'bg-primary-100' : 'bg-gray-100'
                      }`}>
                        {index < currentStepIndex ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : index === currentStepIndex ? (
                          <Clock className="h-4 w-4 text-primary-600" />
                        ) : (
                          <span className="text-xs font-medium text-gray-600">{index + 1}</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className={`text-sm font-medium ${
                          index <= currentStepIndex ? 'text-gray-900' : 'text-gray-500'
                        }`}>
                          {step.name}
                        </h4>
                        <p className="text-xs text-gray-600">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
                
                {session?.progress && (
                  <div className="mt-4">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>전체 진행률</span>
                      <span>{session.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${session.progress}%` }}
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* AI Team */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">AI 개발팀</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(roleConfig).map(([key, role]) => {
                    const RoleIcon = role.icon
                    const hasSpoken = session?.messages?.some((msg: Message) => msg.role === key)
                    
                    return (
                      <div key={key} className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${role.color}`}>
                          <RoleIcon className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <span className="text-sm font-medium text-gray-900">{role.name}</span>
                        </div>
                        {hasSpoken && (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        )}
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            {session?.status === 'COMPLETED' && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">다음 단계</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="outline" className="w-full justify-start">
                    <FileText className="h-4 w-4 mr-2" />
                    산출물 보기
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Code className="h-4 w-4 mr-2" />
                    코드 실행
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    프로젝트 분석
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}