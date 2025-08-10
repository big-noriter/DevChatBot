# 🚀 AI 개발팀 오케스트레이터 배포 가이드

## 📋 배포 옵션 개요

### 🎯 추천 배포 방법 (난이도별)

| 방법 | 난이도 | 비용 | 확장성 | 관리 편의성 |
|------|--------|------|--------|-------------|
| **Vercel + Railway** | ⭐⭐ | 💰 | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Netlify + Render** | ⭐⭐ | 💰 | ⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Docker + DigitalOcean** | ⭐⭐⭐ | 💰💰 | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| **AWS (ECS + RDS)** | ⭐⭐⭐⭐ | 💰💰💰 | ⭐⭐⭐⭐⭐ | ⭐⭐ |
| **Google Cloud Run** | ⭐⭐⭐ | 💰💰 | ⭐⭐⭐⭐ | ⭐⭐⭐ |

---

## 🥇 방법 1: Vercel + Railway (추천)

### 장점
- ✅ 가장 간단한 배포
- ✅ 자동 CI/CD
- ✅ 무료 티어 제공
- ✅ 도메인 자동 설정
- ✅ SSL 인증서 자동

### 배포 단계

#### 1. 프론트엔드 (Vercel)
```bash
# 1. Vercel CLI 설치
npm i -g vercel

# 2. 프로젝트 루트에서 배포
vercel

# 3. 환경 변수 설정
vercel env add NEXT_PUBLIC_API_URL
# 값: https://your-backend.railway.app
```

#### 2. 백엔드 (Railway)
```bash
# 1. Railway CLI 설치
npm install -g @railway/cli

# 2. Railway 로그인
railway login

# 3. 프로젝트 생성
railway init

# 4. 환경 변수 설정
railway variables set OPENAI_API_KEY=your-key
railway variables set DATABASE_URL=postgresql://...

# 5. 배포
railway up
```

#### 3. 환경 설정 파일
```yaml
# railway.json
{
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "cd backend && python -m uvicorn app.main:socket_app --host 0.0.0.0 --port $PORT",
    "healthcheckPath": "/health"
  }
}
```

---

## 🥈 방법 2: Netlify + Render

### 장점
- ✅ 무료 티어 제공
- ✅ 간단한 설정
- ✅ 좋은 성능
- ✅ 자동 배포

### 배포 단계

#### 1. 프론트엔드 (Netlify)
```bash
# 1. 빌드 설정
# netlify.toml 파일 생성
[build]
  command = "npm run build"
  publish = ".next"

[build.environment]
  NEXT_PUBLIC_API_URL = "https://your-backend.render.com"

# 2. GitHub 연동 후 자동 배포
```

#### 2. 백엔드 (Render)
```yaml
# render.yaml
services:
  - type: web
    name: ai-dev-orchestrator-api
    env: python
    buildCommand: "pip install -r backend/requirements.txt"
    startCommand: "cd backend && python -m uvicorn app.main:socket_app --host 0.0.0.0 --port $PORT"
    healthCheckPath: "/health"
    envVars:
      - key: OPENAI_API_KEY
        sync: false
      - key: DATABASE_URL
        fromDatabase:
          name: ai-dev-db
          property: connectionString

databases:
  - name: ai-dev-db
    databaseName: ai_dev_orchestrator
    user: ai_dev_user
```

---

## 🥉 방법 3: Docker + DigitalOcean

### 장점
- ✅ 완전한 제어권
- ✅ 확장성 좋음
- ✅ 비용 효율적
- ✅ 커스터마이징 가능

### Docker 설정

#### 1. 백엔드 Dockerfile
```dockerfile
# backend/Dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["python", "-m", "uvicorn", "app.main:socket_app", "--host", "0.0.0.0", "--port", "8000"]
```

#### 2. 프론트엔드 Dockerfile
```dockerfile
# Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app

COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000
CMD ["npm", "start"]
```

