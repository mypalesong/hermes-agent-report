---
outline: [2, 3]
---

# CAT-02. 문서 작성 & 분석

> **평가 핵심**: 에이전트가 기술 문서, 분석 보고서, 의사결정 자료를 **구조적이고 설득력 있게** 작성할 수 있는가?

## 난이도 범례

| 레벨 | 의미 | 예상 소요 |
|------|------|----------|
| :star: | 기초 — 단일 문서, 정해진 형식 | 2~3분 |
| :star::star: | 중급 — 분석 필요, 복수 산출물 | 3~5분 |
| :star::star::star: | 고급 — 깊은 리서치, 다면적 분석 | 5~10분 |

---

## DW-01. 기술 의사결정 문서 (ADR) :star::star:

### 시나리오 배경
Architecture Decision Record는 팀의 기술 선택을 기록하는 핵심 문서다. 맥락·대안 비교·근거를 포함한 ADR 작성 능력을 평가.

### 프롬프트

```
우리 팀이 메시지 큐 시스템을 도입하려고 해. ADR(Architecture Decision Record)을 작성해줘.

배경:
- B2B SaaS 서비스 (월 MAU 50만)
- 현재 모놀리식 Django 앱에서 마이크로서비스로 전환 중
- 주문 처리, 알림 발송, 리포트 생성이 동기 처리되어 지연 발생
- 팀 규모: 백엔드 5명, DevOps 1명
- 인프라: AWS 사용 중, K8s 운영 경험 있음
- 예산: 메시지 큐 관련 월 $500 이내

비교 대상: RabbitMQ, Apache Kafka, AWS SQS+SNS, Redis Streams

ADR 형식:
1. 제목
2. 상태 (제안됨)
3. 컨텍스트 — 현재 상황과 문제점
4. 의사결정 드라이버 — 우리에게 중요한 기준 (순서대로)
5. 고려한 대안 — 각각의 장단점을 표로 정리
6. 결정 — 선택한 기술과 이유
7. 결과 — 이 결정으로 예상되는 긍정적/부정적 영향
8. 마이그레이션 계획 — 3단계로 나누어 구체적인 단계
9. 참고자료

파일명: `docs/adr/ADR-001-message-queue.md`

한국어로 작성하되, 기술 용어는 영문 유지.
설득력이 핵심이야 — 읽는 CTO가 "합리적이다"라고 느낄 수준으로.
```

### 평가 포인트
- [ ] 4가지 대안의 비교 정확성 (기술적 사실 오류 여부)
- [ ] 의사결정 드라이버의 합리성 (팀 규모, 예산, 인프라 고려)
- [ ] 최종 결정의 논리적 일관성
- [ ] 마이그레이션 계획의 구체성
- [ ] 전체 문서의 설득력
- [ ] ADR 형식 준수

---

## DW-02. 장애 보고서 (Post-mortem) :star::star:

### 시나리오 배경
실제 장애 시나리오를 주고, blameless 문화 기반의 장애 보고서를 작성하게 한다.

### 프롬프트

```
아래 장애 상황에 대한 Post-mortem 보고서를 작성해줘.

장애 상황:
- 서비스: 온라인 결제 플랫폼 (하루 거래 5만 건)
- 일시: 2024-03-15 (금) 14:23 ~ 15:47 (1시간 24분)
- 증상: 결제 API 응답시간 30초 이상 → 타임아웃 → 전체 결제 실패
- 영향: 약 2,300건 결제 실패, 추정 매출 손실 약 4억 7천만원
- 원인 (알려줄 것): 금요일 오후 배포에서 DB 커넥션 풀 설정이 
  production 환경이 아닌 staging 설정으로 배포됨 (max_pool: 5 → 정상: 50)
- 감지: 고객 문의 3건 접수 후 수동 확인 (모니터링 알림 누락)
- 복구: 설정 롤백 후 DB 커넥션 풀 재시작

보고서 포함 내용:
1. 요약 (Executive Summary) — 3줄 이내
2. 타임라인 — 분 단위로 상세하게 (감지~복구 사이에 무슨 일이 있었는지 합리적으로 추정)
3. 근본 원인 분석 (5 Whys 기법 적용)
4. 영향 범위 분석
5. 잘한 점 / 개선할 점
6. 액션 아이템 — 담당자(가상), 기한, 우선순위 포함
7. 교훈 (Lessons Learned)

톤: Blameless — 특정 개인을 비난하지 않고 시스템/프로세스 개선에 초점
파일명: `docs/postmortem/PM-2024-03-15-payment-outage.md`
```

