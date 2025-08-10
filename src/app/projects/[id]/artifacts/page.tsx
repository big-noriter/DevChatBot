'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { 
  FileText, 
  Download, 
  Eye, 
  Edit, 
  Search, 
  Filter,
  Calendar,
  User,
  Code,
  Database,
  Palette,
  Shield,
  TrendingUp,
  Users,
  FileCode,
  BookOpen
} from 'lucide-react'
import { formatRelativeTime } from '@/lib/utils'

interface Artifact {
  id: string
  type: string
  title: string
  body_json: any
  body_md: string
  version: number
  created_by: string
  created_at: string
  updated_at: string
}

const artifactConfig = {
  PRD: { 
    name: '제품 요구사항 문서', 
    icon: BookOpen, 
    color: 'bg-blue-100 text-blue-700',
    description: '제품의 목표, 기능, 요구사항을 정의한 문서'
  },
  SRS: { 
    name: '소프트웨어 요구사항 명세서', 
    icon: FileCode, 
    color: 'bg-green-100 text-green-700',
    description: '시스템의 기능적/비기능적 요구사항 명세'
  },
  FSD: { 
    name: '기능 명세서', 
    icon: FileText, 
    color: 'bg-purple-100 text-purple-700',
    description: '각 기능의 상세 동작 방식과 플로우'
  },
  ERD: { 
    name: '데이터베이스 설계', 
    icon: Database, 
    color: 'bg-indigo-100 text-indigo-700',
    description: '데이터베이스 구조와 관계 설계'
  },
  API: { 
    name: 'API 명세서', 
    icon: Code, 
    color: 'bg-gray-100 text-gray-700',
    description: 'REST API 엔드포인트와 스키마 정의'
  },
  WF: { 
    name: '와이어프레임', 
    icon: Palette, 
    color: 'bg-pink-100 text-pink-700',
    description: 'UI/UX 구조와 화면 설계'
  },
  POLICY: { 
    name: '정책 문서', 
    icon: Shield, 
    color: 'bg-red-100 text-red-700',
    description: '이용약관, 개인정보처리방침 등'
  },
  BIZ: { 
    name: '사업 계획서', 
    icon: TrendingUp, 
    color: 'bg-emerald-100 text-emerald-700',
    description: '시장 분석과 사업 전략'
  },
  INV: { 
    name: '투자 제안서', 
    icon: TrendingUp, 
    color: 'bg-yellow-100 text-yellow-700',
    description: '투자 유치를 위한 제안서'
  },
  UI: { 
    name: 'UI 설계서', 
    icon: Palette, 
    color: 'bg-orange-100 text-orange-700',
    description: '상세 화면 설계와 컴포넌트 명세'
  },
}

