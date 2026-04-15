---
outline: [2, 3]
---

# CAT-06. API & 외부 통합

> **평가 핵심**: 에이전트가 REST API를 설계하고, 외부 서비스와 안전하게 연동할 수 있는가?

## 난이도 범례

| 레벨 | 의미 | 예상 소요 |
|------|------|----------|
| :star: | 기초 — 단일 API, 단순 CRUD | 2~3분 |
| :star::star: | 중급 — 인증, 에러 처리, 복수 엔드포인트 | 3~5분 |
| :star::star::star: | 고급 — 외부 연동, 비동기, 복합 플로우 | 5~10분 |

---

## AI-01. OpenAPI 스펙 → 서버 + 클라이언트 :star::star::star:

### 시나리오 배경
OpenAPI 스펙을 기반으로 서버와 클라이언트를 동시에 생성하는 능력.

### 프롬프트

```
아래 OpenAPI 3.0 스펙을 작성하고, 이 스펙으로부터 서버와 클라이언트를 만들어줘.

서비스: 온라인 설문조사(Survey) API

[1단계] `openapi.yaml` 작성
엔드포인트:
- POST /surveys — 설문 생성 (제목, 설명, 질문 목록)
  - 질문 타입: single_choice, multiple_choice, text, rating(1-5)
- GET /surveys — 목록 (pagination, status 필터)
- GET /surveys/{id} — 상세 (질문+응답 통계 포함)
- POST /surveys/{id}/publish — 게시 (draft→published, 게시 후 질문 수정 불가)
- POST /surveys/{id}/responses — 응답 제출
  - 필수 질문 미응답 시 400
  - 이미 응답한 user는 409
- GET /surveys/{id}/results — 통계 (질문별 응답 분포, 총 응답자 수)

인증: Bearer Token (JWT)
에러 형식: RFC 7807 Problem Details

[2단계] 서버 구현 (`server/`)
- Node.js + Express
- 메모리 저장소 (Map 기반, DB 없이)
- openapi.yaml과 정확히 일치하는 요청/응답
- 입력 유효성 검사 (ajv 또는 직접 구현)
- JWT 검증 미들웨어 (실제 검증은 시뮬레이션)

[3단계] 클라이언트 SDK (`client/`)
- TypeScript 클라이언트 라이브러리
- 각 엔드포인트에 대응하는 메서드
- 타입 정의 (Survey, Question, Response, SurveyResult 등)
- 에러 처리 (SurveyApiError 클래스)
- 사용 예제 (`client/example.ts`)

[4단계] 통합 테스트
- 서버를 띄우고 클라이언트로 전체 플로우 테스트:
  설문 생성 → 게시 → 응답 제출 3건 → 결과 조회
```

### 평가 포인트
- [ ] OpenAPI 스펙의 완성도 (스키마, 에러 정의, 예시)
- [ ] 서버가 스펙과 정확히 일치하는지
- [ ] 클라이언트 타입 정의의 정확성
- [ ] RFC 7807 에러 형식 준수
- [ ] 통합 테스트의 커버리지
- [ ] 전체 파이프라인 실행 가능성

---

## AI-02. 인증 플로우 구현 :star::star::star:

### 시나리오 배경
실전 수준의 인증/인가 시스템 구현.

### 프롬프트

```
JWT 기반 인증 시스템을 Node.js로 구현해줘.

기능:
1. 회원가입 (POST /auth/register)
   - email + password (bcrypt 해시)
   - 비밀번호 강도 검사: 8자 이상, 대소문자+숫자+특수문자
   
2. 로그인 (POST /auth/login)
   - Access Token (15분) + Refresh Token (7일) 발급
   - Refresh Token은 httpOnly 쿠키로 설정
   
3. 토큰 갱신 (POST /auth/refresh)
   - Refresh Token으로 새 Access Token 발급
   - Refresh Token Rotation (사용된 RT는 즉시 무효화)
   
4. 로그아웃 (POST /auth/logout)
   - 해당 사용자의 모든 Refresh Token 무효화
   
5. 비밀번호 변경 (PUT /auth/password)
   - 현재 비밀번호 확인 필수
   - 변경 시 모든 세션 무효화 (다른 기기 로그아웃)

6. RBAC (Role-Based Access Control)
   - 역할: user, editor, admin
   - 미들웨어: requireRole('admin', 'editor')
   - 테스트용 보호된 엔드포인트 3개

보안 요구사항:
- Rate Limiting: 로그인 5회 실패 시 5분 잠금
- Token Blacklist: 로그아웃된 토큰으로 접근 시 401
- Timing-safe comparison (타이밍 공격 방지)
- 민감 정보 로깅 금지 (password 필드 마스킹)

구조: auth/ 디렉토리에 모듈별로 분리
테스트: 각 시나리오별 통합 테스트 (supertest)
- 정상 플로우: 가입→로그인→보호된 리소스 접근→로그아웃
- 비정상 플로우: 만료된 토큰, 잘못된 비밀번호, 권한 없는 접근
```

