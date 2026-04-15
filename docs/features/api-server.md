# API 서버 (OpenAI-Compatible)

<div class="badge-box">
  <span class="badge-red">v0.4.0+</span>
  <span class="badge-teal">/v1/chat/completions</span>
  <span class="badge-gold">Job Management</span>
</div>

> v0.4.0부터 Hermes는 **OpenAI API와 호환되는 HTTP 서버 모드**를 기본 제공합니다. 기존 OpenAI SDK 클라이언트를 그대로 쓸 수 있어, Hermes를 조직 내 에이전트 백엔드로 배치하거나 LangChain·LlamaIndex 같은 기존 파이프라인에 꽂아 넣기 좋습니다.

## 무엇을 해결하는가

에이전트 프레임워크를 프로덕션에 배치할 때 반복되는 문제:

<dl class="kv">
  <dt>통합 비용</dt><dd>에이전트마다 고유 SDK를 학습해야 함</dd>
  <dt>클라이언트 다양성</dt><dd>Python, TypeScript, Go, Rust 등 각 언어별 래퍼 필요</dd>
  <dt>기존 도구와의 호환</dt><dd>이미 OpenAI API를 쓰는 파이프라인과 분리 운영</dd>
  <dt>세션 관리</dt><dd>stateless HTTP와 stateful 에이전트의 간극</dd>
</dl>

Hermes API 서버는 **OpenAI ChatCompletion 스펙**을 그대로 구현하여 이 모두를 해결합니다. 이미 `openai` 라이브러리를 쓰는 코드는 `base_url` 하나만 바꾸면 Hermes 에이전트를 호출하게 됩니다.

## 서버 시작

```bash
# 기본 포트 8080
hermes serve

# 커스텀 포트·호스트
hermes serve --host 0.0.0.0 --port 8787

# 특정 프로파일로
hermes serve --profile production

# TLS
hermes serve --cert cert.pem --key key.pem
```

```bash
# 상태 확인
curl http://localhost:8080/v1/health
# → {"status": "ok", "version": "v2026.4.8", "profile": "default"}
```

## OpenAI SDK 호환

### Python

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:8080/v1",
    api_key="hermes-local",          # 값은 무시되지만 형식상 필요
)

resp = client.chat.completions.create(
    model="default",                  # Hermes가 config에서 선택
    messages=[
        {"role": "user", "content": "이 레포에서 가장 큰 파일 5개를 찾아줘"}
    ],
)
print(resp.choices[0].message.content)
```

### TypeScript

```typescript
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "http://localhost:8080/v1",
  apiKey: "hermes-local",
});

const resp = await client.chat.completions.create({
  model: "default",
  messages: [
    { role: "user", content: "이 PR을 리뷰해줘" }
  ],
});
```

### cURL

```bash
curl http://localhost:8080/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "default",
    "messages": [
      {"role": "user", "content": "hello"}
    ]
  }'
```

## 스트리밍

`stream: true`로 토큰 스트리밍이 지원됩니다 — SSE(Server-Sent Events) 형식.

```python
stream = client.chat.completions.create(
    model="default",
    messages=[{"role": "user", "content": "파이썬 asyncio 설명"}],
    stream=True,
)

for chunk in stream:
    if chunk.choices[0].delta.content:
        print(chunk.choices[0].delta.content, end="", flush=True)
```

게이트웨이 프롬프트 캐싱(v0.4.0)이 **세션 사이에도 유지**되므로, 같은 시스템 프롬프트를 반복 호출해도 캐시 적중이 유지됩니다.

## 세션 연속성 (v0.7.0+)

stateless HTTP에서 stateful 에이전트 대화를 이어가려면 `X-Hermes-Session-Id` 헤더를 씁니다.

```python
import uuid
session_id = str(uuid.uuid4())

# 첫 호출
client.chat.completions.create(
    model="default",
    messages=[{"role": "user", "content": "acme-web 프로젝트를 열어줘"}],
    extra_headers={"X-Hermes-Session-Id": session_id},
)

