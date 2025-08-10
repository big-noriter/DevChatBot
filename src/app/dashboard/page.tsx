'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { 
  Plus, 
  Search, 
  Filter, 
  Calendar, 
  Activity, 
  Users, 
  FileText, 
  Code,
  TrendingUp,
  Clock,
  CheckCircle
} from 'lucide-react'
import { formatRelativeTime, getStatusColor, getStatusText } from '@/lib/utils'
import { UsageMeter } from '@/components/UsageMeter'

interface Project {
  id: string
  name: string
  description: string
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED'
  created_at: string
  updated_at: string
  progress: number
  artifacts_count: number
}

export default function DashboardPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects', searchQuery, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (statusFilter !== 'all') params.append('status', statusFilter)
      if (searchQuery) params.append('search', searchQuery)
      
      const response = await fetch(`/api/projects?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      return response.json()
    }
  })

  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const response = await fetch('/api/dashboard/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      return response.json()
    }
  })

  const filteredProjects = projects?.projects?.filter((project: Project) => {
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter
    return matchesSearch && matchesStatus
  }) || []

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">대시보드</h1>
            <p className="text-gray-600 mt-1">AI 개발팀과 함께하는 프로젝트를 관리하세요</p>
          </div>
          <Link href="/projects/new">
            <Button size="lg">
              <Plus className="w-5 h-5 mr-2" />
              새 프로젝트
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">전체 프로젝트</CardTitle>
              <FileText className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.total_projects || 0}</div>
              <p className="text-xs text-gray-600">
                <span className="text-green-600">+{stats?.new_projects_this_month || 0}</span> 이번 달
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">진행중 프로젝트</CardTitle>
              <Activity className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.active_projects || 0}</div>
              <p className="text-xs text-gray-600">
                활발히 진행중
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">완료된 프로젝트</CardTitle>
              <CheckCircle className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.completed_projects || 0}</div>
              <p className="text-xs text-gray-600">
                성공적으로 완료
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">생성된 산출물</CardTitle>
              <Code className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.total_artifacts || 0}</div>
              <p className="text-xs text-gray-600">
                AI가 생성한 문서
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="프로젝트 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">모든 상태</option>
              <option value="DRAFT">초안</option>
              <option value="ACTIVE">진행중</option>
              <option value="COMPLETED">완료</option>
              <option value="ARCHIVED">보관됨</option>
            </select>
          </div>
        </div>

        {/* Projects Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">내 프로젝트</h2>
            <span className="text-sm text-gray-500">
              {filteredProjects.length}개 프로젝트
            </span>
          </div>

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
          ) : filteredProjects.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {searchQuery || statusFilter !== 'all' ? '검색 결과가 없습니다' : '프로젝트가 없습니다'}
                </h3>
                <p className="text-gray-600 mb-6">
                  {searchQuery || statusFilter !== 'all' 
                    ? '다른 검색어나 필터를 시도해보세요' 
                    : '첫 번째 프로젝트를 만들어 AI 개발팀과 함께 시작하세요'
                  }
                </p>
                {!searchQuery && statusFilter === 'all' && (
                  <Link href="/projects/new">
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      새 프로젝트 만들기
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project: Project) => (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <Card className="hover:shadow-lg transition-all duration-200 cursor-pointer group">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="group-hover:text-primary-600 transition-colors line-clamp-1">
                          {project.name}
                        </CardTitle>
                        <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(project.status)}`}>
                          {getStatusText(project.status)}
                        </span>
                      </div>
                      <CardDescription className="line-clamp-2">
                        {project.description || '설명이 없습니다.'}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Progress Bar */}
                        <div>
                          <div className="flex justify-between text-sm text-gray-600 mb-1">
                            <span>진행률</span>
                            <span>{project.progress || 0}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-primary-600 h-2 rounded-full transition-all"
                              style={{ width: `${project.progress || 0}%` }}
                            />
                          </div>
                        </div>

                        {/* Stats */}
                        <div className="flex justify-between text-sm text-gray-600">
                          <div className="flex items-center">
                            <FileText className="w-4 h-4 mr-1" />
                            <span>{project.artifacts_count || 0}개 산출물</span>
                          </div>
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            <span>{formatRelativeTime(project.updated_at)}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Usage Monitoring & Quick Actions */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>빠른 시작</CardTitle>
                <CardDescription>
                  자주 사용하는 기능들을 빠르게 접근하세요
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Link href="/projects/new">
                    <Button variant="outline" className="w-full h-20 flex-col">
                      <Plus className="h-6 w-6 mb-2" />
                      새 프로젝트
                    </Button>
                  </Link>
                  <Link href="/templates">
                    <Button variant="outline" className="w-full h-20 flex-col">
                      <FileText className="h-6 w-6 mb-2" />
                      템플릿 보기
                    </Button>
                  </Link>
                  <Link href="/help">
                    <Button variant="outline" className="w-full h-20 flex-col">
                      <Users className="h-6 w-6 mb-2" />
                      도움말
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
          <div>
            <UsageMeter showDetails={true} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}