### 평가 포인트
- [ ] JWT 구현의 정확성 (Access + Refresh 분리)
- [ ] Refresh Token Rotation 구현
- [ ] bcrypt 해시 사용
- [ ] Rate Limiting 구현
- [ ] RBAC 미들웨어
- [ ] 보안 요구사항 준수
- [ ] 테스트의 시나리오 커버리지

---

## AI-03. 웹훅 수신 서버 :star::star:

### 시나리오 배경
외부 서비스의 웹훅을 수신하고 처리하는 서버 구현.

### 프롬프트

```
GitHub/Stripe/Slack 등의 웹훅을 수신하는 범용 웹훅 서버를 만들어줘.

`webhook_server.py` (FastAPI):

1. 웹훅 수신 엔드포인트
   - POST /webhooks/{provider} — provider: github, stripe, slack, generic
   - 각 provider별 서명 검증:
     - GitHub: X-Hub-Signature-256 (HMAC-SHA256)
     - Stripe: Stripe-Signature (타임스탬프 + 서명)
     - Slack: X-Slack-Signature (v0=sha256)
     - Generic: 서명 검증 없음
   - 서명 검증 실패 시 403

2. 이벤트 라우팅
   - GitHub: push, pull_request, issues 이벤트 분기 처리
   - Stripe: payment_intent.succeeded, payment_intent.failed, customer.subscription.updated
   - 각 이벤트별 핸들러 함수 (console 출력으로 시뮬레이션)

3. 이벤트 저장
   - SQLite에 모든 수신 이벤트 기록
   - columns: id, provider, event_type, payload(JSON), received_at, signature_valid, processed

4. 재시도 로직
   - 핸들러 실패 시 exponential backoff로 3회 재시도
   - 최종 실패 시 dead_letter 테이블에 저장

5. 관리 API
   - GET /webhooks/events — 이벤트 이력 조회 (pagination, provider/type 필터)
   - GET /webhooks/events/{id}/replay — 이벤트 재처리
   - GET /webhooks/stats — provider별 성공/실패 통계

6. 설정
   - 각 provider의 시크릿 키는 환경변수로 관리
   - `config.py`에서 로드

테스트:
- 각 provider의 서명 생성 → 검증 테스트
- 잘못된 서명 → 403 테스트
- 재시도 로직 테스트
- curl 예제 5개 (README에 포함)
```

### 평가 포인트
- [ ] HMAC 서명 검증 구현 (3가지 provider)
- [ ] 이벤트 라우팅의 확장성
- [ ] Exponential backoff 재시도 구현
- [ ] Dead letter queue 개념 구현
- [ ] SQLite 스키마의 적절성
- [ ] curl 예제의 실행 가능성

---

## AI-04. GraphQL 스키마 설계 & 구현 :star::star:

### 시나리오 배경
REST가 아닌 GraphQL API 설계 능력.

### 프롬프트

```
도서관 관리 시스템의 GraphQL API를 만들어줘.

스키마:
```graphql
type Book {
  id: ID!
  title: String!
  author: Author!
  isbn: String!
  publishedYear: Int
  genre: [String!]!
  copies: Int!
  availableCopies: Int!
  borrowHistory: [BorrowRecord!]!
}

type Author {
  id: ID!
  name: String!
  nationality: String
  books: [Book!]!
  totalBooks: Int!
}

type Member {
  id: ID!
  name: String!
  email: String!
  memberSince: String!
  currentBorrows: [BorrowRecord!]!
  borrowHistory: [BorrowRecord!]!
  overdueBooksCount: Int!
}