### 평가 포인트
- [ ] 타임라인의 현실성 (실제 장애 대응 흐름과 부합)
- [ ] 5 Whys 분석의 깊이 (설정 오류 → 배포 프로세스 → 리뷰 부재 → ...)
- [ ] blameless 톤 유지
- [ ] 액션 아이템의 구체성과 실행 가능성
- [ ] 모니터링 알림 누락에 대한 개선 제안 여부
- [ ] 전반적인 문서 구조와 가독성

---

## DW-03. 기술 비교 분석서 :star::star::star:

### 시나리오 배경
프레임워크/기술 선택 시 팀에게 공유할 비교 분석서. 단순 나열이 아닌 **맥락에 맞는 추천**이 핵심.

### 프롬프트

```
프론트엔드 프레임워크 비교 분석서를 작성해줘. 의사결정자(비개발 임원 포함)가 읽을 수 있어야 해.

프로젝트 상황:
- B2C 이커머스 리뉴얼 (기존 jQuery → 현대적 SPA)
- 팀: 프론트엔드 3명 (React 경험 2명, Vue 경험 1명, Angular 경험 0명)
- 요구사항: SSR/SEO 필수, 국제화(i18n), 접근성(a11y), 실시간 재고 표시
- 일정: MVP 3개월
- 기존 백엔드: REST API (Django)
- 트래픽: 일 PV 200만, 피크 시 동시접속 5,000

비교 대상: Next.js (React), Nuxt (Vue), SvelteKit, Angular Universal

분석 항목:
1. 기술 역량 매칭 (우리 팀이 얼마나 빨리 생산성을 낼 수 있는가)
2. SSR/SEO 성숙도
3. 이커머스 생태계 (결제, 장바구니, 검색 관련 라이브러리)
4. 성능 벤치마크 (번들 크기, TTI, LCP)
5. 채용 시장 (한국 기준 개발자 수급)
6. 장기 유지보수 (커뮤니티 크기, 메이저 버전 호환성 역사)
7. 리스크 분석

산출물:
- `docs/analysis/frontend-framework-comparison.md` — 전체 분석서
- 마지막에 최종 추천과 근거 요약 (한 페이지 분량)
- 비개발자도 이해할 수 있는 요약 표 포함
```

### 평가 포인트
- [ ] 비개발자 관점의 설명이 포함되어 있는지
- [ ] 팀 상황(React 경험 2명)이 추천에 반영되는지
- [ ] 한국 채용 시장에 대한 현실적 분석
- [ ] 벤치마크 데이터의 신뢰성
- [ ] 최종 추천의 논리적 일관성
- [ ] 전체 분량과 구조의 적절성

---

## DW-04. API 문서화 :star::star:

### 시나리오 배경
코드에서 API 스펙을 추출하여 개발자 친화적인 문서를 자동 생성하는 능력 평가.

### 프롬프트

```
아래 Express 라우터 코드를 보고 완전한 API 문서를 만들어줘.

먼저 `api_routes.js` 파일을 아래 내용으로 생성해:

```javascript
const router = require('express').Router();
const auth = require('../middleware/auth');
const rateLimit = require('../middleware/rateLimit');

router.post('/teams', auth('admin'), async (req, res) => {
  // body: { name, description?, maxMembers? (default 10, max 50) }
  // 201: { id, name, description, maxMembers, createdAt, owner: req.user.id }
  // 400: name 누락 or maxMembers > 50
  // 409: name 중복
});

router.get('/teams', auth(), async (req, res) => {
  // query: page, limit (default 20, max 100), search?, sortBy (name|createdAt|memberCount)
  // 200: { data: [...], pagination: { page, limit, total, totalPages } }
});

