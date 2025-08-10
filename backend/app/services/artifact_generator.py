import json
from typing import Dict, Any, List
from datetime import datetime
from sqlalchemy.orm import Session

from app.models.artifact import Artifact, ArtifactType
from app.models.project import Project
from app.models.user import User

class ArtifactGeneratorService:
    def __init__(self):
        self.artifact_templates = {
            ArtifactType.PRD: {
                "title": "제품 요구사항 문서 (PRD)",
                "template": self._generate_prd_template
            },
            ArtifactType.SRS: {
                "title": "소프트웨어 요구사항 명세서 (SRS)",
                "template": self._generate_srs_template
            },
            ArtifactType.FSD: {
                "title": "기능 명세서 (FSD)",
                "template": self._generate_fsd_template
            },
            ArtifactType.ERD: {
                "title": "데이터베이스 설계 (ERD)",
                "template": self._generate_erd_template
            },
            ArtifactType.API: {
                "title": "API 명세서",
                "template": self._generate_api_template
            },
            ArtifactType.WF: {
                "title": "와이어프레임",
                "template": self._generate_wireframe_template
            },
            ArtifactType.POLICY: {
                "title": "정책 문서",
                "template": self._generate_policy_template
            },
            ArtifactType.BIZ: {
                "title": "사업 계획서",
                "template": self._generate_business_template
            },
            ArtifactType.INV: {
                "title": "투자 제안서",
                "template": self._generate_investment_template
            },
            ArtifactType.UI: {
                "title": "UI 설계서",
                "template": self._generate_ui_template
            }
        }
    
    async def generate_all_artifacts(
        self, 
        project_id: str, 
        collaboration_result: Dict[str, Any], 
        db: Session
    ):
        """협업 결과를 바탕으로 모든 산출물 생성"""
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            return
        
        # Extract insights from collaboration messages
        insights = self._extract_insights(collaboration_result["messages"])
        
        # Generate each artifact
        for artifact_type, config in self.artifact_templates.items():
            try:
                # Generate artifact content
                artifact_data = config["template"](project, insights, collaboration_result)
                
                # Create artifact record
                artifact = Artifact(
                    project_id=project_id,
                    type=artifact_type,
                    title=config["title"],
                    body_json=artifact_data["json"],
                    body_md=artifact_data["markdown"],
                    created_by=project.owner_id
                )
                
                db.add(artifact)
                
            except Exception as e:
                print(f"Error generating {artifact_type}: {str(e)}")
        
        # Update project JSON with complete data
        project_json = self._generate_project_json(project, insights, collaboration_result)
        project.project_json = project_json
        
        db.commit()
    
    def _extract_insights(self, messages: List[Dict[str, Any]]) -> Dict[str, Any]:
        """협업 메시지에서 인사이트 추출"""
        insights = {
            "goals": [],
            "features": [],
            "tech_stack": {},
            "risks": [],
            "target_users": [],
            "business_model": {},
            "ui_requirements": [],
            "data_requirements": [],
            "legal_considerations": [],
            "marketing_strategy": {}
        }
        
        for message in messages:
            role = message.get("role", "")
            content = message.get("content", "")
            
            # Extract role-specific insights
            if role == "PM":
                insights["goals"].extend(self._extract_goals(content))
                insights["features"].extend(self._extract_features(content))
            elif role == "BE":
                insights["tech_stack"].update(self._extract_tech_stack(content))
            elif role == "MKT":
                insights["target_users"].extend(self._extract_target_users(content))
                insights["marketing_strategy"].update(self._extract_marketing_strategy(content))
            elif role == "INV":
                insights["business_model"].update(self._extract_business_model(content))
            elif role == "DES":
                insights["ui_requirements"].extend(self._extract_ui_requirements(content))
            elif role == "DATA":
                insights["data_requirements"].extend(self._extract_data_requirements(content))
            elif role == "LEGAL":
                insights["legal_considerations"].extend(self._extract_legal_considerations(content))
        
        return insights
    
    def _extract_goals(self, content: str) -> List[str]:
        """목표 추출"""
        goals = []
        if "목표" in content:
            # Simple extraction - in real implementation, use NLP
            lines = content.split('\n')
            for line in lines:
                if "목표" in line or "목적" in line:
                    goals.append(line.strip())
        return goals[:3]  # Limit to 3 goals
    
    def _extract_features(self, content: str) -> List[str]:
        """기능 추출"""
        features = []
        if "기능" in content:
            lines = content.split('\n')
            for line in lines:
                if "기능" in line and ("필요" in line or "구현" in line):
                    features.append(line.strip())
        return features[:5]  # Limit to 5 features
    
    def _extract_tech_stack(self, content: str) -> Dict[str, str]:
        """기술 스택 추출"""
        tech_stack = {}
        if "기술" in content or "스택" in content:
            # Simple keyword matching
            if "React" in content or "Next.js" in content:
                tech_stack["frontend"] = "Next.js + React"
            if "Node.js" in content or "FastAPI" in content or "Python" in content:
                tech_stack["backend"] = "FastAPI + Python"
            if "PostgreSQL" in content or "MySQL" in content or "데이터베이스" in content:
                tech_stack["database"] = "PostgreSQL"
        return tech_stack
    
    def _extract_target_users(self, content: str) -> List[str]:
        """타겟 사용자 추출"""
        users = []
        if "사용자" in content or "고객" in content:
            lines = content.split('\n')
            for line in lines:
                if ("사용자" in line or "고객" in line) and len(line.strip()) < 100:
                    users.append(line.strip())
        return users[:3]
    
    def _extract_marketing_strategy(self, content: str) -> Dict[str, Any]:
        """마케팅 전략 추출"""
        strategy = {}
        if "마케팅" in content:
            strategy["channels"] = ["온라인", "소셜미디어"]
            strategy["target_market"] = "디지털 네이티브"
        return strategy
    
    def _extract_business_model(self, content: str) -> Dict[str, Any]:
        """비즈니스 모델 추출"""
        model = {}
        if "수익" in content or "비즈니스" in content:
            model["revenue_model"] = "구독형 서비스"
            model["pricing"] = "월 구독료"
        return model
    
    def _extract_ui_requirements(self, content: str) -> List[str]:
        """UI 요구사항 추출"""
        requirements = []
        if "디자인" in content or "UI" in content or "UX" in content:
            requirements.extend(["반응형 디자인", "직관적인 인터페이스", "접근성 고려"])
        return requirements
    
    def _extract_data_requirements(self, content: str) -> List[str]:
        """데이터 요구사항 추출"""
        requirements = []
        if "데이터" in content:
            requirements.extend(["사용자 데이터", "분석 데이터", "로그 데이터"])
        return requirements
    
    def _extract_legal_considerations(self, content: str) -> List[str]:
        """법적 고려사항 추출"""
        considerations = []
        if "개인정보" in content or "법적" in content:
            considerations.extend(["개인정보보호법 준수", "이용약관 작성", "개인정보처리방침"])
        return considerations
    
    def _generate_prd_template(self, project: Project, insights: Dict[str, Any], collaboration: Dict[str, Any]) -> Dict[str, Any]:
        """PRD 템플릿 생성"""
        json_data = {
            "product_overview": {
                "name": project.name,
                "description": project.description or "AI 기반 혁신적인 서비스",
                "vision": "사용자의 문제를 해결하는 혁신적인 솔루션 제공",
                "goals": insights.get("goals", ["사용자 만족도 향상", "시장 점유율 확대"])
            },
            "target_users": insights.get("target_users", ["일반 사용자", "비즈니스 사용자"]),
            "features": insights.get("features", ["핵심 기능 1", "핵심 기능 2", "핵심 기능 3"]),
            "success_metrics": ["사용자 증가율", "사용자 만족도", "수익 증가율"],
            "timeline": {
                "phase1": "MVP 개발 (3개월)",
                "phase2": "베타 테스트 (1개월)",
                "phase3": "정식 출시 (1개월)"
            }
        }
        
        markdown = f"""# {project.name} 제품 요구사항 문서 (PRD)

## 제품 개요
- **이름**: {project.name}
- **설명**: {project.description or 'AI 기반 혁신적인 서비스'}
- **비전**: 사용자의 문제를 해결하는 혁신적인 솔루션 제공

## 목표
{chr(10).join([f"- {goal}" for goal in insights.get("goals", ["사용자 만족도 향상", "시장 점유율 확대"])])}

## 타겟 사용자
{chr(10).join([f"- {user}" for user in insights.get("target_users", ["일반 사용자", "비즈니스 사용자"])])}

## 주요 기능
{chr(10).join([f"- {feature}" for feature in insights.get("features", ["핵심 기능 1", "핵심 기능 2", "핵심 기능 3"])])}

## 성공 지표
- 사용자 증가율
- 사용자 만족도
- 수익 증가율

## 개발 일정
- **Phase 1**: MVP 개발 (3개월)
- **Phase 2**: 베타 테스트 (1개월)
- **Phase 3**: 정식 출시 (1개월)
"""
        
        return {"json": json_data, "markdown": markdown}
    
    def _generate_srs_template(self, project: Project, insights: Dict[str, Any], collaboration: Dict[str, Any]) -> Dict[str, Any]:
        """SRS 템플릿 생성"""
        json_data = {
            "functional_requirements": [
                {
                    "id": "FR-001",
                    "name": "사용자 인증",
                    "description": "사용자 로그인 및 회원가입 기능",
                    "priority": "HIGH"
                },
                {
                    "id": "FR-002", 
                    "name": "핵심 기능",
                    "description": "서비스의 주요 기능 구현",
                    "priority": "HIGH"
                }
            ],
            "non_functional_requirements": [
                {
                    "category": "성능",
                    "requirements": ["응답시간 < 2초", "동시 사용자 1000명 지원"]
                },
                {
                    "category": "보안",
                    "requirements": ["HTTPS 통신", "데이터 암호화"]
                }
            ],
            "system_architecture": insights.get("tech_stack", {
                "frontend": "Next.js + React",
                "backend": "FastAPI + Python", 
                "database": "PostgreSQL"
            })
        }
        
        markdown = f"""# {project.name} 소프트웨어 요구사항 명세서 (SRS)

## 기능 요구사항

### FR-001: 사용자 인증
- **설명**: 사용자 로그인 및 회원가입 기능
- **우선순위**: HIGH

### FR-002: 핵심 기능
- **설명**: 서비스의 주요 기능 구현
- **우선순위**: HIGH

## 비기능 요구사항

### 성능
- 응답시간 < 2초
- 동시 사용자 1000명 지원

### 보안
- HTTPS 통신
- 데이터 암호화

## 시스템 아키텍처
- **프론트엔드**: {insights.get("tech_stack", {}).get("frontend", "Next.js + React")}
- **백엔드**: {insights.get("tech_stack", {}).get("backend", "FastAPI + Python")}
- **데이터베이스**: {insights.get("tech_stack", {}).get("database", "PostgreSQL")}
"""
        
        return {"json": json_data, "markdown": markdown}
    
    def _generate_erd_template(self, project: Project, insights: Dict[str, Any], collaboration: Dict[str, Any]) -> Dict[str, Any]:
        """ERD 템플릿 생성"""
        json_data = {
            "entities": [
                {
                    "name": "User",
                    "attributes": [
                        {"name": "id", "type": "UUID", "primary_key": True},
                        {"name": "email", "type": "VARCHAR(255)", "unique": True},
                        {"name": "name", "type": "VARCHAR(100)"},
                        {"name": "created_at", "type": "TIMESTAMP"}
                    ]
                },
                {
                    "name": "Project",
                    "attributes": [
                        {"name": "id", "type": "UUID", "primary_key": True},
                        {"name": "name", "type": "VARCHAR(200)"},
                        {"name": "description", "type": "TEXT"},
                        {"name": "user_id", "type": "UUID", "foreign_key": "User.id"},
                        {"name": "created_at", "type": "TIMESTAMP"}
                    ]
                }
            ],
            "relationships": [
                {
                    "from": "User",
                    "to": "Project", 
                    "type": "ONE_TO_MANY",
                    "description": "한 사용자는 여러 프로젝트를 가질 수 있다"
                }
            ]
        }
        
        markdown = f"""# {project.name} 데이터베이스 설계 (ERD)

## 엔티티

### User (사용자)
- **id**: UUID (Primary Key)
- **email**: VARCHAR(255) (Unique)
- **name**: VARCHAR(100)
- **created_at**: TIMESTAMP

### Project (프로젝트)
- **id**: UUID (Primary Key)
- **name**: VARCHAR(200)
- **description**: TEXT
- **user_id**: UUID (Foreign Key → User.id)
- **created_at**: TIMESTAMP

## 관계
- User → Project: 1:N (한 사용자는 여러 프로젝트를 가질 수 있다)
"""
        
        return {"json": json_data, "markdown": markdown}
    
    def _generate_api_template(self, project: Project, insights: Dict[str, Any], collaboration: Dict[str, Any]) -> Dict[str, Any]:
        """API 템플릿 생성"""
        json_data = {
            "openapi": "3.1.0",
            "info": {
                "title": f"{project.name} API",
                "version": "1.0.0",
                "description": f"{project.name} 서비스 API"
            },
            "paths": {
                "/api/auth/login": {
                    "post": {
                        "summary": "사용자 로그인",
                        "requestBody": {
                            "content": {
                                "application/json": {
                                    "schema": {
                                        "type": "object",
                                        "properties": {
                                            "email": {"type": "string"},
                                            "password": {"type": "string"}
                                        }
                                    }
                                }
                            }
                        },
                        "responses": {
                            "200": {
                                "description": "로그인 성공",
                                "content": {
                                    "application/json": {
                                        "schema": {
                                            "type": "object",
                                            "properties": {
                                                "token": {"type": "string"},
                                                "user": {"type": "object"}
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        
        markdown = f"""# {project.name} API 명세서

## 인증

### POST /api/auth/login
사용자 로그인

**요청 본문**:
```json
{{
  "email": "user@example.com",
  "password": "password123"
}}
```

**응답 (200)**:
```json
{{
  "token": "jwt_token_string",
  "user": {{
    "id": "user_id",
    "email": "user@example.com",
    "name": "사용자 이름"
  }}
}}
```
"""
        
        return {"json": json_data, "markdown": markdown}
    
    def _generate_wireframe_template(self, project: Project, insights: Dict[str, Any], collaboration: Dict[str, Any]) -> Dict[str, Any]:
        """와이어프레임 템플릿 생성"""
        json_data = {
            "pages": [
                {
                    "name": "홈페이지",
                    "url": "/",
                    "components": ["헤더", "히어로 섹션", "주요 기능", "푸터"]
                },
                {
                    "name": "로그인",
                    "url": "/login",
                    "components": ["로그인 폼", "소셜 로그인", "회원가입 링크"]
                },
                {
                    "name": "대시보드",
                    "url": "/dashboard",
                    "components": ["네비게이션", "통계 카드", "최근 활동", "빠른 액션"]
                }
            ],
            "components": {
                "헤더": {
                    "elements": ["로고", "네비게이션 메뉴", "사용자 메뉴"]
                },
                "로그인 폼": {
                    "elements": ["이메일 입력", "비밀번호 입력", "로그인 버튼"]
                }
            }
        }
        
        markdown = f"""# {project.name} 와이어프레임

## 페이지 구조

### 홈페이지 (/)
- 헤더
- 히어로 섹션
- 주요 기능 소개
- 푸터

### 로그인 (/login)
- 로그인 폼
- 소셜 로그인 옵션
- 회원가입 링크

### 대시보드 (/dashboard)
- 네비게이션
- 통계 카드
- 최근 활동
- 빠른 액션 버튼

## 컴포넌트 상세

### 헤더
- 로고
- 네비게이션 메뉴
- 사용자 메뉴

### 로그인 폼
- 이메일 입력 필드
- 비밀번호 입력 필드
- 로그인 버튼
"""
        
        return {"json": json_data, "markdown": markdown}
    
    def _generate_policy_template(self, project: Project, insights: Dict[str, Any], collaboration: Dict[str, Any]) -> Dict[str, Any]:
        """정책 문서 템플릿 생성"""
        json_data = {
            "terms_of_service": {
                "title": "이용약관",
                "sections": [
                    {"title": "서비스 이용", "content": "서비스 이용에 관한 기본 규칙"},
                    {"title": "사용자 의무", "content": "사용자가 준수해야 할 의무사항"},
                    {"title": "서비스 제공자 권리", "content": "서비스 제공자의 권리와 책임"}
                ]
            },
            "privacy_policy": {
                "title": "개인정보처리방침",
                "sections": [
                    {"title": "수집하는 개인정보", "content": "수집하는 개인정보의 항목과 목적"},
                    {"title": "개인정보 이용", "content": "개인정보 이용 목적과 방법"},
                    {"title": "개인정보 보호", "content": "개인정보 보호를 위한 기술적/관리적 조치"}
                ]
            }
        }
        
        markdown = f"""# {project.name} 정책 문서

## 이용약관

### 1. 서비스 이용
본 서비스는 사용자에게 {project.name} 관련 서비스를 제공합니다.

### 2. 사용자 의무
- 정확한 정보 제공
- 서비스 이용 규칙 준수
- 타인의 권리 침해 금지

### 3. 서비스 제공자 권리
- 서비스 운영 및 관리
- 이용약관 변경
- 서비스 중단 또는 종료

## 개인정보처리방침

### 1. 수집하는 개인정보
- 필수정보: 이메일, 이름
- 선택정보: 프로필 사진, 전화번호

### 2. 개인정보 이용 목적
- 서비스 제공 및 운영
- 고객 지원
- 서비스 개선

### 3. 개인정보 보호 조치
- 암호화 저장
- 접근 권한 제한
- 정기적 보안 점검
"""
        
        return {"json": json_data, "markdown": markdown}
    
    def _generate_business_template(self, project: Project, insights: Dict[str, Any], collaboration: Dict[str, Any]) -> Dict[str, Any]:
        """사업 계획서 템플릿 생성"""
        business_model = insights.get("business_model", {})
        marketing_strategy = insights.get("marketing_strategy", {})
        
        json_data = {
            "executive_summary": {
                "company_name": project.name,
                "mission": "혁신적인 기술로 사용자의 문제를 해결",
                "vision": "업계 선도 기업으로 성장"
            },
            "market_analysis": {
                "target_market": marketing_strategy.get("target_market", "디지털 서비스 시장"),
                "market_size": "성장하는 시장",
                "competitors": ["경쟁사 A", "경쟁사 B"]
            },
            "business_model": {
                "revenue_streams": [business_model.get("revenue_model", "구독형 서비스")],
                "pricing": business_model.get("pricing", "월 구독료")
            },
            "financial_projections": {
                "year1": {"revenue": "1억원", "users": "1,000명"},
                "year2": {"revenue": "5억원", "users": "5,000명"},
                "year3": {"revenue": "20억원", "users": "20,000명"}
            }
        }
        
        markdown = f"""# {project.name} 사업 계획서

## 사업 개요
- **회사명**: {project.name}
- **미션**: 혁신적인 기술로 사용자의 문제를 해결
- **비전**: 업계 선도 기업으로 성장

## 시장 분석
- **타겟 시장**: {marketing_strategy.get("target_market", "디지털 서비스 시장")}
- **시장 규모**: 성장하는 시장
- **주요 경쟁사**: 경쟁사 A, 경쟁사 B

## 비즈니스 모델
- **수익 모델**: {business_model.get("revenue_model", "구독형 서비스")}
- **가격 정책**: {business_model.get("pricing", "월 구독료")}

## 재무 계획
- **1년차**: 매출 1억원, 사용자 1,000명
- **2년차**: 매출 5억원, 사용자 5,000명  
- **3년차**: 매출 20억원, 사용자 20,000명
"""
        
        return {"json": json_data, "markdown": markdown}
    
    def _generate_investment_template(self, project: Project, insights: Dict[str, Any], collaboration: Dict[str, Any]) -> Dict[str, Any]:
        """투자 제안서 템플릿 생성"""
        json_data = {
            "investment_summary": {
                "funding_amount": "10억원",
                "funding_stage": "시드 라운드",
                "use_of_funds": ["제품 개발 60%", "마케팅 30%", "운영비 10%"]
            },
            "market_opportunity": {
                "tam": "1조원",
                "sam": "1000억원", 
                "som": "100억원"
            },
            "competitive_advantage": [
                "혁신적인 기술",
                "우수한 팀",
                "차별화된 서비스"
            ],
            "financial_highlights": {
                "projected_revenue_3y": "20억원",
                "projected_users_3y": "20,000명",
                "break_even": "2년차"
            },
            "team": {
                "founder": "창업자",
                "key_members": ["CTO", "CMO", "개발팀"]
            }
        }
        
        markdown = f"""# {project.name} 투자 제안서

## 투자 개요
- **투자 금액**: 10억원
- **투자 단계**: 시드 라운드
- **자금 용도**: 제품 개발 60%, 마케팅 30%, 운영비 10%

## 시장 기회
- **TAM (Total Addressable Market)**: 1조원
- **SAM (Serviceable Addressable Market)**: 1000억원
- **SOM (Serviceable Obtainable Market)**: 100억원

## 경쟁 우위
- 혁신적인 기술
- 우수한 팀
- 차별화된 서비스

## 재무 하이라이트
- **3년차 예상 매출**: 20억원
- **3년차 예상 사용자**: 20,000명
- **손익분기점**: 2년차

## 팀 구성
- **창업자**: 창업자
- **핵심 멤버**: CTO, CMO, 개발팀
"""
        
        return {"json": json_data, "markdown": markdown}
    
    def _generate_ui_template(self, project: Project, insights: Dict[str, Any], collaboration: Dict[str, Any]) -> Dict[str, Any]:
        """UI 설계서 템플릿 생성"""
        ui_requirements = insights.get("ui_requirements", ["반응형 디자인", "직관적인 인터페이스"])
        
        json_data = {
            "design_system": {
                "colors": {
                    "primary": "#2563eb",
                    "secondary": "#64748b",
                    "success": "#10b981",
                    "warning": "#f59e0b",
                    "error": "#ef4444"
                },
                "typography": {
                    "font_family": "Inter, sans-serif",
                    "sizes": {
                        "xs": "12px",
                        "sm": "14px",
                        "base": "16px",
                        "lg": "18px",
                        "xl": "20px"
                    }
                },
                "spacing": {
                    "xs": "4px",
                    "sm": "8px", 
                    "md": "16px",
                    "lg": "24px",
                    "xl": "32px"
                }
            },
            "components": [
                {
                    "name": "Button",
                    "variants": ["primary", "secondary", "outline"],
                    "sizes": ["sm", "md", "lg"]
                },
                {
                    "name": "Input",
                    "types": ["text", "email", "password"],
                    "states": ["default", "focus", "error"]
                }
            ],
            "pages": [
                {
                    "name": "홈페이지",
                    "layout": "헤더 + 메인 콘텐츠 + 푸터",
                    "components": ["Hero", "Features", "CTA"]
                },
                {
                    "name": "대시보드",
                    "layout": "사이드바 + 메인 콘텐츠",
                    "components": ["Navigation", "Stats", "Charts"]
                }
            ],
            "responsive_design": {
                "breakpoints": {
                    "mobile": "640px",
                    "tablet": "768px",
                    "desktop": "1024px"
                }
            }
        }
        
        markdown = f"""# {project.name} UI 설계서

## 디자인 시스템

### 컬러 팔레트
- **Primary**: #2563eb
- **Secondary**: #64748b
- **Success**: #10b981
- **Warning**: #f59e0b
- **Error**: #ef4444

### 타이포그래피
- **폰트**: Inter, sans-serif
- **크기**: 12px ~ 20px

### 간격 시스템
- xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px

## 컴포넌트

### Button
- **변형**: primary, secondary, outline
- **크기**: sm, md, lg

### Input
- **타입**: text, email, password
- **상태**: default, focus, error

## 페이지 레이아웃

### 홈페이지
- 헤더 + 메인 콘텐츠 + 푸터
- 컴포넌트: Hero, Features, CTA

### 대시보드
- 사이드바 + 메인 콘텐츠
- 컴포넌트: Navigation, Stats, Charts

## 반응형 디자인
- **Mobile**: 640px 이하
- **Tablet**: 768px 이하
- **Desktop**: 1024px 이상

## UI 요구사항
{chr(10).join([f"- {req}" for req in ui_requirements])}
"""
        
        return {"json": json_data, "markdown": markdown}
    
    def _generate_fsd_template(self, project: Project, insights: Dict[str, Any], collaboration: Dict[str, Any]) -> Dict[str, Any]:
        """기능 명세서 템플릿 생성"""
        features = insights.get("features", ["사용자 관리", "핵심 기능", "데이터 분석"])
        
        json_data = {
            "functional_specifications": [
                {
                    "id": "FS-001",
                    "name": "사용자 관리",
                    "description": "사용자 등록, 로그인, 프로필 관리 기능",
                    "user_stories": [
                        "사용자로서 계정을 생성할 수 있다",
                        "사용자로서 로그인할 수 있다",
                        "사용자로서 프로필을 수정할 수 있다"
                    ],
                    "acceptance_criteria": [
                        "이메일 중복 검사",
                        "비밀번호 암호화",
                        "로그인 세션 관리"
                    ]
                },
                {
                    "id": "FS-002",
                    "name": "핵심 기능",
                    "description": "서비스의 주요 기능 구현",
                    "user_stories": [
                        "사용자로서 주요 기능을 사용할 수 있다",
                        "사용자로서 데이터를 저장할 수 있다"
                    ],
                    "acceptance_criteria": [
                        "기능 정상 동작",
                        "데이터 무결성 보장"
                    ]
                }
            ],
            "business_rules": [
                "사용자는 하나의 이메일로만 가입 가능",
                "데이터는 실시간으로 동기화",
                "모든 작업은 로그로 기록"
            ],
            "data_flow": {
                "user_registration": [
                    "사용자 입력",
                    "유효성 검사",
                    "데이터베이스 저장",
                    "확인 이메일 발송"
                ]
            }
        }
        
        markdown = f"""# {project.name} 기능 명세서 (FSD)

## 기능 명세

### FS-001: 사용자 관리
**설명**: 사용자 등록, 로그인, 프로필 관리 기능

**사용자 스토리**:
- 사용자로서 계정을 생성할 수 있다
- 사용자로서 로그인할 수 있다
- 사용자로서 프로필을 수정할 수 있다

**수용 기준**:
- 이메일 중복 검사
- 비밀번호 암호화
- 로그인 세션 관리

### FS-002: 핵심 기능
**설명**: 서비스의 주요 기능 구현

**사용자 스토리**:
- 사용자로서 주요 기능을 사용할 수 있다
- 사용자로서 데이터를 저장할 수 있다

**수용 기준**:
- 기능 정상 동작
- 데이터 무결성 보장

## 비즈니스 규칙
- 사용자는 하나의 이메일로만 가입 가능
- 데이터는 실시간으로 동기화
- 모든 작업은 로그로 기록

## 데이터 플로우

### 사용자 등록 프로세스
1. 사용자 입력
2. 유효성 검사
3. 데이터베이스 저장
4. 확인 이메일 발송
"""
        
        return {"json": json_data, "markdown": markdown}
    
    def _generate_project_json(self, project: Project, insights: Dict[str, Any], collaboration: Dict[str, Any]) -> Dict[str, Any]:
        """완전한 project.json 생성"""
        return {
            "meta": {
                "project_id": project.id,
                "name": project.name,
                "version": "v1.0.0",
                "created_at": project.created_at.isoformat() if project.created_at else None,
                "updated_at": datetime.utcnow().isoformat(),
                "stack": insights.get("tech_stack", {
                    "frontend": "Next.js 14 / React 18",
                    "backend": "FastAPI 0.111",
                    "db": "SQLite (dev) → PostgreSQL (prod)",
                    "realtime": "Socket.IO",
                    "deploy": "Replit + Docker"
                })
            },
            "founder_input": project.founder_input,
            "goals": insights.get("goals", ["사용자 만족도 향상", "시장 점유율 확대"]),
            "personas": [
                {
                    "id": "U1",
                    "name": user,
                    "goals": ["서비스 이용", "문제 해결"],
                    "pains": ["복잡한 인터페이스", "느린 응답"]
                } for user in insights.get("target_users", ["일반 사용자"])[:3]
            ],
            "features": [
                {
                    "id": f"F-{i+1:02d}",
                    "name": feature,
                    "priority": "MUST" if i < 3 else "SHOULD",
                    "desc": f"{feature} 구현"
                } for i, feature in enumerate(insights.get("features", ["핵심 기능"])[:5])
            ],
            "collaboration_result": {
                "session_id": collaboration.get("session_id"),
                "messages": collaboration.get("messages", []),
                "status": collaboration.get("status", "completed"),
                "generated_at": datetime.utcnow().isoformat()
            },
            "insights": insights
        }