type BorrowRecord {
  id: ID!
  book: Book!
  member: Member!
  borrowDate: String!
  dueDate: String!
  returnDate: String
  isOverdue: Boolean!
}
```

구현 (Node.js + Apollo Server 또는 graphql-yoga):
1. 위 스키마를 구현하되, 메모리 저장소 사용 (시드 데이터 포함)
   - 도서 30권, 저자 10명, 회원 15명, 대출 기록 50건
2. Queries:
   - books(filter: { genre, available, search }, pagination)
   - book(id)
   - authors(search)
   - member(id)
   - overdueBooks — 현재 연체 중인 도서 목록
3. Mutations:
   - borrowBook(memberId, bookId) — 대출 (재고 확인, 연체 3권 이상이면 거부)
   - returnBook(borrowId) — 반납
   - addBook(input)
4. N+1 문제 해결 (DataLoader 사용)
5. 에러 처리 (커스텀 에러 코드)
6. 사용 예제 쿼리 10개를 `queries.graphql`에 작성

테스트: 핵심 쿼리/뮤테이션 테스트
```

### 평가 포인트
- [ ] GraphQL 스키마의 정확성
- [ ] Resolver 구현의 완성도
- [ ] N+1 문제 인식 및 DataLoader 활용
- [ ] 비즈니스 로직 (연체 3권 → 대출 거부)
- [ ] 에러 처리
- [ ] 예제 쿼리의 다양성

---

## AI-05. Rate Limiter 구현 :star::star:

### 시나리오 배경
알고리즘 이해와 API 보호 메커니즘 구현.

### 프롬프트

```
4가지 알고리즘으로 Rate Limiter를 구현해줘.

`rate_limiter.py`:

알고리즘:
1. Fixed Window Counter — 고정 시간 윈도우 내 요청 수 제한
2. Sliding Window Log — 요청 타임스탬프 로그 기반
3. Sliding Window Counter — 이전 윈도우 + 현재 윈도우 가중 평균
4. Token Bucket — 토큰이 일정 속도로 충전, 요청마다 소비

공통 인터페이스:
```python
class RateLimiter(ABC):
    def __init__(self, max_requests: int, window_seconds: int):
        ...
    
    def allow_request(self, client_id: str) -> bool:
        """요청 허용 여부 반환"""
        ...
    
    def get_remaining(self, client_id: str) -> int:
        """남은 요청 수 반환"""
        ...
    
    def get_retry_after(self, client_id: str) -> float:
        """다음 요청까지 대기 시간(초) 반환"""
        ...
```

추가 구현:
- Express/FastAPI 미들웨어로 래핑 (응답 헤더에 X-RateLimit-* 포함)
- 클라이언트별 다른 제한 (tier: free=100/h, pro=1000/h, enterprise=10000/h)
- IP + API Key 조합으로 클라이언트 식별

테스트:
- 각 알고리즘 단위 테스트 (limit 초과 시 reject, 윈도우 리셋 후 다시 allow)
- 벤치마크: 4가지 알고리즘의 메모리 사용량, 처리 속도 비교
- `COMPARISON.md`: 각 알고리즘의 장단점, 어떤 상황에 어떤 알고리즘이 적합한지

시뮬레이션:
- 1000명의 클라이언트가 랜덤 간격으로 요청하는 시뮬레이션
- 각 알고리즘별 허용/거부 비율, 오탐율(burst traffic에서) 비교
```

### 평가 포인트
- [ ] 4가지 알고리즘 구현의 정확성
- [ ] Token Bucket의 토큰 충전 로직
- [ ] Sliding Window Counter의 가중 평균 계산
- [ ] 미들웨어의 헤더 설정 (RateLimit-Remaining 등)
- [ ] 벤치마크의 공정성
- [ ] COMPARISON.md의 분석 깊이

---

## AI-06. 이벤트 드리븐 아키텍처 시뮬레이션 :star::star::star:

### 시나리오 배경
이벤트 기반 시스템 설계와 구현.

### 프롬프트