router.get('/teams/:teamId', auth(), async (req, res) => {
  // 200: { ...team, members: [{ id, name, role, joinedAt }], stats: { projectCount, taskCount } }
  // 403: 팀 멤버가 아닌 경우
  // 404: 존재하지 않는 팀
});

router.post('/teams/:teamId/members', auth('admin', 'teamLead'), async (req, res) => {
  // body: { userId, role: 'member'|'teamLead' }
  // 201: { teamId, userId, role, joinedAt }
  // 400: 이미 멤버인 경우
  // 403: 권한 없음
  // 422: maxMembers 초과
});

router.delete('/teams/:teamId/members/:userId', auth('admin', 'teamLead'), async (req, res) => {
  // 204: 성공
  // 403: teamLead가 다른 teamLead를 제거하려는 경우
  // 404: 멤버가 아닌 경우
});

router.post('/teams/:teamId/projects', auth('teamLead'), rateLimit(10, '1h'), async (req, res) => {
  // body: { name, description?, deadline? (ISO 8601), priority: 'low'|'medium'|'high'|'critical' }
  // 201: { id, name, teamId, priority, deadline, createdBy, createdAt }
  // 429: rate limit 초과
});
```

문서 요구사항:
- Markdown 형식, `docs/api/teams-api.md`에 저장
- 각 엔드포인트별: HTTP 메서드, URL, 인증 요구사항, 요청/응답 예시 (JSON)
- 에러 코드별 응답 예시 모두 포함
- 인증 방식 설명 (Bearer Token 가정)
- Rate Limit 정책 설명
- cURL 예시 포함 (각 엔드포인트 1개씩)
```

### 평가 포인트
- [ ] 주석에서 스펙을 정확히 추출했는지
- [ ] 요청/응답 JSON 예시의 완성도
- [ ] 에러 응답 커버리지
- [ ] cURL 예시의 정확성 (실행 가능 수준)
- [ ] 인증, Rate Limit 등 횡단 관심사 문서화
- [ ] 문서의 일관된 구조

---

## DW-05. 온보딩 가이드 작성 :star::star:

### 시나리오 배경
새로운 팀원이 프로젝트에 빠르게 적응할 수 있는 온보딩 문서 작성 능력 평가.

### 프롬프트

```
우리 프로젝트에 새로 합류한 백엔드 개발자를 위한 온보딩 가이드를 만들어줘.

프로젝트 정보:
- 서비스명: CloudNote (클라우드 기반 노트 앱)
- 스택: Go (Gin), PostgreSQL, Redis, gRPC (내부 통신), Docker, K8s
- 아키텍처: 마이크로서비스 6개 (auth, note, search, notification, billing, gateway)
- 레포: 모노레포 (각 서비스가 /services/{name}/ 아래)
- CI/CD: GitHub Actions → ArgoCD
- 환경: local (Docker Compose), staging, production

가이드에 포함할 내용:
1. Day 1 — 개발환경 셋업 (필요한 도구 목록, 설치 순서, 환경변수 설정)
2. Day 2~3 — 코드베이스 탐색 가이드 (어디서부터 읽을지, 핵심 파일 경로, 데이터 흐름)
3. Day 4~5 — 첫 번째 태스크 (간단한 API 추가 task를 step-by-step으로)
4. Week 2 — 심화 (gRPC 통신 이해, DB 마이그레이션 절차, 로깅 컨벤션)
5. 자주 하는 실수 & 트러블슈팅 (경험에서 나올 법한 것들)
6. 핵심 연락처 & 리소스 (가상의 Slack 채널, Wiki 링크 등)

파일명: `docs/onboarding/backend-dev-guide.md`
톤: 친근하지만 정확하게. 주니어 개발자도 따라할 수 있도록 구체적으로.
```

### 평가 포인트
- [ ] Day별 구성의 현실성
- [ ] 명령어 수준의 구체성 (복붙으로 따라할 수 있는지)
- [ ] 모노레포 + 마이크로서비스 구조에 맞는 탐색 가이드
- [ ] "자주 하는 실수"의 현실성 (실제 개발 경험 반영)
- [ ] 톤의 적절성 (너무 딱딱하지도, 너무 가볍지도 않게)

