import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AI 개발팀 오케스트레이터',
  description: '창업자의 아이디어를 완전한 개발 프로젝트로 변환하는 AI 협업 플랫폼',
  keywords: ['AI', '개발', '창업', '협업', '자동화'],
  authors: [{ name: 'AI Dev Orchestrator Team' }],
  viewport: 'width=device-width, initial-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}