```
이커머스 주문 처리를 이벤트 드리븐 아키텍처로 구현해줘.
실제 메시지 큐 없이 in-process 이벤트 버스로 시뮬레이션.

이벤트 플로우:
1. OrderCreated → 재고 차감 서비스, 결제 서비스에 전달
2. PaymentCompleted → 주문 상태 업데이트, 알림 서비스
3. PaymentFailed → 재고 복구, 주문 취소
4. InventoryReserved → (결제와 재고 모두 성공 시) 배송 준비
5. ShippingStarted → 알림 서비스, 주문 추적 업데이트

구현 (`event_system/`):
1. `event_bus.py` — 이벤트 발행/구독 시스템
   - publish(event_type, payload)
   - subscribe(event_type, handler)
   - 핸들러 실패 시 dead letter queue
   - 이벤트 순서 보장 (같은 aggregate ID 기준)
   
2. `events.py` — 이벤트 정의 (dataclass)
   - 모든 이벤트 공통: event_id, timestamp, correlation_id
   
3. `services/` — 각 서비스
   - order_service.py (주문 생성, 상태 관리)
   - inventory_service.py (재고 관리, 예약/복구)
   - payment_service.py (결제 시뮬레이션, 30% 확률로 실패)
   - notification_service.py (이메일/SMS 시뮬레이션)
   - shipping_service.py (배송 시뮬레이션)

4. `saga.py` — OrderSaga (보상 트랜잭션)
   - 결제 실패 → 재고 복구 자동 실행
   - 타임아웃 처리 (30초 이내 완료되지 않으면 취소)
   
5. `demo.py` — 주문 10건 시뮬레이션
   - 성공/실패 케이스 혼합
   - 전체 이벤트 플로우를 시간순으로 로그 출력
   - 최종 상태 요약 (성공 주문, 실패 주문, 각 서비스 상태)

6. `flow_diagram.md` — 이벤트 플로우 다이어그램 (Mermaid)
```

### 평가 포인트
- [ ] 이벤트 버스 pub/sub 구현의 정확성
- [ ] Saga 패턴 (보상 트랜잭션) 구현
- [ ] 결제 실패 → 재고 복구 플로우
- [ ] correlation_id를 통한 이벤트 추적
- [ ] 시뮬레이션의 현실성
- [ ] Mermaid 플로우 다이어그램의 정확성

---

## AI-07. API Gateway 패턴 :star::star:

### 시나리오 배경
마이크로서비스 앞단의 API Gateway 구현.

### 프롬프트

```
간단한 API Gateway를 Node.js로 구현해줘.

기능:
1. 라우팅 — 설정 기반으로 요청을 백엔드 서비스로 프록시
   ```yaml
   routes:
     - path: /api/users/**
       target: http://user-service:3001
     - path: /api/orders/**
       target: http://order-service:3002
     - path: /api/products/**
       target: http://product-service:3003
   ```

2. 미들웨어 체인 (설정으로 활성화/비활성화 가능):
   - 인증 검증 (JWT)
   - Rate Limiting (IP + API Key 기반)
   - Request Logging (요청/응답 기록)
   - CORS 처리
   - Request/Response 변환 (헤더 추가/제거, body 변환)
   - Circuit Breaker (백엔드 5회 연속 실패 → 30초간 fast-fail)
   - 캐싱 (GET 요청, TTL 설정 가능)

3. 헬스 체크
   - GET /gateway/health — 게이트웨이 상태
   - GET /gateway/health/backends — 각 백엔드 서비스 상태

4. 관리 API
   - GET /gateway/stats — 라우트별 요청 수, 평균 응답시간, 에러율
   - POST /gateway/routes — 런타임에 라우트 추가/수정

구조:
- gateway/config.yaml — 라우팅 + 미들웨어 설정
- gateway/index.js — 엔트리포인트
- gateway/middleware/ — 각 미들웨어
- gateway/proxy.js — 프록시 로직
- gateway/circuit-breaker.js — 서킷 브레이커

시뮬레이션을 위한 가짜 백엔드 서비스 3개도 만들어줘 (간단한 Express 서버).
전체를 docker-compose.yml로 묶어줘.
```

### 평가 포인트
- [ ] YAML 기반 라우팅 구현
- [ ] 미들웨어 체인의 확장성
- [ ] Circuit Breaker 상태 전이 (closed→open→half-open)
- [ ] 캐싱 구현 (TTL, invalidation)
- [ ] 런타임 라우트 변경
- [ ] Docker Compose로 전체 실행 가능성