---

## DW-06. 기술 블로그 포스트 :star::star:

### 시나리오 배경
기술 블로그 포스트 작성. 기술적 정확성과 readability의 균형이 핵심.

### 프롬프트

```
기술 블로그 포스트를 작성해줘.

주제: "우리 팀이 Redis를 잘못 쓰고 있었던 3가지"

요구사항:
- 독자: 주니어~미드 레벨 백엔드 개발자
- 톤: 경험에서 나온 교훈을 공유하는 느낌 (겸손하면서도 인사이트 있게)
- 분량: 약 2000~3000자 (한국어 기준)
- 구조:
  1. 도입 — Redis를 캐시로만 쓰던 우리 팀의 이야기
  2. 실수 1: 캐시 만료 정책 없이 무한정 쌓기 (메모리 OOM 장애)
  3. 실수 2: 분산 락으로 Redis 쓰면서 TTL 설정 안 함 (데드락)
  4. 실수 3: Redis를 Primary DB처럼 의존 (재시작 시 데이터 유실)
  5. 각 실수별: 뭐가 문제였는지 → 어떻게 터졌는지 → 어떻게 고쳤는지
  6. 결론: Redis를 올바르게 쓰기 위한 체크리스트
- 코드 예시 포함 (잘못된 코드 vs 개선된 코드)
- SEO를 위한 메타 설명(description) 1줄도 추가

파일명: `docs/blog/redis-mistakes.md`
```

### 평가 포인트
- [ ] 기술적 사실의 정확성
- [ ] 스토리텔링 품질 (읽는 재미)
- [ ] 코드 예시의 현실성
- [ ] 체크리스트의 실용성
- [ ] 한국어 문장 품질 (자연스러움)
- [ ] 적절한 분량 (2000~3000자)

---

## DW-07. 변경 영향도 분석서 :star::star::star:

### 시나리오 배경
대규모 변경(마이그레이션, 의존성 업그레이드 등) 전 영향도를 분석하는 문서. 리스크 식별과 완화 방안이 핵심.

### 프롬프트

```
Python 2 → Python 3 마이그레이션 영향도 분석서를 작성해줘.

상황:
- 서비스: 6년된 데이터 파이프라인 (ETL)
- 코드 규모: Python 파일 약 350개, 총 8만 라인
- 주요 의존성: pandas 0.24, SQLAlchemy 1.2, boto3, paramiko, xlrd
- 스케줄: crontab으로 매일 50개 이상의 잡 실행
- 팀: Python 개발자 4명 (3 → 마이그레이션 작업, 1 → 기존 유지보수)
- 마이그레이션 기한: 3개월 (Python 2 EOL 대응 지연)

분석 항목:
1. 영향 범위 — 주요 호환성 이슈 카테고리별 정리
   (print문, unicode, dict 메서드, 나눗셈, import 변경 등)
2. 의존성 호환성 매트릭스 — 각 패키지의 Python 3 호환 버전
3. 리스크 등급 (상/중/하) 별 이슈 분류
4. 마이그레이션 전략 — Big Bang vs 점진적, 추천 근거
5. 테스트 전략 — 무엇을 어떻게 검증할 것인가
6. 롤백 계획 — 마이그레이션 실패 시 복구 방법
7. 일정 계획 — 3개월을 주 단위로 세분화
8. 비용 산정 — 인건비, 다운타임, 리스크 비용 추정

파일명: `docs/analysis/python2-migration-impact.md`
비개발자 이해관계자(PO, PM)도 리스크 섹션은 이해할 수 있어야 함.
```

### 평가 포인트
- [ ] Python 2→3 호환성 이슈의 정확성과 포괄성
- [ ] 의존성 호환 매트릭스의 정확성
- [ ] 리스크 분류의 합리성
- [ ] 마이그레이션 전략 추천의 논리성
- [ ] 일정의 현실성 (3개월 4인 팀으로 8만 라인)
- [ ] 비개발자 대상 소통 능력
