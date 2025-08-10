# 🚀 AI 개발팀 오케스트레이터 - 배포 가이드

## 📋 배포된 서비스

### 🌐 라이브 서비스
- **프론트엔드**: https://ai-dev-orchestrator.vercel.app
- **백엔드 API**: https://ai-dev-orchestrator-api.onrender.com
- **API 문서**: https://ai-dev-orchestrator-api.onrender.com/docs

### 🔧 배포 플랫폼
- **프론트엔드**: Vercel (Next.js 최적화)
- **백엔드**: Render (FastAPI + PostgreSQL)
- **데이터베이스**: Render PostgreSQL (무료)

## 🚀 배포 과정

### 1단계: GitHub 저장소 준비 ✅
```bash
git add .
git commit -m "Ready for production deployment"
git push origin main
```

### 2단계: Render 백엔드 배포
1. **Render.com** 접속
2. **New Web Service** 클릭
3. GitHub 저장소 연결
4. 설정:
   - Name: `ai-dev-orchestrator-api`
   - Environment: `Python 3`
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `python -m uvicorn app.main:socket_app --host 0.0.0.0 --port $PORT`
   - Root Directory: `backend`

### 3단계: PostgreSQL 데이터베이스 생성
1. Render Dashboard → **New PostgreSQL**
2. Database Name: `ai-dev-db`
3. 자동 생성된 `DATABASE_URL` 확인

### 4단계: 환경 변수 설정
Render 서비스 설정에서 다음 환경 변수 추가:
```
OPENAI_API_KEY=your-openai-api-key
SECRET_KEY=your-secret-key
ALLOWED_ORIGINS=https://ai-dev-orchestrator.vercel.app
DATABASE_URL=postgresql://... (자동 생성됨)
```

### 5단계: Vercel 프론트엔드 배포
```bash
# Vercel CLI 설치
npm i -g vercel

# 배포
vercel

# 환경 변수 설정
vercel env add NEXT_PUBLIC_API_URL
# 값: https://ai-dev-orchestrator-api.onrender.com
```

## 🔧 배포 후 확인사항

### ✅ 백엔드 상태 확인
- [ ] https://ai-dev-orchestrator-api.onrender.com/health
- [ ] https://ai-dev-orchestrator-api.onrender.com/docs
- [ ] 데이터베이스 연결 확인

### ✅ 프론트엔드 상태 확인
- [ ] https://ai-dev-orchestrator.vercel.app
- [ ] API 연동 확인
- [ ] 로그인/회원가입 테스트

### ✅ 기능 테스트
- [ ] 사용자 회원가입
- [ ] 프로젝트 생성
- [ ] AI 협업 시작
- [ ] 산출물 생성

## 🔄 자동 배포 설정

### GitHub Actions (선택사항)
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

## 🐛 문제 해결

### 일반적인 문제들
1. **CORS 오류**: `ALLOWED_ORIGINS` 환경 변수 확인
2. **데이터베이스 연결 실패**: `DATABASE_URL` 확인
3. **OpenAI API 오류**: `OPENAI_API_KEY` 확인
4. **빌드 실패**: 의존성 버전 확인

### 로그 확인 방법
- **Render**: Dashboard → Service → Logs
- **Vercel**: Dashboard → Project → Functions → Logs

## 📊 성능 모니터링

### 무료 도구들
- **Render**: 빌트인 메트릭
- **Vercel**: Analytics (무료)
- **Uptime Robot**: 서비스 상태 모니터링

## 💰 비용 관리

### 무료 한도
- **Vercel**: 월 100GB 대역폭
- **Render**: 월 750시간 + 무료 PostgreSQL
- **예상 비용**: $0/월 (합리적 사용량 내에서)

## 🔐 보안 설정

### 환경 변수 보안
- 모든 민감한 정보는 환경 변수로 관리
- `.env` 파일은 절대 Git에 커밋하지 않음
- 프로덕션용 강력한 SECRET_KEY 사용

### HTTPS 강제
- Vercel과 Render 모두 자동 HTTPS 제공
- HTTP 요청은 자동으로 HTTPS로 리다이렉트

## 🚀 배포 완료!

축하합니다! AI 개발팀 오케스트레이터가 성공적으로 배포되었습니다.

### 다음 단계
1. 도메인 연결 (선택사항)
2. 성능 최적화
3. 모니터링 설정
4. 백업 전략 수립