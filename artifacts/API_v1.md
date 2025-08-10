# AI 개발팀 오케스트레이터 API 명세서

## 개요
- **버전**: 1.0.0
- **설명**: 창업자 아이디어를 완전한 개발 프로젝트로 변환하는 AI 협업 플랫폼 API
- **인증**: JWT Bearer Token

## 서버
- **프로덕션**: https://ai-dev-orchestrator.replit.app/api
- **개발**: http://localhost:8000/api

## 인증

모든 보호된 엔드포인트는 Authorization 헤더에 JWT 토큰이 필요합니다:
```
Authorization: Bearer <jwt_token>
```

## 데이터 모델

### User (사용자)
```json
{
  "id": "uuid",
  "email": "string (email)",
  "name": "string", 
  "avatar_url": "string (uri, nullable)",
  "created_at": "string (date-time)",
  "updated_at": "string (date-time)"
}
```

### Project (프로젝트)
```json
{
  "id": "uuid",
  "name": "string",
  "description": "string (nullable)",
  "founder_input": "string",
  "status": "DRAFT|ACTIVE|COMPLETED|ARCHIVED",
  "owner_id": "uuid",
  "project_json": "object (nullable)",
  "created_at": "string (date-time)",
  "updated_at": "string (date-time)"
}
```

### Artifact (산출물)
```json
{
  "id": "uuid",
  "project_id": "uuid",
  "type": "PRD|SRS|FSD|ERD|API|WF|POLICY|BIZ|INV|UI",
  "title": "string",
  "body_json": "object (nullable)",
  "body_md": "string (nullable)",
  "version": "integer",
  "created_by": "uuid",
  "created_at": "string (date-time)",
  "updated_at": "string (date-time)"
}
```

## API 엔드포인트

### 인증 (Authentication)

#### POST /auth/register
사용자 회원가입

**요청 본문**:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "사용자 이름"
}
```

**응답 (201)**:
```json
{
  "user": { /* User 객체 */ },
  "token": "jwt_token_string"
}
```

**에러 응답**:
- `400`: 잘못된 요청 (유효성 검사 실패)
- `409`: 이미 존재하는 이메일

#### POST /auth/login
사용자 로그인

**요청 본문**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**응답 (200)**:
```json
{
  "user": { /* User 객체 */ },
  "token": "jwt_token_string"
}
```

**에러 응답**:
- `401`: 인증 실패 (잘못된 이메일/비밀번호)

### 프로젝트 (Projects)

#### GET /projects
사용자 프로젝트 목록 조회

**쿼리 파라미터**:
- `status`: 프로젝트 상태 필터 (DRAFT|ACTIVE|COMPLETED|ARCHIVED)
- `limit`: 결과 개수 제한 (기본값: 20, 최대: 100)
- `offset`: 결과 시작 위치 (기본값: 0)

**응답 (200)**:
```json
{
  "projects": [ /* Project 객체 배열 */ ],
  "total": 50,
  "limit": 20,
  "offset": 0
}
```

#### POST /projects
새 프로젝트 생성

**요청 본문**:
```json
{
  "name": "프로젝트 이름",
  "description": "프로젝트 설명 (선택사항)",
  "founder_input": "창업자 아이디어 (최소 10자)"
}
```

**응답 (201)**:
```json
{ /* Project 객체 */ }
```

### 협업 (Collaboration)

#### POST /projects/{project_id}/collab/start
AI 협업 세션 시작

**경로 파라미터**:
- `project_id`: 프로젝트 UUID

**요청 본문**:
```json
{
  "idea": "구체적인 아이디어 설명 (최소 10자)"
}
```

**응답 (200)**:
```json
{
  "session_id": "session_uuid",
  "status": "STARTED"
}
```

#### GET /projects/{project_id}/collab/stream
실시간 협업 스트림 (Server-Sent Events)

**경로 파라미터**:
- `project_id`: 프로젝트 UUID

**응답**: SSE 스트림
```
event: message
data: {"role": "PM", "content": "프로젝트 분석을 시작합니다..."}

event: decision
data: {"step": "requirements", "decisions": {...}}

event: complete
data: {"session_id": "uuid", "artifacts_generated": 10}
```

### 산출물 (Artifacts)

#### GET /projects/{project_id}/artifacts
프로젝트 산출물 목록 조회

**경로 파라미터**:
- `project_id`: 프로젝트 UUID

**쿼리 파라미터**:
- `type`: 산출물 타입 필터 (PRD|SRS|FSD|ERD|API|WF|POLICY|BIZ|INV|UI)

**응답 (200)**:
```json
{
  "artifacts": [ /* Artifact 객체 배열 */ ]
}
```

#### POST /projects/{project_id}/artifacts
새 산출물 생성

**경로 파라미터**:
- `project_id`: 프로젝트 UUID

**요청 본문**:
```json
{
  "type": "PRD",
  "title": "제품 요구사항 문서",
  "body_json": { /* 구조화된 데이터 */ },
  "body_md": "# 마크다운 내용"
}
```

**응답 (201)**:
```json
{ /* Artifact 객체 */ }
```

## 에러 응답 형식

모든 에러는 다음 형식으로 반환됩니다:

```json
{
  "error": "ERROR_CODE",
  "message": "사용자 친화적 에러 메시지",
  "details": { /* 추가 에러 정보 (선택사항) */ }
}
```

## 상태 코드

- `200`: 성공
- `201`: 생성 성공
- `400`: 잘못된 요청
- `401`: 인증 필요
- `403`: 권한 없음
- `404`: 리소스를 찾을 수 없음
- `409`: 충돌 (중복 데이터)
- `422`: 유효성 검사 실패
- `500`: 서버 내부 오류

## 레이트 리밋

- 인증된 사용자: 분당 60회 요청
- 비인증 사용자: 분당 10회 요청
- AI 협업 세션: 시간당 5회 시작

## 보안 고려사항

- 모든 통신은 HTTPS 필수
- JWT 토큰은 24시간 유효
- 비밀번호는 bcrypt로 해시화
- SQL 인젝션 방지를 위한 파라미터화된 쿼리 사용
- CORS 정책 적용