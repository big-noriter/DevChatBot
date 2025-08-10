'use client'

import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { 
  Users, 
  FolderOpen, 
  FileText, 
  Activity, 
  TrendingUp, 
  AlertTriangle,
  Server,
  Database,
  Clock,
  CheckCircle,
  XCircle,
  BarChart3
} from 'lucide-react'
import { formatRelativeTime } from '@/lib/utils'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

interface AdminStats {
  total_users: number
  active_users: number
  total_projects: number
  active_projects: number
  total_artifacts: number
  total_collaborations: number
  system_health: {
    api_status: 'healthy' | 'warning' | 'error'
    database_status: 'healthy' | 'warning' | 'error'
    ai_service_status: 'healthy' | 'warning' | 'error'
    last_check: string
  }
  recent_activity: Array<{
    id: string
    type: 'user_registered' | 'project_created' | 'collaboration_started' | 'artifact_generated'
    user_email: string
    description: string
    created_at: string
  }>
  usage_stats: Array<{
    date: string
    users: number
    projects: number
    collaborations: number
  }>
}

export default function AdminPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const response = await fetch('/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      if (!response.ok) {
        throw new Error('관리자 권한이 필요합니다.')
      }
      return response.json()
    },
    refetchInterval: 30000, // 30초마다 갱신
  })

  const { data: users } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => {
      const response = await fetch('/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      return response.json()
    }
  })

  const { data: projects } = useQuery({
    queryKey: ['admin-projects'],
    queryFn: async () => {
      const response = await fetch('/api/admin/projects', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      return response.json()
    }
  })

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    )
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return <Clock className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'text-green-700 bg-green-100'
      case 'warning':
        return 'text-yellow-700 bg-yellow-100'
      case 'error':
        return 'text-red-700 bg-red-100'
      default:
        return 'text-gray-700 bg-gray-100'
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">관리자 대시보드</h1>
          <p className="text-gray-600 mt-1">시스템 현황과 사용자 활동을 모니터링하세요</p>
        </div>

        {/* System Health */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Server className="h-5 w-5 mr-2" />
              시스템 상태
            </CardTitle>
            <CardDescription>
              마지막 확인: {stats?.system_health?.last_check ? formatRelativeTime(stats.system_health.last_check) : '확인 중...'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(stats?.system_health?.api_status)}
                  <div>
                    <p className="font-medium">API 서버</p>
                    <p className="text-sm text-gray-600">REST API 상태</p>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(stats?.system_health?.api_status)}`}>
                  {stats?.system_health?.api_status === 'healthy' ? '정상' :
                   stats?.system_health?.api_status === 'warning' ? '주의' : '오류'}
                </span>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(stats?.system_health?.database_status)}
                  <div>
                    <p className="font-medium">데이터베이스</p>
                    <p className="text-sm text-gray-600">DB 연결 상태</p>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(stats?.system_health?.database_status)}`}>
                  {stats?.system_health?.database_status === 'healthy' ? '정상' :
                   stats?.system_health?.database_status === 'warning' ? '주의' : '오류'}
                </span>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  {getStatusIcon(stats?.system_health?.ai_service_status)}
                  <div>
                    <p className="font-medium">AI 서비스</p>
                    <p className="text-sm text-gray-600">OpenAI API 상태</p>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(stats?.system_health?.ai_service_status)}`}>
                  {stats?.system_health?.ai_service_status === 'healthy' ? '정상' :
                   stats?.system_health?.ai_service_status === 'warning' ? '주의' : '오류'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">전체 사용자</CardTitle>
              <Users className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.total_users || 0}</div>
              <p className="text-xs text-gray-600">
                활성 사용자: {stats?.active_users || 0}명
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">전체 프로젝트</CardTitle>
              <FolderOpen className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.total_projects || 0}</div>
              <p className="text-xs text-gray-600">
                진행중: {stats?.active_projects || 0}개
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">생성된 산출물</CardTitle>
              <FileText className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.total_artifacts || 0}</div>
              <p className="text-xs text-gray-600">
                AI가 생성한 문서
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">AI 협업 세션</CardTitle>
              <Activity className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.total_collaborations || 0}</div>
              <p className="text-xs text-gray-600">
                완료된 협업
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>사용량 추이</CardTitle>
              <CardDescription>최근 7일간 사용자 활동</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats?.usage_stats || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="users" stroke="#2563eb" name="사용자" />
                    <Line type="monotone" dataKey="projects" stroke="#10b981" name="프로젝트" />
                    <Line type="monotone" dataKey="collaborations" stroke="#f59e0b" name="협업" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>프로젝트 상태 분포</CardTitle>
              <CardDescription>프로젝트 상태별 현황</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { name: '초안', count: projects?.status_distribution?.DRAFT || 0 },
                    { name: '진행중', count: projects?.status_distribution?.ACTIVE || 0 },
                    { name: '완료', count: projects?.status_distribution?.COMPLETED || 0 },
                    { name: '보관됨', count: projects?.status_distribution?.ARCHIVED || 0 },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#2563eb" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity & User Management */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>최근 활동</CardTitle>
              <CardDescription>시스템에서 발생한 최근 활동들</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {stats?.recent_activity?.map((activity: any) => (
                  <div key={activity.id} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-primary-600 rounded-full mt-2 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">{activity.description}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-xs text-gray-500">{activity.user_email}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">
                          {formatRelativeTime(activity.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                )) || (
                  <p className="text-sm text-gray-500 text-center py-8">
                    최근 활동이 없습니다.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>사용자 관리</CardTitle>
              <CardDescription>최근 가입한 사용자들</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {users?.recent_users?.map((user: any) => (
                  <div key={user.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                        <Users className="h-4 w-4 text-primary-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        {formatRelativeTime(user.created_at)}
                      </p>
                      <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                        user.role === 'ADMIN' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {user.role === 'ADMIN' ? '관리자' : '사용자'}
                      </span>
                    </div>
                  </div>
                )) || (
                  <p className="text-sm text-gray-500 text-center py-8">
                    사용자 정보를 불러오는 중...
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>관리 작업</CardTitle>
            <CardDescription>시스템 관리를 위한 빠른 작업들</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
                <Database className="h-6 w-6 text-gray-600 mb-2" />
                <h4 className="font-medium">데이터베이스 백업</h4>
                <p className="text-sm text-gray-600">시스템 데이터 백업</p>
              </button>
              
              <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
                <Users className="h-6 w-6 text-gray-600 mb-2" />
                <h4 className="font-medium">사용자 관리</h4>
                <p className="text-sm text-gray-600">사용자 권한 설정</p>
              </button>
              
              <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
                <BarChart3 className="h-6 w-6 text-gray-600 mb-2" />
                <h4 className="font-medium">상세 분석</h4>
                <p className="text-sm text-gray-600">사용량 상세 분석</p>
              </button>
              
              <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
                <Server className="h-6 w-6 text-gray-600 mb-2" />
                <h4 className="font-medium">시스템 설정</h4>
                <p className="text-sm text-gray-600">서버 설정 관리</p>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}