# 5분 후, 같은 세션
client.chat.completions.create(
    model="default",
    messages=[{"role": "user", "content": "아까 열었던 프로젝트에 테스트 추가"}],
    extra_headers={"X-Hermes-Session-Id": session_id},
)
# → 에이전트가 이전 대화 컨텍스트·메모리·도구 상태를 복원
```

세션 ID가 없으면 stateless 모드 — 매 요청이 독립 대화.

::: info 세션 저장 위치
세션은 Hermes의 일반 `state.db`에 저장되므로 CLI·게이트웨이·ACP·API 서버가 **동일한 세션 저장소를 공유**합니다. API로 시작한 대화를 나중에 CLI로 이어가는 것도 가능합니다.
:::

## 작업 관리 (Jobs API)

긴 작업을 백그라운드로 돌리고 폴링·웹훅으로 결과를 받는 Jobs API.

### 작업 생성

```python
job = client.post(
    "/v1/jobs",
    json={
        "task": "acme-web 레포 전체 보안 감사, 결과를 리포트로",
        "timeout_seconds": 1800,
        "notify": {
            "webhook": "https://my.app/hermes-callback",
            "slack_channel": "#security-reports"
        },
        "profile": "security-audit"
    }
).json()

print(job["id"])   # job_01H...
```

### 상태 조회

```python
status = client.get(f"/v1/jobs/{job['id']}").json()
# {
#   "id": "job_01H...",
#   "status": "running",          # pending | running | completed | failed
#   "progress": 0.42,
#   "current_step": "scanning dependencies",
#   "started_at": "...",
#   "eta_seconds": 600
# }
```

### 결과 조회

```python
result = client.get(f"/v1/jobs/{job['id']}/result").json()
# {
#   "id": "...",
#   "status": "completed",
#   "summary": "...",
#   "artifacts": [
#     { "path": "reports/audit-2026-04-11.md", "size": 42000 }
#   ],
#   "trajectory_id": "tr_01H..."
# }
```

### 취소

```python
client.post(f"/v1/jobs/{job['id']}/cancel")
```

## 기타 엔드포인트

| 엔드포인트 | 메서드 | 용도 |
|-----------|--------|------|
| `/v1/chat/completions` | POST | 대화 (OpenAI 호환) |
| `/v1/models` | GET | 사용 가능 모델 목록 |
| `/v1/health` | GET | 상태 |
| `/v1/sessions` | GET | 활성 세션 목록 |
| `/v1/sessions/{id}` | GET, DELETE | 세션 조회·종료 |
| `/v1/jobs` | POST, GET | 작업 제출·목록 |
| `/v1/jobs/{id}` | GET | 작업 상태 |
| `/v1/jobs/{id}/result` | GET | 작업 결과 |
| `/v1/jobs/{id}/cancel` | POST | 작업 취소 |
| `/v1/tools` | GET | 활성 도구 목록 |
| `/v1/skills` | GET | 활성 스킬 목록 |

## 인증

기본적으로 API 서버는 **로컬 바인딩**(`127.0.0.1`)이 기본값입니다. 외부 노출 시 인증을 설정하세요.

```yaml
# ~/.hermes/config.yaml
api_server:
  enabled: true
  host: 0.0.0.0
  port: 8080
  auth:
    mode: bearer_token            # none | bearer_token | oauth
    tokens:
      - name: ci-pipeline
        token: ${HERMES_API_TOKEN_CI}
        scopes: [chat, jobs]
      - name: readonly-monitor
        token: ${HERMES_API_TOKEN_MONITOR}
        scopes: [health, sessions:read]
  rate_limit:
    requests_per_minute: 60
    burst: 10
  cors:
    allowed_origins: ["https://app.internal"]
```

```python
client = OpenAI(
    base_url="https://hermes.internal/v1",
    api_key=os.environ["HERMES_API_TOKEN_CI"],
)
```

## LangChain·LlamaIndex 통합

Hermes가 OpenAI 호환이므로 기존 프레임워크가 즉시 동작합니다.

```python
# LangChain
from langchain_openai import ChatOpenAI

llm = ChatOpenAI(
    base_url="http://localhost:8080/v1",
    api_key="hermes-local",
    model="default",
)

# LlamaIndex
from llama_index.llms.openai import OpenAI as LIOpenAI