export default function ArtifactsPage() {
  const params = useParams()
  const projectId = params.id as string
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')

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

  const { data: artifacts, isLoading } = useQuery({
    queryKey: ['artifacts', projectId, typeFilter],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (typeFilter !== 'all') params.append('type', typeFilter)
      
      const response = await fetch(`/api/projects/${projectId}/artifacts?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      return response.json()
    }
  })

  const filteredArtifacts = artifacts?.artifacts?.filter((artifact: Artifact) => {
    const matchesSearch = artifact.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         artifact.type.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesSearch
  }) || []

  const handleDownload = async (artifact: Artifact, format: 'json' | 'md') => {
    const content = format === 'json' 
      ? JSON.stringify(artifact.body_json, null, 2)
      : artifact.body_md
    
    const blob = new Blob([content], { 
      type: format === 'json' ? 'application/json' : 'text/markdown' 
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${artifact.type}_v${artifact.version}.${format}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">산출물 관리</h1>
            <p className="text-gray-600 mt-1">
              {project?.name} - AI가 생성한 프로젝트 문서들
            </p>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              전체 다운로드
            </Button>
            <Link href={`/projects/${projectId}/artifacts/json`}>
              <Button>
                <Code className="w-4 h-4 mr-2" />
                JSON 보기
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">전체 산출물</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {artifacts?.artifacts?.length || 0}
                  </p>
                </div>
                <FileText className="h-8 w-8 text-gray-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">최신 버전</p>
                  <p className="text-2xl font-bold text-gray-900">
                    v{Math.max(...(artifacts?.artifacts?.map((a: Artifact) => a.version) || [1]))}
                  </p>
                </div>
                <Edit className="h-8 w-8 text-gray-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">문서 타입</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {new Set(artifacts?.artifacts?.map((a: Artifact) => a.type)).size || 0}
                  </p>
                </div>
                <Filter className="h-8 w-8 text-gray-400" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">마지막 업데이트</p>
                  <p className="text-sm font-bold text-gray-900">
                    {artifacts?.artifacts?.length > 0 
                      ? formatRelativeTime(
                          artifacts.artifacts.sort((a: Artifact, b: Artifact) => 
                            new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
                          )[0].updated_at
                        )
                      : '-'
                    }
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-gray-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="산출물 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">모든 타입</option>
            {Object.entries(artifactConfig).map(([key, config]) => (
              <option key={key} value={key}>{config.name}</option>
            ))}
          </select>
        </div>

        {/* Artifacts Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-gray-200 rounded w-full"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredArtifacts.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchQuery || typeFilter !== 'all' ? '검색 결과가 없습니다' : '산출물이 없습니다'}
              </h3>
              <p className="text-gray-600 mb-6">
                {searchQuery || typeFilter !== 'all' 
                  ? '다른 검색어나 필터를 시도해보세요' 
                  : 'AI 협업을 통해 산출물을 생성해보세요'
                }
              </p>
              {!searchQuery && typeFilter === 'all' && (
                <Link href={`/projects/${projectId}/collaboration`}>
                  <Button>
                    <Users className="w-4 h-4 mr-2" />
                    AI 협업 시작
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArtifacts.map((artifact: Artifact) => {
              const config = artifactConfig[artifact.type as keyof typeof artifactConfig]
              const ArtifactIcon = config?.icon || FileText
              
              return (
                <Card key={artifact.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${config?.color || 'bg-gray-100'}`}>
                          <ArtifactIcon className="h-5 w-5" />
                        </div>
                        <div>
                          <CardTitle className="text-lg line-clamp-1">
                            {artifact.title}
                          </CardTitle>
                          <CardDescription>
                            {config?.name} v{artifact.version}
                          </CardDescription>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      {config?.description}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <div className="flex items-center">
                          <User className="w-4 h-4 mr-1" />
                          <span>AI 생성</span>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          <span>{formatRelativeTime(artifact.updated_at)}</span>
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Link href={`/projects/${projectId}/artifacts/${artifact.id}`} className="flex-1">
                          <Button variant="outline" size="sm" className="w-full">
                            <Eye className="w-4 h-4 mr-1" />
                            보기
                          </Button>
                        </Link>
                        <div className="flex space-x-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDownload(artifact, 'json')}
                          >
                            JSON
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDownload(artifact, 'md')}
                          >
                            MD
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>빠른 작업</CardTitle>
            <CardDescription>
              산출물 관련 작업을 빠르게 수행하세요
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Link href={`/projects/${projectId}/collaboration`}>
                <Button variant="outline" className="w-full h-16 flex-col">
                  <Users className="h-6 w-6 mb-2" />
                  AI 협업
                </Button>
              </Link>
              <Link href={`/projects/${projectId}/artifacts/json`}>
                <Button variant="outline" className="w-full h-16 flex-col">
                  <Code className="h-6 w-6 mb-2" />
                  JSON 보기
                </Button>
              </Link>
              <Button variant="outline" className="w-full h-16 flex-col">
                <Download className="h-6 w-6 mb-2" />
                전체 다운로드
              </Button>
              <Link href={`/projects/${projectId}/console`}>
                <Button variant="outline" className="w-full h-16 flex-col">
                  <FileCode className="h-6 w-6 mb-2" />
                  코드 실행
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}