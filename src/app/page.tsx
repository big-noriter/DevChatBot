'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { 
  Users, 
  FileText, 
  Code, 
  Zap, 
  Brain, 
  Rocket,
  CheckCircle,
  ArrowRight,
  Star,
  MessageSquare
} from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Brain className="h-8 w-8 text-primary-600" />
            <span className="text-xl font-bold text-gray-900">AI Dev Orchestrator</span>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/auth/login">
              <Button variant="ghost">로그인</Button>
            </Link>
            <Link href="/auth/register">
              <Button>시작하기</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 text-balance">
              AI 개발팀과 함께하는
              <span className="text-primary-600 block">아이디어 실현</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 text-balance max-w-2xl mx-auto">
              창업자의 아이디어를 10개 역할의 AI 전문가가 완전한 개발 프로젝트로 변환합니다.
              PRD부터 투자제안서까지, 모든 것을 자동으로 생성하세요.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/register">
                <Button size="lg" className="text-lg px-8 py-4">
                  무료로 시작하기
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="#demo">
                <Button variant="outline" size="lg" className="text-lg px-8 py-4">
                  데모 보기
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              왜 AI Dev Orchestrator인가?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              전문 개발팀 없이도 완전한 프로젝트 문서와 MVP를 빠르게 생성할 수 있습니다.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <Users className="h-12 w-12 text-primary-600 mx-auto mb-4" />
                <CardTitle>10개 역할 AI 팀</CardTitle>
                <CardDescription>
                  PM, 백엔드, 프론트엔드, 시스템관리자, 데이터전문가, 마케팅, 투자, 디자이너, 법률, 소비자분석 전문가
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <FileText className="h-12 w-12 text-primary-600 mx-auto mb-4" />
                <CardTitle>자동 문서 생성</CardTitle>
                <CardDescription>
                  PRD, SRS, ERD, API 명세서, 와이어프레임, 정책문서, 사업계획서, 투자제안서까지 10개 산출물
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <Code className="h-12 w-12 text-primary-600 mx-auto mb-4" />
                <CardTitle>즉시 실행 가능</CardTitle>
                <CardDescription>
                  생성된 코드를 바로 테스트하고 배포할 수 있는 통합 개발 환경 제공
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          {/* Process Steps */}
          <div className="max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-center mb-12">간단한 3단계 프로세스</h3>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageSquare className="h-8 w-8 text-primary-600" />
                </div>
                <h4 className="text-lg font-semibold mb-2">1. 아이디어 입력</h4>
                <p className="text-gray-600">당신의 비즈니스 아이디어를 자연어로 설명하세요</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="h-8 w-8 text-primary-600" />
                </div>
                <h4 className="text-lg font-semibold mb-2">2. AI 팀 협업</h4>
                <p className="text-gray-600">10개 역할의 AI 전문가가 실시간으로 협업합니다</p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Rocket className="h-8 w-8 text-primary-600" />
                </div>
                <h4 className="text-lg font-semibold mb-2">3. 완성된 프로젝트</h4>
                <p className="text-gray-600">모든 문서와 코드가 준비된 완전한 프로젝트</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="container mx-auto">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">
              이런 분들에게 완벽합니다
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <CheckCircle className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">스타트업 창업자</h4>
                    <p className="text-gray-600">기술 지식 없이도 완전한 개발 계획 수립</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <CheckCircle className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">개발팀 리더</h4>
                    <p className="text-gray-600">체계적인 요구사항 정의와 문서화 자동화</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <CheckCircle className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">투자자</h4>
                    <p className="text-gray-600">투자 대상의 기술적 타당성 빠른 검증</p>
                  </div>
                </div>
              </div>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <CheckCircle className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">기업 혁신팀</h4>
                    <p className="text-gray-600">신규 사업 아이디어의 구체화와 실행 계획</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <CheckCircle className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">프리랜서</h4>
                    <p className="text-gray-600">클라이언트 제안서 작성 시간 단축</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <CheckCircle className="h-6 w-6 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">학생/연구자</h4>
                    <p className="text-gray-600">아이디어 검증과 프로토타입 개발</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">
            사용자 후기
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className="p-6">
              <CardContent className="pt-0">
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-600 mb-4">
                  "기술 지식이 전혀 없었는데도 완전한 개발 계획서를 받을 수 있었어요. 투자 유치에 큰 도움이 되었습니다."
                </p>
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gray-300 rounded-full mr-3"></div>
                  <div>
                    <p className="font-semibold">김창업</p>
                    <p className="text-sm text-gray-500">스타트업 CEO</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="p-6">
              <CardContent className="pt-0">
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-600 mb-4">
                  "문서 작성에 걸리던 시간을 90% 단축했습니다. 이제 개발에만 집중할 수 있어요."
                </p>
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gray-300 rounded-full mr-3"></div>
                  <div>
                    <p className="font-semibold">박개발</p>
                    <p className="text-sm text-gray-500">개발팀 리더</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="p-6">
              <CardContent className="pt-0">
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-600 mb-4">
                  "투자 검토 시간이 대폭 줄어들었습니다. 기술적 타당성을 빠르게 파악할 수 있어요."
                </p>
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gray-300 rounded-full mr-3"></div>
                  <div>
                    <p className="font-semibold">이투자</p>
                    <p className="text-sm text-gray-500">VC 파트너</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-primary-600">
        <div className="container mx-auto text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              지금 시작해보세요
            </h2>
            <p className="text-xl text-primary-100 mb-8">
              무료로 첫 번째 프로젝트를 생성하고 AI 개발팀의 놀라운 능력을 경험해보세요.
            </p>
            <Link href="/auth/register">
              <Button size="lg" variant="secondary" className="text-lg px-8 py-4">
                무료 계정 만들기
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <p className="text-sm text-primary-200 mt-4">
              신용카드 불필요 • 언제든 취소 가능
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Brain className="h-6 w-6" />
                <span className="text-lg font-bold">AI Dev Orchestrator</span>
              </div>
              <p className="text-gray-400">
                AI와 함께하는 스마트한 개발 프로젝트 관리
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">제품</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="#" className="hover:text-white">기능</Link></li>
                <li><Link href="#" className="hover:text-white">가격</Link></li>
                <li><Link href="#" className="hover:text-white">API</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">지원</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="#" className="hover:text-white">도움말</Link></li>
                <li><Link href="#" className="hover:text-white">문의하기</Link></li>
                <li><Link href="#" className="hover:text-white">상태</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">회사</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="#" className="hover:text-white">소개</Link></li>
                <li><Link href="#" className="hover:text-white">블로그</Link></li>
                <li><Link href="#" className="hover:text-white">채용</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 AI Dev Orchestrator. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}