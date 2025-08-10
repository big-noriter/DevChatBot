# AI 개발팀 오케스트레이터 데이터베이스 설계 (ERD)

## 엔티티 설계

### User (사용자)
시스템 사용자 정보

| 컬럼 | 타입 | 제약조건 | 설명 |
|------|------|----------|------|
| id | UUID | PRIMARY KEY | 사용자 고유 식별자 |
| email | VARCHAR(255) | UNIQUE, NOT NULL | 로그인용 이메일 |
| password_hash | VARCHAR(255) | NOT NULL | bcrypt 해시된 비밀번호 |
| name | VARCHAR(100) | NOT NULL | 사용자 이름 |
| avatar_url | VARCHAR(500) | NULL | 프로필 이미지 URL |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 계정 생성 시간 |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 마지막 수정 시간 |

### Project (프로젝트)
사용자의 개발 프로젝트

| 컬럼 | 타입 | 제약조건 | 설명 |
|------|------|----------|------|
| id | UUID | PRIMARY KEY | 프로젝트 고유 식별자 |
| name | VARCHAR(200) | NOT NULL | 프로젝트 이름 |
| description | TEXT | NULL | 프로젝트 설명 |
| founder_input | TEXT | NOT NULL | 창업자가 입력한 원본 아이디어 |
| status | ENUM | DEFAULT 'DRAFT' | 프로젝트 상태 (DRAFT/ACTIVE/COMPLETED/ARCHIVED) |
| owner_id | UUID | REFERENCES User(id) | 프로젝트 소유자 |
| project_json | JSON | NULL | project.json 전체 데이터 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 프로젝트 생성 시간 |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 마지막 수정 시간 |

### Artifact (산출물)
프로젝트 산출물 (PRD, SRS, ERD 등)

| 컬럼 | 타입 | 제약조건 | 설명 |
|------|------|----------|------|
| id | UUID | PRIMARY KEY | 산출물 고유 식별자 |
| project_id | UUID | REFERENCES Project(id) | 소속 프로젝트 |
| type | ENUM | NOT NULL | 산출물 타입 (PRD/SRS/FSD/ERD/API/WF/POLICY/BIZ/INV/UI) |
| title | VARCHAR(300) | NOT NULL | 산출물 제목 |
| body_json | JSON | NULL | 구조화된 JSON 데이터 |
| body_md | TEXT | NULL | Markdown 형식 내용 |
| version | INTEGER | DEFAULT 1 | 버전 번호 |
| created_by | UUID | REFERENCES User(id) | 생성자 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 생성 시간 |
| updated_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 수정 시간 |

### Message (메시지)
AI 협업 채팅 메시지

| 컬럼 | 타입 | 제약조건 | 설명 |
|------|------|----------|------|
| id | UUID | PRIMARY KEY | 메시지 고유 식별자 |
| project_id | UUID | REFERENCES Project(id) | 소속 프로젝트 |
| role | ENUM | NOT NULL | AI 역할 (PM/BE/FE/OPS/DATA/MKT/INV/DES/LEGAL/CA) |
| content | TEXT | NOT NULL | 메시지 내용 |
| decisions | JSON | NULL | 의사결정 데이터 |
| session_id | VARCHAR(100) | NULL | 협업 세션 ID |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 메시지 생성 시간 |

### Run (실행 기록)
코드 실행 기록

| 컬럼 | 타입 | 제약조건 | 설명 |
|------|------|----------|------|
| id | UUID | PRIMARY KEY | 실행 고유 식별자 |
| project_id | UUID | REFERENCES Project(id) | 소속 프로젝트 |
| command | VARCHAR(1000) | NOT NULL | 실행된 명령어 |
| status | ENUM | DEFAULT 'PENDING' | 실행 상태 (PENDING/RUNNING/SUCCESS/FAILED) |
| stdout | TEXT | NULL | 표준 출력 |
| stderr | TEXT | NULL | 에러 출력 |
| exit_code | INTEGER | NULL | 종료 코드 |
| started_by | UUID | REFERENCES User(id) | 실행 요청자 |
| started_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 실행 시작 시간 |
| completed_at | TIMESTAMP | NULL | 실행 완료 시간 |

### Deploy (배포 기록)
배포 기록

| 컬럼 | 타입 | 제약조건 | 설명 |
|------|------|----------|------|
| id | UUID | PRIMARY KEY | 배포 고유 식별자 |
| project_id | UUID | REFERENCES Project(id) | 소속 프로젝트 |
| status | VARCHAR(50) | NOT NULL | 배포 상태 |
| url | VARCHAR(500) | NULL | 배포된 URL |
| branch | VARCHAR(100) | DEFAULT 'main' | 배포 브랜치 |
| commit_hash | VARCHAR(40) | NULL | 커밋 해시 |
| triggered_by | UUID | REFERENCES User(id) | 배포 요청자 |
| started_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 배포 시작 시간 |
| completed_at | TIMESTAMP | NULL | 배포 완료 시간 |

### Alert (알림)
시스템 알림

| 컬럼 | 타입 | 제약조건 | 설명 |
|------|------|----------|------|
| id | UUID | PRIMARY KEY | 알림 고유 식별자 |
| project_id | UUID | REFERENCES Project(id) | 관련 프로젝트 |
| type | VARCHAR(50) | NOT NULL | 알림 타입 |
| message | VARCHAR(500) | NOT NULL | 알림 메시지 |
| level | ENUM | DEFAULT 'INFO' | 알림 레벨 (INFO/WARN/ERROR) |
| metadata | JSON | NULL | 추가 메타데이터 |
| read | BOOLEAN | DEFAULT FALSE | 읽음 여부 |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | 알림 생성 시간 |

## 관계 설계

### 주요 관계
- **User → Project**: 1:N (한 사용자는 여러 프로젝트 소유)
- **Project → Artifact**: 1:N (한 프로젝트는 여러 산출물 보유)
- **User → Artifact**: 1:N (한 사용자는 여러 산출물 생성)
- **Project → Message**: 1:N (한 프로젝트는 여러 협업 메시지 보유)
- **Project → Run**: 1:N (한 프로젝트는 여러 실행 기록 보유)
- **Project → Deploy**: 1:N (한 프로젝트는 여러 배포 기록 보유)
- **Project → Alert**: 1:N (한 프로젝트는 여러 알림 보유)

## 인덱스 설계

### 성능 최적화 인덱스
- `idx_user_email`: 이메일 기반 빠른 로그인 조회
- `idx_project_owner_status`: 사용자별 프로젝트 상태 필터링
- `idx_artifact_project_type_version`: 프로젝트별 산출물 타입과 버전 조회
- `idx_message_project_session_time`: 협업 세션별 메시지 시간순 조회
- `idx_run_project_status_time`: 프로젝트별 실행 상태와 시간 조회
- `idx_deploy_project_time`: 프로젝트별 배포 이력 시간순 조회
- `idx_alert_project_level_read_time`: 프로젝트별 알림 레벨과 읽음 상태 조회

## 마이그레이션 전략

### 개발 환경
SQLite 사용으로 빠른 개발 및 테스트

### 프로덕션 환경
PostgreSQL로 마이그레이션하여 확장성 확보

### 마이그레이션 단계
1. SQLite 스키마 생성 및 개발
2. 데이터 마이그레이션 스크립트 작성
3. PostgreSQL 스키마 생성
4. 데이터 이전 및 검증
5. 애플리케이션 설정 변경