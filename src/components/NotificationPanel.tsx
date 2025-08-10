'use client'

import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { 
  Bell, 
  X, 
  CheckCircle, 
  AlertTriangle, 
  Info, 
  Clock,
  FileText,
  Users,
  Zap
} from 'lucide-react'
import { formatRelativeTime, cn } from '@/lib/utils'

interface Notification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  message: string
  read: boolean
  created_at: string
  metadata?: {
    project_id?: string
    artifact_id?: string
    user_id?: string
  }
}

interface NotificationPanelProps {
  className?: string
}

export function NotificationPanel({ className }: NotificationPanelProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])

  const { data: notificationData, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const response = await fetch('/api/notifications', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      return response.json()
    },
    refetchInterval: 30000, // 30초마다 갱신
  })

  useEffect(() => {
    if (notificationData?.notifications) {
      setNotifications(notificationData.notifications)
    }
  }, [notificationData])

  const unreadCount = notifications.filter(n => !n.read).length

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      default:
        return <Info className="h-4 w-4 text-blue-500" />
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'border-l-green-500 bg-green-50'
      case 'warning':
        return 'border-l-yellow-500 bg-yellow-50'
      case 'error':
        return 'border-l-red-500 bg-red-50'
      default:
        return 'border-l-blue-500 bg-blue-50'
    }
  }

  const markAsRead = async (notificationId: string) => {
    try {
      await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      )
    } catch (error) {
      console.error('Failed to mark notification as read:', error)
    }
  }

  const markAllAsRead = async () => {
    try {
      await fetch('/api/notifications/mark-all-read', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error)
    }
  }

  const clearNotification = (notificationId: string) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId))
  }

  // 실시간 알림을 위한 WebSocket 연결 (선택사항)
  useEffect(() => {
    // WebSocket 연결 로직
    // const ws = new WebSocket('ws://localhost:8000/ws/notifications')
    // ws.onmessage = (event) => {
    //   const newNotification = JSON.parse(event.data)
    //   setNotifications(prev => [newNotification, ...prev])
    // }
    // return () => ws.close()
  }, [])

  return (
    <div className={cn("relative", className)}>
      {/* 알림 버튼 */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </Button>

      {/* 알림 패널 */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 z-50">
          <Card className="shadow-lg border">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">알림</CardTitle>
                <div className="flex items-center space-x-2">
                  {unreadCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={markAllAsRead}
                      className="text-xs"
                    >
                      모두 읽음
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsOpen(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    <Bell className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                    <p>새로운 알림이 없습니다</p>
                  </div>
                ) : (
                  <div className="divide-y">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={cn(
                          "p-4 border-l-4 hover:bg-gray-50 transition-colors",
                          getNotificationColor(notification.type),
                          !notification.read && "bg-opacity-100",
                          notification.read && "bg-opacity-30"
                        )}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-3 flex-1">
                            {getNotificationIcon(notification.type)}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-2">
                                <h4 className={cn(
                                  "text-sm font-medium",
                                  !notification.read && "font-semibold"
                                )}>
                                  {notification.title}
                                </h4>
                                {!notification.read && (
                                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                                )}
                              </div>
                              <p className="text-sm text-gray-600 mt-1">
                                {notification.message}
                              </p>
                              <div className="flex items-center space-x-2 mt-2">
                                <Clock className="h-3 w-3 text-gray-400" />
                                <span className="text-xs text-gray-500">
                                  {formatRelativeTime(notification.created_at)}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-1 ml-2">
                            {!notification.read && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => markAsRead(notification.id)}
                                className="h-6 w-6 p-0"
                              >
                                <CheckCircle className="h-3 w-3" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => clearNotification(notification.id)}
                              className="h-6 w-6 p-0"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              {notifications.length > 0 && (
                <div className="p-3 border-t bg-gray-50">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-xs"
                    onClick={() => {
                      // 모든 알림 페이지로 이동
                      setIsOpen(false)
                    }}
                  >
                    모든 알림 보기
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

// 알림 생성 유틸리티 함수들
export const createNotification = {
  success: (title: string, message: string, metadata?: any) => ({
    type: 'success' as const,
    title,
    message,
    metadata
  }),
  
  warning: (title: string, message: string, metadata?: any) => ({
    type: 'warning' as const,
    title,
    message,
    metadata
  }),
  
  error: (title: string, message: string, metadata?: any) => ({
    type: 'error' as const,
    title,
    message,
    metadata
  }),
  
  info: (title: string, message: string, metadata?: any) => ({
    type: 'info' as const,
    title,
    message,
    metadata
  })
}

// 미리 정의된 알림 템플릿
export const notificationTemplates = {
  projectCreated: (projectName: string) => 
    createNotification.success(
      '프로젝트 생성 완료',
      `새 프로젝트 '${projectName}'가 성공적으로 생성되었습니다.`
    ),
    
  artifactGenerated: (artifactType: string, projectName: string) =>
    createNotification.success(
      '산출물 생성 완료',
      `${artifactType} 문서가 '${projectName}' 프로젝트에 생성되었습니다.`
    ),
    
  collaborationStarted: (projectName: string) =>
    createNotification.info(
      'AI 협업 시작',
      `'${projectName}' 프로젝트에서 AI 팀 협업이 시작되었습니다.`
    ),
    
  usageLimitWarning: (percentage: number) =>
    createNotification.warning(
      '사용량 한도 경고',
      `월간 API 사용량이 ${percentage}%에 도달했습니다. 사용량을 확인해주세요.`
    ),
    
  usageLimitExceeded: () =>
    createNotification.error(
      '사용량 한도 초과',
      'API 사용량 한도를 초과했습니다. AI 기능이 일시적으로 제한됩니다.'
    )
}