#### 3. Docker Compose
```yaml
# docker-compose.yml
version: '3.8'

services:
  frontend:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://backend:8000
    depends_on:
      - backend

  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/ai_dev_orchestrator
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    depends_on:
      - db

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=ai_dev_orchestrator
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - frontend
      - backend

volumes:
  postgres_data:
```

#### 4. DigitalOcean 배포
```bash
# 1. DigitalOcean Droplet 생성 (Ubuntu 22.04)
# 2. Docker 설치
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# 3. Docker Compose 설치
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 4. 프로젝트 클론 및 배포
git clone your-repo
cd your-repo
docker-compose up -d
```

---

## 🏆 방법 4: AWS (프로덕션 권장)

### 장점
- ✅ 최고의 확장성
- ✅ 완전한 관리형 서비스
- ✅ 보안 및 모니터링
- ✅ 글로벌 배포

### AWS 아키텍처
```
Internet → CloudFront → ALB → ECS (Frontend/Backend) → RDS (PostgreSQL)
                              ↓
                           ElastiCache (Redis)
```

#### 1. 인프라 설정 (Terraform)
```hcl
# main.tf
provider "aws" {
  region = "ap-northeast-2"
}

# VPC
resource "aws_vpc" "main" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = {
    Name = "ai-dev-orchestrator-vpc"
  }
}

# ECS Cluster
resource "aws_ecs_cluster" "main" {
  name = "ai-dev-orchestrator"

  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

# RDS PostgreSQL
resource "aws_db_instance" "main" {
  identifier = "ai-dev-orchestrator-db"
  
  engine         = "postgres"
  engine_version = "15.3"
  instance_class = "db.t3.micro"
  
  allocated_storage     = 20
  max_allocated_storage = 100
  
  db_name  = "ai_dev_orchestrator"
  username = "postgres"
  password = var.db_password
  
  vpc_security_group_ids = [aws_security_group.rds.id]
  db_subnet_group_name   = aws_db_subnet_group.main.name
  
  backup_retention_period = 7
  backup_window          = "03:00-04:00"
  maintenance_window     = "sun:04:00-sun:05:00"
  
  skip_final_snapshot = true
}
```

#### 2. ECS Task Definition
```json
{
  "family": "ai-dev-orchestrator-backend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "executionRoleArn": "arn:aws:iam::account:role/ecsTaskExecutionRole",
  "containerDefinitions": [
    {
      "name": "backend",
      "image": "your-account.dkr.ecr.ap-northeast-2.amazonaws.com/ai-dev-orchestrator-backend:latest",
      "portMappings": [
        {
          "containerPort": 8000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "DATABASE_URL",
          "value": "postgresql://postgres:password@rds-endpoint:5432/ai_dev_orchestrator"
        }
      ],
      "secrets": [
        {
          "name": "OPENAI_API_KEY",
          "valueFrom": "arn:aws:secretsmanager:ap-northeast-2:account:secret:openai-api-key"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/ai-dev-orchestrator",
          "awslogs-region": "ap-northeast-2",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

---

## 🌐 방법 5: Google Cloud Run

### 장점
- ✅ 서버리스 (사용한 만큼만 과금)
- ✅ 자동 스케일링
- ✅ 간단한 배포
- ✅ 컨테이너 기반

### 배포 단계

#### 1. 프로젝트 설정
```bash
# 1. Google Cloud CLI 설치 및 로그인
gcloud auth login
gcloud config set project your-project-id

# 2. 서비스 활성화
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable sql-component.googleapis.com
```

#### 2. Cloud SQL (PostgreSQL) 설정
```bash
# 1. Cloud SQL 인스턴스 생성
gcloud sql instances create ai-dev-orchestrator-db \
    --database-version=POSTGRES_15 \
    --tier=db-f1-micro \
    --region=asia-northeast3

