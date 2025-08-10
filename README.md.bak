# 🤖 AI 개발팀 오케스트레이터

> 창업자의 아이디어를 10개 역할의 AI 전문가가 완전한 개발 프로젝트로 변환하는 플랫폼

[![Deploy Status](https://img.shields.io/badge/Deploy-Live-brightgreen)](https://ai-dev-orchestrator.vercel.app)
[![API Status](https://img.shields.io/badge/API-Online-blue)](https://ai-dev-orchestrator-api.onrender.com/docs)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 🌐 라이브 데모

- **메인 사이트**: https://ai-dev-orchestrator.vercel.app
- **API 문서**: https://ai-dev-orchestrator-api.onrender.com/docs
- **헬스체크**: https://ai-dev-orchestrator-api.onrender.com/health

## 🚀 주요 기능

### 🤖 AI 개발팀 (10개 역할)

- **PM (프로젝트 매니저)**: 요구사항 분석 및 우선순위 설정
- **BE (백엔드 개발자)**: 서버 아키텍처 및 API 설계
- **FE (프론트엔드 개발자)**: UI/UX 및 사용자 인터페이스 설계
- **OPS (시스템 관리자)**: 인프라 및 배포 환경 설계
- **DATA (데이터 전문가)**: 데이터베이스 및 분석 시스템 설계
- **MKT (마케팅 전문가)**: 시장 분석 및 마케팅 전략
- **INV (투자 전문가)**: 투자 유치 및 재무 계획
- **DES (디자이너)**: UI/UX 디자인 및 브랜딩
- **LEGAL (법률 전문가)**: 법적 검토 및 정책 수립
- **CA (소비자 분석가)**: 사용자 리서치 및 니즈 분석

### 📋 자동 생성 산출물

1. **PRD** - 제품 요구사항 문서
2. **SRS** - 소프트웨어 요구사항 명세서
3. **FSD** - 기능 명세서
4. **ERD** - 데이터베이스 설계
5. **API** - API 명세서 (OpenAPI 3.1)
6. **WF** - 와이어프레임
7. **POLICY** - 정책 문서 (이용약관, 개인정보처리방침)
8. **BIZ** - 사업 계획서
9. **INV** - 투자 제안서
10. **UI** - UI 설계서

### 🔧 핵심 기능

- **실시간 AI 협업**: 10개 역할의 AI가 순차적으로 협업
- **산출물 관리**: JSON + Markdown 형식으로 동시 저장
- **버전 관리**: 모든 문서의 변경 이력 추적
- **코드 실행**: 생성된 코드를 바로 테스트
- **배포 모니터링**: Replit 환경에서 즉시 배포
- **관리자 대시보드**: 시스템 현황 및 사용자 관리

## 🛠️ 기술 스택

### Frontend

- **Next.js 14** - React 기반 풀스택 프레임워크
- **TypeScript** - 타입 안전성
- **Tailwind CSS** - 유틸리티 기반 CSS 프레임워크
- **React Query** - 서버 상태 관리
- **Socket.IO Client** - 실시간 통신

### Backend

- **FastAPI** - 고성능 Python 웹 프레임워크
- **SQLAlchemy** - ORM
- **Alembic** - 데이터베이스 마이그레이션
- **Socket.IO** - 실시간 통신
- **OpenAI API** - AI 협업 엔진

### Database

- **SQLite** (개발) - 빠른 개발 및 테스트
- **PostgreSQL** (프로덕션) - 확장 가능한 관계형 데이터베이스

### Deployment

- **Replit** - 클라우드 개발 환경
- **Docker** - 컨테이너화
- **Vercel/Railway** - 대안 배포 옵션

## 🚀 빠른 시작

### 1. 프로젝트 클론

```bash
git clone <repository-url>
cd ai-dev-orchestrator
```

### 2. 의존성 설치

```bash
# 프론트엔드 의존성
npm install

# 백엔드 의존성 (별도 터미널)
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\\Scripts\\activate
pip install -r requirements.txt
```

### 3. 환경 변수 설정

```bash
# .env.local 파일 생성
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=http://localhost:8000
OPENAI_API_KEY=your_openai_api_key
SECRET_KEY=your_secret_key
DATABASE_URL=sqlite:///./database/sqlite/app.db
```

### 4. 데이터베이스 초기화

```bash
cd backend
alembic upgrade head
```

### 5. 개발 서버 실행

```bash
# 프론트엔드 (터미널 1)
npm run dev

# 백엔드 (터미널 2)
cd backend
uvicorn app.main:app --reload --port 8000
```

### 6. 브라우저에서 확인

- 프론트엔드: http://localhost:3000
- 백엔드 API: http://localhost:8000
- API 문서: http://localhost:8000/docs

## 📁 프로젝트 구조

```
ai-dev-orchestrator/
├── src/                          # Next.js 프론트엔드
│   ├── app/                      # App Router 페이지
│   │   ├── page.tsx             # 랜딩 페이지
│   │   ├── auth/                # 인증 페이지
│   │   ├── dashboard/           # 대시보드
│   │   ├── projects/            # 프로젝트 관리
│   │   └── admin/               # 관리자 페이지
│   ├── components/              # 재사용 컴포넌트
│   │   ├── ui/                  # UI 컴포넌트
│   │   └── layout/              # 레이아웃 컴포넌트
│   ├── contexts/                # React Context
│   └── lib/                     # 유틸리티 함수
├── backend/                     # FastAPI 백엔드
│   ├── app/
│   │   ├── api/                 # API 라우터
│   │   ├── core/                # 핵심 설정
│   │   ├── models/              # 데이터베이스 모델
│   │   ├── services/            # 비즈니스 로직
│   │   └── utils/               # 유틸리티
│   └── alembic/                 # 데이터베이스 마이그레이션
├── artifacts/                   # 생성된 산출물
├── database/                    # 데이터베이스 파일
└── project.json                 # 프로젝트 메타데이터
```

## 🔐 보안 기능

- **JWT 토큰 인증**: 안전한 사용자 인증
- **권한 기반 접근 제어**: OWNER/MEMBER/VIEWER/ADMIN 역할
- **입력 검증**: Zod/Pydantic 스키마 검증
- **레이트 리밋**: API 호출 제한
- **CORS 정책**: 크로스 오리진 요청 제어
- **감사 로그**: 모든 중요 작업 기록
- **데이터 암호화**: 민감 정보 보호

## 📊 주요 페이지

### 🏠 랜딩 페이지 (`/`)

- 서비스 소개 및 주요 기능 안내
- 사용자 후기 및 가격 정보
- 회원가입/로그인 링크

### 🔐 인증 페이지 (`/auth`)

- **로그인** (`/auth/login`): 이메일/비밀번호 로그인
- **회원가입** (`/auth/register`): 계정 생성 및 약관 동의

### 📊 대시보드 (`/dashboard`)

- 프로젝트 현황 및 통계
- 최근 활동 및 빠른 액션
- 프로젝트 검색 및 필터링

### 📁 프로젝트 관리 (`/projects`)

- **새 프로젝트** (`/projects/new`): 아이디어 입력 및 프로젝트 생성
- **AI 협업** (`/projects/:id/collaboration`): 실시간 AI 팀 협업
- **산출물 관리** (`/projects/:id/artifacts`): 생성된 문서 조회/편집
- **JSON 뷰어** (`/projects/:id/artifacts/json`): 전체 프로젝트 데이터

### 👨‍💼 관리자 페이지 (`/admin`)

- 시스템 상태 모니터링
- 사용자 및 프로젝트 관리
- 사용량 통계 및 분석

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다. 자세한 내용은 `LICENSE` 파일을 참조하세요.

## 📞 지원

- 📧 이메일: support@aidev-orchestrator.com
- 📖 문서: [Documentation](https://docs.aidev-orchestrator.com)
- 🐛 버그 리포트: [GitHub Issues](https://github.com/your-repo/issues)

## 🎯 로드맵

- [ ] 다국어 지원 (영어, 일본어, 중국어)
- [ ] 팀 협업 기능 (멀티 사용자)
- [ ] 커스텀 AI 역할 추가
- [ ] 외부 API 연동 (GitHub, Slack)
- [ ] 모바일 앱 개발
- [ ] 엔터프라이즈 기능

---

**AI 개발팀 오케스트레이터**로 당신의 아이디어를 현실로 만들어보세요! 🚀
