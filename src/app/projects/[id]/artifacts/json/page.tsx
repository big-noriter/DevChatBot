'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { tomorrow } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { 
  ArrowLeft, 
  Download, 
  Copy, 
  Check, 
  Code, 
  FileText,
  Maximize2,
  Minimize2,
  Search,
  Filter
} from 'lucide-react'

export default function ProjectJsonPage() {
  const params = useParams()
  const projectId = params.id as string
  const [copied, setCopied] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const { data: project, isLoading } = useQuery({
    queryKey: ['project-json', projectId],
    queryFn: async () => {
      const response = await fetch(`/api/projects/${projectId}/json`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      return response.json()
    }
  })

  const handleCopy = async () => {
    if (!project) return
    
    const jsonString = JSON.stringify(project, null, 2)
    await navigator.clipboard.writeText(jsonString)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    if (!project) return
    
    const jsonString = JSON.stringify(project, null, 2)
    const blob = new Blob([jsonString], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `project_${projectId}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const filteredJson = project ? (() => {
    if (!searchQuery) return project
    
    const filterObject = (obj: any, query: string): any => {
      if (typeof obj !== 'object' || obj === null) {
        return String(obj).toLowerCase().includes(query.toLowerCase()) ? obj : null
      }
      
      if (Array.isArray(obj)) {
        const filtered = obj.map(item => filterObject(item, query)).filter(item => item !== null)
        return filtered.length > 0 ? filtered : null
      }
      
      const filtered: any = {}
      let hasMatch = false
      
      for (const [key, value] of Object.entries(obj)) {
        if (key.toLowerCase().includes(query.toLowerCase())) {
          filtered[key] = value
          hasMatch = true
        } else {
          const filteredValue = filterObject(value, query)
          if (filteredValue !== null) {
            filtered[key] = filteredValue
            hasMatch = true
          }
        }
      }
      
      return hasMatch ? filtered : null
    }
    
    return filterObject(project, searchQuery) || {}
  })() : null

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </DashboardLayout>
    )
  }

  const containerClass = isFullscreen 
    ? "fixed inset-0 z-50 bg-white" 
    : "max-w-7xl mx-auto space-y-6"

  return (
    <div className={isFullscreen ? "" : "min-h-screen"}>
      {!isFullscreen && <DashboardLayout>
        <div className={containerClass}>
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href={`/projects/${projectId}/artifacts`}>
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">프로젝트 JSON</h1>
                <p className="text-gray-600 mt-1">전체 프로젝트 데이터 구조</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="JSON 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <Button variant="outline" onClick={handleCopy}>
                {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                {copied ? '복사됨' : '복사'}
              </Button>
              <Button variant="outline" onClick={handleDownload}>
                <Download className="w-4 h-4 mr-2" />
                다운로드
              </Button>
              <Button variant="outline" onClick={() => setIsFullscreen(true)}>
                <Maximize2 className="w-4 h-4 mr-2" />
                전체화면
              </Button>
            </div>
          </div>

          {/* JSON Content */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Code className="h-5 w-5 mr-2" />
                project.json
                {searchQuery && (
                  <span className="ml-2 text-sm font-normal text-gray-600">
                    ('{searchQuery}' 검색 결과)
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-h-[800px] overflow-auto">
                <SyntaxHighlighter
                  language="json"
                  style={tomorrow}
                  customStyle={{
                    margin: 0,
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem'
                  }}
                  showLineNumbers
                >
                  {JSON.stringify(filteredJson, null, 2)}
                </SyntaxHighlighter>
              </div>
            </CardContent>
          </Card>

          {/* JSON Structure Info */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">메타데이터</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">프로젝트 ID:</span>
                    <span className="font-mono">{project?.meta?.project_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">버전:</span>
                    <span className="font-mono">{project?.meta?.version}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">생성일:</span>
                    <span className="font-mono">{project?.meta?.created_at}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">수정일:</span>
                    <span className="font-mono">{project?.meta?.updated_at}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">기술 스택</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">프론트엔드:</span>
                    <span className="font-mono">{project?.meta?.stack?.frontend}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">백엔드:</span>
                    <span className="font-mono">{project?.meta?.stack?.backend}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">데이터베이스:</span>
                    <span className="font-mono">{project?.meta?.stack?.db}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">실시간:</span>
                    <span className="font-mono">{project?.meta?.stack?.realtime}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">구조 정보</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">기능 수:</span>
                    <span className="font-mono">{project?.features?.length || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">페이지 수:</span>
                    <span className="font-mono">{project?.pages?.length || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">API 엔드포인트:</span>
                    <span className="font-mono">
                      {Object.values(project?.api || {}).reduce((acc: number, endpoints: any) => 
                        acc + (Array.isArray(endpoints) ? endpoints.length : 0), 0
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">DB 엔티티:</span>
                    <span className="font-mono">{project?.db?.entities?.length || 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>}

      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col">
          {/* Fullscreen Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-bold text-gray-900">프로젝트 JSON - 전체화면</h1>
              {searchQuery && (
                <span className="text-sm text-gray-600">
                  ('{searchQuery}' 검색 결과)
                </span>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="JSON 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <Button variant="outline" onClick={handleCopy}>
                {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                {copied ? '복사됨' : '복사'}
              </Button>
              <Button variant="outline" onClick={handleDownload}>
                <Download className="w-4 h-4 mr-2" />
                다운로드
              </Button>
              <Button variant="outline" onClick={() => setIsFullscreen(false)}>
                <Minimize2 className="w-4 h-4 mr-2" />
                축소
              </Button>
            </div>
          </div>

          {/* Fullscreen Content */}
          <div className="flex-1 overflow-auto p-4">
            <SyntaxHighlighter
              language="json"
              style={tomorrow}
              customStyle={{
                margin: 0,
                borderRadius: '0.5rem',
                fontSize: '0.875rem',
                height: '100%'
              }}
              showLineNumbers
            >
              {JSON.stringify(filteredJson, null, 2)}
            </SyntaxHighlighter>
          </div>
        </div>
      )}
    </div>
  )
}