# AI 개발팀 오케스트레이터 설정 가이드

## 🚀 빠른 시작 (Windows)

### 1. 필수 프로그램 설치

#### Node.js 설치
1. [Node.js 공식 사이트](https://nodejs.org/)에서 LTS 버전 다운로드
2. 설치 후 터미널에서 확인:
```cmd
node --version
npm --version
```

#### Python 설치
1. [Python 공식 사이트](https://www.python.org/downloads/)에서 Python 3.8+ 다운로드
2. 설치 시 "Add Python to PATH" 체크박스 선택
3. 설치 후 터미널에서 확인:
```cmd
python --version
pip --version
```

### 2. 개발 환경 실행

#### 자동 설정 (권장)
```cmd
start_dev.bat
```

#### 수동 설정
1. **프론트엔드 설정**:
```cmd
npm install
npm run dev
```

2. **백엔드 설정** (새 터미널):
```cmd
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python run.py
```

### 3. OpenAI API 키 설정

1. `backend\.env` 파일 열기
2. `OPENAI_API_KEY=your-openai-api-key-here` 부분을 실제 API 키로 변경
3. OpenAI API 키는 [OpenAI 플랫폼](https://platform.openai.com/api-keys)에서 발급

### 4. 관리자 계정 생성

```cmd
cd backend
venv\Scripts\activate
python create_admin.py
```

### 5. 접속 확인

- **프론트엔드**: http://localhost:3000
- **백엔드 API**: http://localhost:8000
- **API 문서**: http://localhost:8000/docs

## 🔧 문제 해결

### 포트 충돌 시
- 프론트엔드: `package.json`에서 포트 변경
- 백엔드: `backend/run.py`에서 포트 변경

### 가상환경 활성화 오류
```cmd
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 모듈 설치 오류
```cmd
pip install --upgrade pip
pip install -r requirements.txt --force-reinstall
```

## 📋 개발 체크리스트

- [ ] Node.js 18+ 설치됨
- [ ] Python 3.8+ 설치됨
- [ ] OpenAI API 키 설정됨
- [ ] 프론트엔드 서버 실행됨 (localhost:3000)
- [ ] 백엔드 서버 실행됨 (localhost:8000)
- [ ] 관리자 계정 생성됨
- [ ] 로그인 테스트 완료
- [ ] AI 협업 테스트 완료

## 🎯 다음 단계

1. **회원가입/로그인** 테스트
2. **새 프로젝트 생성** 테스트
3. **AI 협업 기능** 테스트
4. **산출물 생성** 확인
5. **사용량 모니터링** 확인

## 💡 개발 팁

- **핫 리로드**: 코드 변경 시 자동 새로고침
- **API 문서**: http://localhost:8000/docs에서 API 테스트 가능
- **데이터베이스**: SQLite 파일은 `backend/database/app.db`에 저장
- **로그**: 터미널에서 실시간 로그 확인 가능

## 🚨 주의사항

- OpenAI API 키는 절대 공개하지 마세요
- 개발 환경에서만 사용하세요 (DEBUG=True)
- 프로덕션 배포 시 환경변수를 다시 설정하세요