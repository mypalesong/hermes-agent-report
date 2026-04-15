# 통합 패턴 (Integration)

<div class="badge-box">
  <span class="badge-red">Integration</span>
  <span class="badge-teal">Practical</span>
  <span class="badge-gold">Production</span>
</div>

> Hermes Agent를 **다른 시스템에 붙이는 실전 패턴**을 모아둔 섹션입니다. 공식 문서가 "Hermes가 무엇을 하는가"를 설명한다면, 이 섹션은 "내 제품에 Hermes를 어떻게 태울 것인가"를 다룹니다.

## 언제 Hermes를 붙여야 하는가

자체 AI 에이전트를 처음부터 만들지, Hermes를 통합할지 결정하는 기준.

<div class="two-col">
  <div class="col-card">
    <h4>Hermes 통합이 적합</h4>
    <ul>
      <li>에이전트가 <strong>도구를 호출해 실제 작업</strong>을 수행해야 함</li>
      <li>학습 루프·스킬·메모리 같은 인프라를 직접 만들기 싫음</li>
      <li>모델 프로바이더 중립성이 필요</li>
      <li>15+ 메시징 플랫폼 접점이 선택사항이라도 필요</li>
      <li>MCP 생태계에 합류하고 싶음</li>
      <li>오픈소스 MIT 라이선스 기반이어야 함</li>
    </ul>
  </div>
  <div class="col-card">
    <h4>직접 구현이 적합</h4>
    <ul>
      <li>단순 챗봇 (도구 호출 없음)</li>
      <li>특정 모델 SDK에 완전히 종속된 기능이 필요</li>
      <li>Python 3.11+를 못 올리는 환경</li>
      <li>매우 좁은 도메인 (Aider, SweAgent처럼 한 가지만)</li>
      <li>추상화 오버헤드 없이 최소 레이어 원함</li>
    </ul>
  </div>
</div>

## 주요 통합 경로

Hermes는 여러 통합 진입점을 제공합니다. 각각의 특성과 적합한 시나리오:

### 1. HTTP API (OpenAI 호환) — 가장 범용

```
Your App ──▶ POST /v1/chat/completions ──▶ hermes serve
```

**언제 쓰는가**: 대부분의 경우. 웹앱, 백엔드 서비스, CLI 도구, CI 파이프라인 모두 가능합니다. OpenAI SDK를 쓰는 기존 코드도 `base_url` 한 줄만 바꾸면 됩니다.

→ 자세한 것은 [API 서버 (OpenAI 호환)](/features/api-server)

### 2. Web UI (BFF 패턴) — 사용자 UI

```
Browser ◀─WebSocket─▶ BFF ──HTTP──▶ hermes serve
```

**언제 쓰는가**: 사용자가 터미널이 아닌 브라우저에서 에이전트와 상호작용해야 할 때. 도구 결과를 풍부하게 렌더링하고 승인 UX가 필요한 경우.

→ 자세한 것은 [Web UI 통합 패턴](/integration/web-ui)

### 3. 게이트웨이 (메시징 플랫폼)

```
Telegram/Discord/Slack ──▶ Hermes Gateway ──▶ Agent Core
```

**언제 쓰는가**: 이미 존재하는 메시징 워크플로우에 에이전트를 끼워 넣고 싶을 때. UI를 만들 필요가 없습니다.

→ 자세한 것은 [멀티 플랫폼 게이트웨이](/features/gateway)

### 4. ACP (IDE Protocol)

```
VS Code / Zed / JetBrains ──ACP──▶ hermes acp
```

**언제 쓰는가**: 에이전트를 코딩 어시스턴트로 IDE에 통합할 때. 일반 앱에는 부적합.

→ 자세한 것은 [ACP (IDE 통합)](/advanced/acp)

### 5. MCP 서버 모드 (에이전트-투-에이전트)

```
Other Agent ──MCP──▶ hermes mcp-server
```

**언제 쓰는가**: 다른 에이전트 프레임워크(LangChain, CrewAI, 커스텀)가 Hermes를 **하위 전문가**로 호출해야 할 때. 드문 케이스.

→ 자세한 것은 [MCP 서버 연동](/advanced/mcp#hermes가-mcp-서버-되기-v0-6-0)

### 6. 크론 + 게이트웨이 (헤드리스 자동화)

```
Cron Scheduler ──▶ Agent Core ──▶ message-send
```

**언제 쓰는가**: UI 없는 완전 자동화. 정기 리포트, 알림, 모니터링.

→ 자세한 것은 [크론 스케줄러](/features/cron)

## 통합 의사결정 트리

```
사용자가 에이전트와 직접 상호작용하는가?
├── 아니오 (자동화만)
│   └── 크론 + 게이트웨이
│
└── 예
    │
    어떤 UI에서?
    │
    ├── 터미널 → CLI 기본 제공
    │
    ├── IDE → ACP
    │
    ├── 메시징 앱 (Slack, Telegram) → 게이트웨이
    │
    └── 웹 브라우저
        │
        기존 OpenAI 클라이언트 코드가 있는가?
        ├── 예 → API 서버 직결 (base_url만 변경)
        └── 아니오 → BFF 패턴 (Web UI 통합)
```

## 공통 고려사항

어느 경로를 택하든 피할 수 없는 설계 결정:

<dl class="kv">
  <dt>세션 전략</dt><dd>per-user / per-project / per-tab — <a href="/integration/web-ui#세션-관리-전략">Web UI 가이드</a>에서 자세히</dd>
  <dt>인증·권한</dt><dd>Hermes 자체는 단일 사용자를 가정 — 멀티 사용자는 통합 레이어에서 구현</dd>
  <dt>승인 UX</dt><dd>CLI는 텍스트, 메시징은 버튼, 웹은 모달 — 승인 정책은 동일하게</dd>
  <dt>비용 통제</dt><dd>사용자별 쿼터·모델 게이팅·폴백 체인</dd>
  <dt>도구 격리</dt><dd>Docker/Modal 백엔드로 도구 실행을 샌드박스에</dd>
  <dt>관측성</dt><dd>턴별 latency·토큰·에러율·승인 대기 시간 수집</dd>
</dl>

## 섹션 페이지

- [**Web UI 통합 패턴**](/integration/web-ui) — 브라우저 기반 사용자 UI를 만드는 BFF 아키텍처, React 예제, 승인 플로우, 도구 결과 렌더링, 배포

::: info 추가 예정
이 섹션은 지속 업데이트됩니다. 다음 통합 가이드가 추가될 예정:
- 백엔드 서비스 통합 (Node.js / Go / Python)
- CI 파이프라인 통합 (GitHub Actions, GitLab CI)
- 모바일 앱 통합 (React Native, Flutter)
- LangChain / LlamaIndex 상호 운용
:::