llm = LIOpenAI(
    api_base="http://localhost:8080/v1",
    api_key="hermes-local",
    model="default",
)
```

단, **에이전트 기능**(스킬·학습 루프·메모리)은 Hermes 쪽에서 처리되므로 LangChain의 Agent 추상화와 중복됩니다. LangChain은 **단순 LLM 클라이언트**로만 쓰는 것을 권장 — 에이전트 로직은 Hermes에 맡기세요.

## 배포 시나리오

### 1 · 팀 공용 에이전트 백엔드

```
┌─────────────────┐
│  내부 웹 앱     │──┐
└─────────────────┘  │
┌─────────────────┐  │   POST /v1/chat/completions
│  Slack 봇       │──┼──▶  https://hermes.internal/v1
└─────────────────┘  │           │
┌─────────────────┐  │           ▼
│  개발자 도구    │──┘    ┌─────────────┐
└─────────────────┘       │ hermes serve│
                          │ + gateway   │
                          │ + cron      │
                          └─────────────┘
```

한 대의 Hermes 인스턴스가 여러 접점을 서빙. 세션 ID로 사용자 구분.

### 2 · CI 파이프라인의 일부

```yaml
# .github/workflows/review.yml
- name: Request agent review
  run: |
    curl -X POST $HERMES_API/v1/jobs \
      -H "Authorization: Bearer $HERMES_TOKEN" \
      -d '{"task": "review PR #'"$PR_NUMBER"'"}'
```

### 3 · 마이크로서비스 사이드카

각 서비스마다 Hermes 인스턴스를 사이드카로 배치 — 도메인 특화 스킬·메모리 분리.

## 성능 · 스케일링

<dl class="kv">
  <dt>동시성</dt><dd>비동기 처리 — CPU 코어당 수백 세션 가능</dd>
  <dt>세션 한계</dt><dd>기본 1,000 활성 세션 (설정 가능)</dd>
  <dt>상태 저장</dt><dd>SQLite + 파일 — 수평 확장 시 Postgres + S3 권장</dd>
  <dt>캐시</dt><dd>게이트웨이 프롬프트 캐싱 유지 — 적중률 50–80%</dd>
  <dt>복제</dt><dd>스테이트리스 모드(헤더 없음)는 즉시 수평 확장 가능</dd>
</dl>

### 수평 확장

```yaml
api_server:
  session_store:
    type: postgres
    dsn: ${POSTGRES_DSN}
  artifact_store:
    type: s3
    bucket: hermes-artifacts
    region: ap-northeast-2
```

스테이트풀 컴포넌트가 외부화되면 여러 Hermes 인스턴스를 로드밸런서 뒤에 둘 수 있습니다. 세션 ID 일관 해싱으로 같은 세션을 같은 인스턴스로 라우팅.

## 관측성

```bash
# Prometheus 메트릭
curl http://localhost:8080/metrics

# 로그 (v0.8.0+)
hermes logs --component api-server --follow
```

메트릭 예시:

```
hermes_api_requests_total{method="POST",path="/v1/chat/completions",status="200"} 1234
hermes_api_duration_seconds{path="/v1/chat/completions",quantile="0.99"} 4.2
hermes_sessions_active 87
hermes_jobs_running 3
hermes_cache_hit_ratio 0.73
```

## 한계

::: warning 주의사항
- **OpenAI 스펙의 완전 호환이 아닙니다** — function calling, logprobs 등 일부 고급 필드는 Hermes 의미론으로 해석됩니다
- **도구 호출 결과는 에이전트가 해석** — 클라이언트가 직접 tool_calls를 받아 처리하는 방식이 아닙니다 (Hermes가 끝까지 실행)
- **로컬 스킬·메모리 파일 기반** — 수평 확장 시 공유 스토리지 필요
- **과도한 동시 요청은 LLM 레이트 리밋**에 부딪힐 수 있음 — 자격 증명 풀(v0.7.0)로 완화
:::

---

::: tip 연결 문서
- 프로그래매틱 제어 확장 → [플러그인 시스템](/features/plugins)
- 세션 저장 구조 → [메모리 관리](/features/memory)
- 멀티 인스턴스 배치 → [프로파일 시스템](/features/profiles)
- 도구 호출 흐름 → [시스템 아키텍처](/advanced/architecture)
:::
