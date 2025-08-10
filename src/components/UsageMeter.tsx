'use client'

import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { 
  AlertTriangle, 
  DollarSign, 
  TrendingUp, 
  Info,
  Zap,
  Shield
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface UsageStats {
  monthly_usage: number
  monthly_limit: number
  monthly_percentage: number
  daily_usage: number
  daily_limit: number
  daily_percentage: number
  remaining_monthly: number
  remaining_daily: number
  status: 'normal' | 'warning' | 'critical'
  message: string
  weekly_stats: Array<{
    date: string
    cost: number
  }>
}

interface UsageMeterProps {
  showDetails?: boolean
  className?: string
}

export function UsageMeter({ showDetails = false, className }: UsageMeterProps) {
  const { data: usage, isLoading } = useQuery({
    queryKey: ['usage-stats'],
    queryFn: async () => {
      const response = await fetch('/api/usage/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      return response.json()
    },
    refetchInterval: 30000, // 30초마다 갱신
  })

  if (isLoading) {
    return (
      <Card className={cn("animate-pulse", className)}>
        <CardContent className="p-4">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-2 bg-gray-200 rounded w-full"></div>
        </CardContent>
      </Card>
    )
  }

  if (!usage) return null

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical':
        return 'text-red-600 bg-red-50 border-red-200'
      case 'warning':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      default:
        return 'text-green-600 bg-green-50 border-green-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'critical':
        return <AlertTriangle className="h-4 w-4" />
      case 'warning':
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <Shield className="h-4 w-4" />
    }
  }

  const getProgressColor = (percentage: number) => {
    if (percentage >= 95) return 'bg-red-500'
    if (percentage >= 80) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  if (!showDetails) {
    // 간단한 미터 (헤더용)
    return (
      <div className={cn("flex items-center space-x-2", className)}>
        <DollarSign className="h-4 w-4 text-gray-600" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
            <span>API 사용량</span>
            <span>{usage.monthly_usage}원 / {usage.monthly_limit}원</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${getProgressColor(usage.monthly_percentage)}`}
              style={{ width: `${Math.min(usage.monthly_percentage, 100)}%` }}
            />
          </div>
        </div>
        {usage.status !== 'normal' && (
          <div className={`p-1 rounded-full ${getStatusColor(usage.status)}`}>
            {getStatusIcon(usage.status)}
          </div>
        )}
      </div>
    )
  }

  // 상세 사용량 카드
  return (
    <Card className={cn("", className)}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Zap className="h-5 w-5" />
            <span>API 사용량 모니터링</span>
          </div>
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(usage.status)}`}>
            {getStatusIcon(usage.status)}
            <span className="ml-1">
              {usage.status === 'critical' ? '위험' :
               usage.status === 'warning' ? '주의' : '정상'}
            </span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 상태 메시지 */}
        <div className={`p-3 rounded-lg border ${getStatusColor(usage.status)}`}>
          <div className="flex items-center space-x-2">
            {getStatusIcon(usage.status)}
            <span className="text-sm font-medium">{usage.message}</span>
          </div>
        </div>

        {/* 월간 사용량 */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">월간 사용량</span>
            <span className="text-sm text-gray-600">
              {usage.monthly_usage}원 / {usage.monthly_limit}원 ({usage.monthly_percentage}%)
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all ${getProgressColor(usage.monthly_percentage)}`}
              style={{ width: `${Math.min(usage.monthly_percentage, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>0원</span>
            <span>{usage.monthly_limit}원</span>
          </div>
        </div>

        {/* 일일 사용량 */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">오늘 사용량</span>
            <span className="text-sm text-gray-600">
              {usage.daily_usage}원 / {usage.daily_limit}원 ({usage.daily_percentage}%)
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${getProgressColor(usage.daily_percentage)}`}
              style={{ width: `${Math.min(usage.daily_percentage, 100)}%` }}
            />
          </div>
        </div>

        {/* 잔여 사용량 */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-lg font-bold text-blue-600">
              {usage.remaining_monthly}원
            </div>
            <div className="text-xs text-blue-600">월간 잔여</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-lg font-bold text-green-600">
              {usage.remaining_daily}원
            </div>
            <div className="text-xs text-green-600">오늘 잔여</div>
          </div>
        </div>

        {/* 주간 사용량 차트 (간단한 바 차트) */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">최근 7일 사용량</h4>
          <div className="flex items-end space-x-1 h-20">
            {usage.weekly_stats.map((stat, index) => {
              const maxCost = Math.max(...usage.weekly_stats.map(s => s.cost))
              const height = maxCost > 0 ? (stat.cost / maxCost) * 100 : 0
              
              return (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div
                    className="w-full bg-primary-500 rounded-t"
                    style={{ height: `${height}%`, minHeight: stat.cost > 0 ? '4px' : '0px' }}
                    title={`${stat.date}: ${stat.cost}원`}
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    {new Date(stat.date).getDate()}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* 도움말 */}
        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="flex items-start space-x-2">
            <Info className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-gray-600">
              <p className="mb-1">
                <strong>월간 한도:</strong> {usage.monthly_limit}원 (OpenAI API 사용료)
              </p>
              <p className="mb-1">
                <strong>일일 한도:</strong> {usage.daily_limit}원 (과도한 사용 방지)
              </p>
              <p>
                한도 초과 시 AI 협업 기능이 일시적으로 제한됩니다.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}