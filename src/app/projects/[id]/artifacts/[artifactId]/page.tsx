'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { tomorrow } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { 
  ArrowLeft, 
  Download, 
  Edit, 
  Eye, 
  Code, 
  FileText,
  Calendar,
  User,
  History,
  Share,
  Copy,
  Check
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

export default function ArtifactDetailPage() {
  const params = useParams()
  const projectId = params.id as string
  const artifactId = params.artifactId as string
  const [viewMode, setViewMode] = useState<'markdown' | 'json'>('markdown')
  const [copied, setCopied] = useState(false)

  const { data: artifact, isLoading } = useQuery({
    queryKey: ['artifact', projectId, artifactId],
    queryFn: async () => {
      const response = await fetch(`/api/projects/${projectId}/artifacts/${artifactId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      return response.json()
    }
  })

  const { data: versions } = useQuery({
    queryKey: ['artifact-versions', projectId, artifactId],
    queryFn: async () => {
      const response = await fetch(`/api/projects/${projectId}/artifacts/${artifactId}/versions`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      return response.json()
    }
  })

  const handleDownload = (format: 'json' | 'md') => {
    if (!artifact) return
    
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

  const handleCopy = async () => {
    if (!artifact) return
    
    const content = viewMode === 'json' 
      ? JSON.stringify(artifact.body_json, null, 2)
      : artifact.body_md
    
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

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

  if (!artifact) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">산출물을 찾을 수 없습니다</h3>
          <p className="text-gray-600 mb-6">요청하신 산출물이 존재하지 않거나 삭제되었습니다.</p>
          <Link href={`/projects/${projectId}/artifacts`}>
            <Button>산출물 목록으로 돌아가기</Button>
          </Link>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href={`/projects/${projectId}/artifacts`}>
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{artifact.title}</h1>
              <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                <div className="flex items-center">
                  <User className="w-4 h-4 mr-1" />
                  <span>AI 생성</span>
                </div>
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  <span>{formatRelativeTime(artifact.updated_at)}</span>
                </div>
                <div className="flex items-center">
                  <History className="w-4 h-4 mr-1" />
                  <span>v{artifact.version}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" onClick={handleCopy}>
              {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
              {copied ? '복사됨' : '복사'}
            </Button>
            <Button variant="outline" onClick={() => handleDownload('json')}>
              <Download className="w-4 h-4 mr-2" />
              JSON
            </Button>
            <Button variant="outline" onClick={() => handleDownload('md')}>
              <Download className="w-4 h-4 mr-2" />
              Markdown
            </Button>
            <Button variant="outline">
              <Share className="w-4 h-4 mr-2" />
              공유
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    {viewMode === 'markdown' ? (
                      <FileText className="h-5 w-5 mr-2" />
                    ) : (
                      <Code className="h-5 w-5 mr-2" />
                    )}
                    {viewMode === 'markdown' ? 'Markdown 보기' : 'JSON 보기'}
                  </CardTitle>
                  <div className="flex space-x-2">
                    <Button
                      variant={viewMode === 'markdown' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('markdown')}
                    >
                      <FileText className="w-4 h-4 mr-1" />
                      Markdown
                    </Button>
                    <Button
                      variant={viewMode === 'json' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('json')}
                    >
                      <Code className="w-4 h-4 mr-1" />
                      JSON
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="max-h-[800px] overflow-y-auto">
                  {viewMode === 'markdown' ? (
                    <div className="prose prose-sm max-w-none">
                      <ReactMarkdown
                        components={{
                          code({ node, inline, className, children, ...props }) {
                            const match = /language-(\w+)/.exec(className || '')
                            return !inline && match ? (
                              <SyntaxHighlighter
                                style={tomorrow}
                                language={match[1]}
                                PreTag="div"
                                {...props}
                              >
                                {String(children).replace(/\n$/, '')}
                              </SyntaxHighlighter>
                            ) : (
                              <code className={className} {...props}>
                                {children}
                              </code>
                            )
                          }
                        }}
                      >
                        {artifact.body_md || '내용이 없습니다.'}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <SyntaxHighlighter
                      language="json"
                      style={tomorrow}
                      customStyle={{
                        margin: 0,
                        borderRadius: '0.5rem',
                        fontSize: '0.875rem'
                      }}
                    >
                      {JSON.stringify(artifact.body_json, null, 2)}
                    </SyntaxHighlighter>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Artifact Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">산출물 정보</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">타입</label>
                  <p className="text-sm text-gray-900">{artifact.type}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">버전</label>
                  <p className="text-sm text-gray-900">v{artifact.version}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">생성일</label>
                  <p className="text-sm text-gray-900">
                    {new Date(artifact.created_at).toLocaleDateString('ko-KR')}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">수정일</label>
                  <p className="text-sm text-gray-900">
                    {new Date(artifact.updated_at).toLocaleDateString('ko-KR')}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Version History */}
            {versions && versions.length > 1 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">버전 히스토리</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {versions.slice(0, 5).map((version: any) => (
                      <div key={version.id} className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">v{version.version}</p>
                          <p className="text-xs text-gray-600">
                            {formatRelativeTime(version.created_at)}
                          </p>
                        </div>
                        {version.id === artifact.id ? (
                          <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded">
                            현재
                          </span>
                        ) : (
                          <Button variant="ghost" size="sm">
                            <Eye className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    ))}
                    {versions.length > 5 && (
                      <Button variant="ghost" size="sm" className="w-full">
                        더 보기
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">작업</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start">
                  <Edit className="w-4 h-4 mr-2" />
                  편집
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <History className="w-4 h-4 mr-2" />
                  버전 비교
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Share className="w-4 h-4 mr-2" />
                  공유 링크
                </Button>
              </CardContent>
            </Card>

            {/* Related Artifacts */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">관련 산출물</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Link href={`/projects/${projectId}/artifacts`} className="block">
                    <Button variant="ghost" size="sm" className="w-full justify-start">
                      <FileText className="w-4 h-4 mr-2" />
                      모든 산출물 보기
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}