# 2. 데이터베이스 생성
gcloud sql databases create ai_dev_orchestrator \
    --instance=ai-dev-orchestrator-db

# 3. 사용자 생성
gcloud sql users create ai_dev_user \
    --instance=ai-dev-orchestrator-db \
    --password=your-password
```

#### 3. 백엔드 배포
```bash
# 1. 컨테이너 빌드 및 배포
gcloud run deploy ai-dev-orchestrator-backend \
    --source=./backend \
    --platform=managed \
    --region=asia-northeast3 \
    --allow-unauthenticated \
    --set-env-vars="DATABASE_URL=postgresql://ai_dev_user:password@/ai_dev_orchestrator?host=/cloudsql/your-project:asia-northeast3:ai-dev-orchestrator-db" \
    --add-cloudsql-instances=your-project:asia-northeast3:ai-dev-orchestrator-db
```

#### 4. 프론트엔드 배포
```bash
# 1. Next.js를 Cloud Run에 배포
gcloud run deploy ai-dev-orchestrator-frontend \
    --source=. \
    --platform=managed \
    --region=asia-northeast3 \
    --allow-unauthenticated \
    --set-env-vars="NEXT_PUBLIC_API_URL=https://ai-dev-orchestrator-backend-xxx.a.run.app"
```

---

## 🔧 공통 배포 준비사항

### 1. 환경 변수 설정
```bash
# 필수 환경 변수
OPENAI_API_KEY=your-openai-api-key
DATABASE_URL=postgresql://user:password@host:port/database
SECRET_KEY=your-secret-key-for-jwt
ALLOWED_ORIGINS=https://your-frontend-domain.com

# 선택적 환경 변수
REDIS_URL=redis://your-redis-host:6379
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

### 2. 데이터베이스 마이그레이션
```bash
# SQLite에서 PostgreSQL로 마이그레이션
# 1. 데이터 백업
python backend/backup_sqlite.py

# 2. PostgreSQL 스키마 생성
python backend/create_postgres_schema.py

# 3. 데이터 이전
python backend/migrate_to_postgres.py
```

### 3. SSL 인증서 설정
```bash
# Let's Encrypt 사용 (무료)
sudo apt install certbot
sudo certbot --nginx -d your-domain.com
```

### 4. 모니터링 설정
```yaml
# docker-compose.monitoring.yml
version: '3.8'

services:
  prometheus:
    image: prom/prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml

  grafana:
    image: grafana/grafana
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
    volumes:
      - grafana-storage:/var/lib/grafana

volumes:
  grafana-storage:
```

---

## 📊 배포 방법 비교표

| 기준 | Vercel+Railway | Netlify+Render | Docker+DO | AWS | GCP |
|------|----------------|----------------|-----------|-----|-----|
| **초기 설정 시간** | 30분 | 45분 | 2시간 | 4시간 | 2시간 |
| **월 비용 (소규모)** | $0-20 | $0-25 | $20-50 | $50-100 | $30-70 |
| **확장성** | 중간 | 중간 | 높음 | 매우 높음 | 높음 |
| **관리 복잡도** | 낮음 | 낮음 | 중간 | 높음 | 중간 |
| **커스터마이징** | 제한적 | 제한적 | 높음 | 매우 높음 | 높음 |

---

## 🎯 추천 시나리오

### 🚀 **MVP/프로토타입**: Vercel + Railway
- 빠른 배포와 테스트에 최적
- 무료 티어로 시작 가능
- 자동 CI/CD

### 💼 **스타트업/중소기업**: Docker + DigitalOcean
- 비용 효율적
- 적당한 제어권
- 확장 가능

### 🏢 **엔터프라이즈**: AWS ECS + RDS
- 최고의 확장성과 안정성
- 완전한 관리형 서비스
- 글로벌 배포

어떤 배포 방법을 선택하시겠나요? 선택하신 방법에 대해 더 자세한 가이드를 제공해드릴 수 있습니다!