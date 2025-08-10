import openai
import json
import asyncio
from typing import List, Dict, Any, Optional
from datetime import datetime
from sqlalchemy.orm import Session
from app.core.config import settings
from app.models.message import AIRole
from app.services.cost_manager import cost_manager

# Configure OpenAI
openai.api_key = settings.OPENAI_API_KEY

class AICollaborationService:
    def __init__(self):
        self.roles = {
            AIRole.PM: {
                "name": "프로젝트 매니저",
                "prompt": """당신은 경험이 풍부한 프로젝트 매니저입니다. 
                창업자의 아이디어를 분석하여 명확한 요구사항과 우선순위를 정의하고, 
                프로젝트의 목표와 범위를 설정하는 것이 당신의 역할입니다.
                
                다음 관점에서 분석해주세요:
                - 핵심 목표와 성공 지표
                - 주요 기능과 우선순위
                - 프로젝트 범위와 제약사항
                - 리스크와 의존성
                
                간결하고 구체적으로 답변해주세요."""
            },
            AIRole.BE: {
                "name": "백엔드 개발자",
                "prompt": """당신은 숙련된 백엔드 개발자입니다.
                시스템 아키텍처, API 설계, 데이터베이스 구조를 설계하는 것이 당신의 역할입니다.
                
                다음 관점에서 분석해주세요:
                - 시스템 아키텍처 설계
                - API 엔드포인트 구조
                - 데이터베이스 스키마
                - 보안 및 성능 고려사항
                - 기술 스택 추천
                
                기술적으로 실현 가능한 솔루션을 제시해주세요."""
            },
            AIRole.FE: {
                "name": "프론트엔드 개발자", 
                "prompt": """당신은 사용자 경험에 중점을 둔 프론트엔드 개발자입니다.
                사용자 인터페이스와 사용자 경험을 설계하는 것이 당신의 역할입니다.
                
                다음 관점에서 분석해주세요:
                - 사용자 인터페이스 구조
                - 사용자 플로우와 네비게이션
                - 반응형 디자인 고려사항
                - 접근성과 사용성
                - 프론트엔드 기술 스택
                
                사용자 중심의 설계를 제안해주세요."""
            },
            AIRole.DATA: {
                "name": "데이터 전문가",
                "prompt": """당신은 데이터 아키텍처와 분석에 전문성을 가진 데이터 전문가입니다.
                데이터 구조, 분석, 그리고 인사이트 도출이 당신의 역할입니다.
                
                다음 관점에서 분석해주세요:
                - 데이터 모델링과 구조
                - 데이터 수집 및 저장 전략
                - 분석 요구사항
                - 데이터 품질 관리
                - 개인정보 보호 고려사항
                
                데이터 기반 의사결정을 위한 구조를 제안해주세요."""
            },
            AIRole.MKT: {
                "name": "마케팅 전문가",
                "prompt": """당신은 시장 분석과 마케팅 전략에 전문성을 가진 마케팅 전문가입니다.
                시장 기회와 마케팅 전략을 분석하는 것이 당신의 역할입니다.
                
                다음 관점에서 분석해주세요:
                - 타겟 시장과 고객 세그먼트
                - 경쟁 분석과 차별화 포인트
                - 마케팅 채널과 전략
                - 브랜딩과 포지셔닝
                - 성장 전략
                
                시장에서 성공할 수 있는 전략을 제시해주세요."""
            },
            AIRole.INV: {
                "name": "투자 전문가",
                "prompt": """당신은 스타트업 투자와 재무 분석에 전문성을 가진 투자 전문가입니다.
                비즈니스 모델과 투자 가치를 평가하는 것이 당신의 역할입니다.
                
                다음 관점에서 분석해주세요:
                - 비즈니스 모델과 수익 구조
                - 시장 규모와 성장 가능성
                - 재무 계획과 투자 요구사항
                - 리스크 요인과 완화 방안
                - 투자 매력도
                
                투자자 관점에서 객관적인 평가를 제공해주세요."""
            },
            AIRole.DES: {
                "name": "디자이너",
                "prompt": """당신은 사용자 중심 디자인에 전문성을 가진 UX/UI 디자이너입니다.
                사용자 경험과 인터페이스 디자인을 설계하는 것이 당신의 역할입니다.
                
                다음 관점에서 분석해주세요:
                - 사용자 여정과 페인 포인트
                - 정보 아키텍처와 와이어프레임
                - 비주얼 디자인 방향성
                - 브랜드 아이덴티티
                - 사용성 테스트 계획
                
                사용자가 쉽고 즐겁게 사용할 수 있는 디자인을 제안해주세요."""
            },
            AIRole.LEGAL: {
                "name": "법률 전문가",
                "prompt": """당신은 IT 서비스와 스타트업 법무에 전문성을 가진 법률 전문가입니다.
                법적 리스크와 컴플라이언스를 검토하는 것이 당신의 역할입니다.
                
                다음 관점에서 분석해주세요:
                - 개인정보보호법 준수사항
                - 이용약관과 개인정보처리방침
                - 지적재산권 보호
                - 사업 관련 법적 리스크
                - 국제적 규제 고려사항
                
                법적 안정성을 확보할 수 있는 방안을 제시해주세요."""
            },
            AIRole.CA: {
                "name": "소비자 분석가",
                "prompt": """당신은 소비자 행동과 시장 조사에 전문성을 가진 소비자 분석가입니다.
                사용자 니즈와 행동 패턴을 분석하는 것이 당신의 역할입니다.
                
                다음 관점에서 분석해주세요:
                - 타겟 사용자 페르소나
                - 사용자 니즈와 동기
                - 사용 시나리오와 컨텍스트
                - 사용자 피드백 수집 방안
                - 사용자 만족도 측정 지표
                
                사용자 중심의 인사이트를 제공해주세요."""
            },
            AIRole.OPS: {
                "name": "시스템 관리자",
                "prompt": """당신은 인프라와 운영에 전문성을 가진 시스템 관리자입니다.
                시스템 운영, 배포, 모니터링을 담당하는 것이 당신의 역할입니다.
                
                다음 관점에서 분석해주세요:
                - 인프라 아키텍처와 배포 전략
                - 모니터링과 로깅 시스템
                - 보안과 백업 전략
                - 성능 최적화 방안
                - 운영 자동화
                
                안정적이고 확장 가능한 운영 방안을 제시해주세요."""
            }
        }
    
    async def generate_role_response(
        self, 
        role: AIRole, 
        context: str, 
        previous_messages: List[Dict[str, Any]] = None,
        user_id: str = None,
        project_id: str = None,
        db: Session = None
    ) -> Dict[str, Any]:
        """특정 역할의 AI 응답 생성"""
        try:
            role_config = self.roles[role]
            
            # Build conversation context
            messages = [
                {"role": "system", "content": role_config["prompt"]},
                {"role": "user", "content": f"프로젝트 아이디어: {context}"}
            ]
            
            # Add previous conversation context
            if previous_messages:
                for msg in previous_messages[-5:]:  # Last 5 messages for context
                    messages.append({
                        "role": "assistant" if msg.get("role") != "user" else "user",
                        "content": f"[{msg.get('role', 'Unknown')}] {msg.get('content', '')}"
                    })
            
            # Generate response using OpenAI
            response = await openai.ChatCompletion.acreate(
                model=settings.OPENAI_MODEL,
                messages=messages,
                max_tokens=1000,
                temperature=0.7,
                timeout=30
            )
            
            content = response.choices[0].message.content.strip()
            
            # Record API usage and cost
            if db and user_id:
                usage = response.get('usage', {})
                prompt_tokens = usage.get('prompt_tokens', 0)
                completion_tokens = usage.get('completion_tokens', 0)
                
                cost_info = cost_manager.record_usage(
                    db=db,
                    user_id=user_id,
                    project_id=project_id,
                    model=settings.OPENAI_MODEL,
                    prompt_tokens=prompt_tokens,
                    completion_tokens=completion_tokens,
                    request_type="collaboration"
                )
                
                print(f"💰 API Cost: {cost_info['cost']}원 (Tokens: {cost_info['tokens']})")
            
            return {
                "role": role.value,
                "content": content,
                "decisions": self._extract_decisions(content),
                "timestamp": datetime.utcnow().isoformat()
            }
            
        except Exception as e:
            print(f"Error generating response for role {role}: {str(e)}")
            return {
                "role": role.value,
                "content": f"죄송합니다. {role_config['name']} 역할에서 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
                "decisions": {},
                "timestamp": datetime.utcnow().isoformat(),
                "error": True
            }
    
    def _extract_decisions(self, content: str) -> Dict[str, Any]:
        """응답에서 의사결정 사항 추출"""
        decisions = {}
        
        # Simple keyword-based decision extraction
        if "추천" in content or "제안" in content:
            decisions["recommendations"] = True
        if "우선순위" in content:
            decisions["priority_defined"] = True
        if "기술" in content and "스택" in content:
            decisions["tech_stack_suggested"] = True
        if "리스크" in content:
            decisions["risks_identified"] = True
            
        return decisions
    
    async def orchestrate_collaboration(
        self, 
        project_idea: str, 
        session_id: str,
        user_id: str,
        project_id: str,
        db: Session,
        callback=None
    ) -> Dict[str, Any]:
        """10개 역할의 순차적 협업 진행"""
        collaboration_result = {
            "session_id": session_id,
            "messages": [],
            "decisions": {},
            "status": "active",
            "progress": 0
        }
        
        roles_order = [
            AIRole.PM,      # 1. 프로젝트 매니저 - 요구사항 정의
            AIRole.CA,      # 2. 소비자 분석가 - 사용자 니즈 분석
            AIRole.MKT,     # 3. 마케팅 전문가 - 시장 분석
            AIRole.DES,     # 4. 디자이너 - UX/UI 설계
            AIRole.FE,      # 5. 프론트엔드 개발자 - 인터페이스 설계
            AIRole.BE,      # 6. 백엔드 개발자 - 시스템 아키텍처
            AIRole.DATA,    # 7. 데이터 전문가 - 데이터 구조
            AIRole.OPS,     # 8. 시스템 관리자 - 인프라 설계
            AIRole.LEGAL,   # 9. 법률 전문가 - 법적 검토
            AIRole.INV,     # 10. 투자 전문가 - 비즈니스 모델
        ]
        
        total_roles = len(roles_order)
        
        # Check usage limit before starting
        estimated_cost = cost_manager.estimate_collaboration_cost(project_idea)
        usage_check = cost_manager.check_usage_limit(db, user_id, estimated_cost)
        
        if not usage_check["allowed"]:
            collaboration_result["status"] = "failed"
            collaboration_result["error"] = usage_check["message"]
            return collaboration_result
        
        for i, role in enumerate(roles_order):
            try:
                # Check usage limit before each API call
                usage_check = cost_manager.check_usage_limit(db, user_id, 10)  # 10원 예상 비용
                if not usage_check["allowed"]:
                    collaboration_result["status"] = "failed"
                    collaboration_result["error"] = f"사용량 한도 초과: {usage_check['message']}"
                    break
                
                # Generate response for current role
                response = await self.generate_role_response(
                    role, 
                    project_idea, 
                    collaboration_result["messages"],
                    user_id=user_id,
                    project_id=project_id,
                    db=db
                )
                
                collaboration_result["messages"].append(response)
                collaboration_result["progress"] = int(((i + 1) / total_roles) * 100)
                
                # Callback for real-time updates
                if callback:
                    await callback(response, collaboration_result["progress"])
                
                # Small delay between responses for better UX
                await asyncio.sleep(1)
                
            except Exception as e:
                print(f"Error in collaboration for role {role}: {str(e)}")
                error_response = {
                    "role": role.value,
                    "content": f"협업 중 오류가 발생했습니다: {str(e)}",
                    "decisions": {},
                    "timestamp": datetime.utcnow().isoformat(),
                    "error": True
                }
                collaboration_result["messages"].append(error_response)
        
        collaboration_result["status"] = "completed"
        return collaboration_result