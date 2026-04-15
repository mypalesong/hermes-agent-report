# 최신 기능 & 릴리스 타임라인

<div class="badge-box">
  <span class="badge-red">v0.8.0</span>
  <span class="badge-teal">2026-04-08</span>
  <span class="badge-gold">The Intelligence Release</span>
</div>

> Hermes Agent는 2026년 3월 첫 공개 이후 6주 만에 일곱 번의 메이저 릴리스를 냈습니다. 이 페이지는 각 릴리스의 **실제 기능**을 원본 릴리스 노트 기준으로 정리한 타임라인입니다. 각 릴리스에는 Nous Research가 붙인 코드네임("intelligence release", "resilience release" 등)이 있어 **무엇을 해결하려 했는지**를 보여줍니다.

## 릴리스 요약

<div class="stat-grid">
  <div class="stat-card">
    <div class="stat-number">7</div>
    <div class="stat-label">메이저 릴리스</div>
  </div>
  <div class="stat-card">
    <div class="stat-number">6주</div>
    <div class="stat-label">첫 공개 이후</div>
  </div>
  <div class="stat-card">
    <div class="stat-number">53.1k</div>
    <div class="stat-label">GitHub Stars</div>
  </div>
  <div class="stat-card">
    <div class="stat-number">375</div>
    <div class="stat-label">Contributors</div>
  </div>
</div>

| 버전 | 날짜 | 코드네임 | 핵심 테마 |
|------|------|---------|---------|
| **v0.8.0** | 2026-04-08 | The intelligence release | 자율성·지능화 |
| **v0.7.0** | 2026-04-03 | The resilience release | 장애 복원력 |
| **v0.6.0** | 2026-03-30 | The multi-instance release | 다중 인스턴스·확장 |
| **v0.5.0** | 2026-03-28 | The hardening release | 공급망 보안 |
| **v0.4.0** | 2026-03-23 | The platform expansion release | 플랫폼 확장 |
| **v0.3.0** | 2026-03-17 | Streaming, plugins, providers | 실시간·확장성 |
| **v0.2.0** | 2026-03-12 | First public release | 최초 공개 |

---

## v0.8.0 · The Intelligence Release

<div class="badge-box">
  <span class="badge-red">2026-04-08</span>
  <span class="badge-gold">209 PRs · 82 이슈 해결</span>
</div>

에이전트가 더 **능동적이고 지능적**으로 동작하도록 하는 릴리스. 백그라운드 작업의 자동 알림, 라이브 모델 전환, 모델별 자가 최적화된 도구 사용 규칙이 핵심입니다.

### 백그라운드 프로세스 자동 알림 (`notify_on_complete`)

장시간 작업(모델 학습, 테스트 스위트, 배포, 빌드)이 **끝났을 때 에이전트에게 자동으로 알림**을 보냅니다. 폴링 없이 에이전트가 다른 일을 하다가 완료 시점에 자연스럽게 이어받습니다.

```bash
# 백그라운드 시작 시 완료 알림 플래그
/bg pnpm test:e2e --notify-on-complete

# 에이전트는 테스트가 돌아가는 동안 다른 요청 처리
# 15분 후 자동으로 결과가 에이전트 컨텍스트로 주입됨
```

::: tip 왜 중요한가
이전에는 긴 작업이 끝났는지 사용자가 물어봐야 했습니다. 이제 에이전트가 "8분 전 시작한 e2e 테스트가 방금 끝났습니다 — 2개 실패, 자동 수정을 시도할까요?" 같이 **능동적으로** 대화를 이어갑니다.
:::

### 모든 플랫폼에서 라이브 `/model` 전환

CLI, Telegram, Discord, Slack 어디서든 대화 중에 모델을 교체할 수 있습니다.

```
> /model anthropic/claude-3-5-sonnet
✓ 모델이 claude-3-5-sonnet으로 전환되었습니다 (세션 유지)

> /model google/gemini-2.0-flash
✓ Gemini 2.0 Flash로 전환 (대화 히스토리 보존)
```

세션 상태와 메모리를 그대로 유지하면서 모델만 바뀝니다 — 같은 문제에 여러 모델을 시도하기 좋습니다.

### 무료 Xiaomi MiMo v2 Pro

Nous Portal이 무료 티어로 **MiMo v2 Pro**를 제공합니다. 메인 대화에는 고성능 모델을, 압축·비전·요약 같은 보조 작업에는 자동으로 MiMo를 라우팅하는 **모델 게이팅** 기능과 함께 출시되었습니다.

```yaml
model:
  main: anthropic/claude-3-5-sonnet
  auxiliary:
    compression: nous/mimo-v2-pro         # 무료
    vision: nous/mimo-v2-pro              # 무료
    summarization: nous/mimo-v2-pro       # 무료
```

비용이 70–80% 절감되는 경우가 많습니다.

### Google AI Studio (Gemini) 네이티브 프로바이더

Gemini 2.0/2.5 시리즈에 네이티브로 접근합니다. `models.dev` 레지스트리 통합으로 **모델별 컨텍스트 길이·가격이 실시간 자동 감지**됩니다.

```yaml
providers:
  google-ai:
    api_key: ${GOOGLE_AI_STUDIO_KEY}
    registry: models.dev        # 자동 메타 조회
```

### 자가 최적화 GPT/Codex 도구 사용 지침

GPT/Codex 계열 모델이 도구 호출 규약을 잘못 이해하는 문제를, **행동 벤치마킹을 통해 모델별로 자동 생성된 지침**으로 해결합니다. 모델이 추가되면 Hermes가 스스로 벤치마크를 돌려 최적 프롬프트를 도출합니다.

### 무활동 타임아웃 (Inactivity Timeout)

에이전트가 **실제 도구 활동**을 추적하여 진짜 유휴 상태일 때만 타임아웃. 긴 사고 시간이나 LLM 응답 대기가 잘못 종료되지 않습니다.

### Slack & Telegram 네이티브 승인 버튼

메시징 플랫폼에서 도구 승인을 **텍스트 대신 인라인 버튼**으로 받습니다.

```
🤖 Hermes
다음 명령을 실행할까요?
`docker system prune -a`

  [✅ 승인]  [❌ 거부]  [⏸ 한 번만]
```

Slack Block Kit, Telegram Inline Keyboard를 네이티브로 활용 — 승인 UX가 CLI만큼 매끄러워졌습니다.

### MCP OAuth 2.1 + OSV 악성코드 스캐닝

MCP 서버 등록 시 **OSV(Open Source Vulnerabilities) 데이터베이스**에 대조하여 악성 패키지를 차단합니다. OAuth 2.1 PKCE 플로우로 서드파티 MCP 서버 인증 표준화.

### 중앙 로깅 시스템

모든 로그가 `~/.hermes/logs/`에 집중됩니다.

```bash
hermes logs                           # 최근 로그
hermes logs --platform telegram       # 특정 플랫폼
hermes logs --since 1h --level error  # 필터
hermes logs --follow                  # 실시간
```

### 기타

- **Matrix Tier 1** — 리액션, 읽음 확인 등 플랫폼 기능 네이티브 지원
- **플러그인 시스템 확장** — CLI 서브커맨드와 라이프사이클 훅 추가
- **보안 하드닝** — SSRF, 타이밍 공격, tar traversal 취약점 전수 점검

---

## v0.7.0 · The Resilience Release

<div class="badge-box">
  <span class="badge-red">2026-04-03</span>
  <span class="badge-gold">168 PRs · 46 이슈 해결</span>
</div>

장애 상황에서의 복원력. 메모리 백엔드 교체 가능, 자격 증명 자동 로테이션, 안티 디텍션 브라우저.

### 플러거블 메모리 프로바이더 인터페이스

메모리 백엔드를 **교체 가능한 인터페이스**로 분리. 기본 Honcho 외에 벡터 스토어, 커스텀 백엔드를 붙일 수 있습니다.

```yaml
memory:
  provider: honcho            # honcho | vector | custom
  # 또는
  provider: chromadb
  config:
    collection: hermes-main
    embedding: text-embedding-3-small
```

### 같은 프로바이더 자격 증명 풀 (Credential Pool)

한 프로바이더에 여러 API 키를 등록하고 `least_used` 전략으로 자동 로테이션. 레이트 리밋 회피·고가용성.

```yaml
providers:
  openrouter:
    credentials:
      - { key: ${OPENROUTER_KEY_1}, label: primary }
      - { key: ${OPENROUTER_KEY_2}, label: backup }
      - { key: ${OPENROUTER_KEY_3}, label: overflow }
    rotation: least_used       # least_used | round_robin | sticky
```

### Camofox 안티 디텍션 브라우저

봇 디텍션을 회피하는 **Camofox** 브라우저 백엔드. 영구 세션과 현실적인 지문(fingerprint)으로 웹 자동화 성공률을 높입니다.

```yaml
tools:
  browser:
    backend: camofox
    profile_dir: ~/.hermes/browser/profiles
    headless: false
```

### 인라인 Diff 미리보기

파일 편집 도구의 변경 사항을 **활동 피드에 인라인 diff**로 표시 — 승인 전에 바로 확인할 수 있습니다.

### API 서버 세션 연속성

OpenAI 호환 API 서버가 `X-Hermes-Session-Id` 헤더로 **세션 연속성**을 지원. 프로그래매틱 클라이언트도 대화를 이어갈 수 있습니다.

### 클라이언트 제공 MCP 서버

에디터(IDE) 통합이 Hermes에게 **자체 MCP 서버 목록**을 전달할 수 있습니다. 에디터가 파일 시스템·LSP·디버거 정보를 MCP로 노출.

### 보안 강화

- **시크릿 유출 차단** — URL, base64, 프롬프트 주입 경로를 스캔하여 시크릿이 빠져나가는 것을 블로킹
- **자격 증명 디렉토리 보호** — `.docker/`, `.azure/`, `.config/gh/` 등 민감 경로 자동 차단
- **execute_code 샌드박스 출력 리댁션** — 코드 실행 결과에서 시크릿 패턴 자동 마스킹

---

## v0.6.0 · The Multi-Instance Release

<div class="badge-box">
  <span class="badge-red">2026-03-30</span>
  <span class="badge-gold">95 PRs</span>
</div>

하나의 호스트에서 여러 Hermes 인스턴스를 독립 운영. 프로파일 시스템, Hermes 자체의 MCP 서버 모드, 공식 Docker 이미지.

### 프로파일 시스템 (`hermes profile`)

완전히 격리된 Hermes 인스턴스를 만들고 전환합니다.

```bash
hermes profile create work        # 업무용
hermes profile create personal    # 개인용
hermes profile create research    # 연구용

hermes profile list
hermes profile switch work

# 프로파일별 독립 설정·메모리·스킬
hermes --profile personal
```

각 프로파일은 **완전히 독립된 `~/.hermes/profiles/<name>/`**를 갖습니다 — 메모리·세션·스킬·자격 증명이 섞이지 않습니다. 자세한 것은 [프로파일 시스템](/features/profiles)에서.

### Hermes를 MCP 서버로 노출

Hermes **자체가 MCP 서버**가 되어 "Streamable HTTP transports"로 대화를 외부에 노출합니다. 다른 에이전트가 Hermes에게 작업을 위임할 수 있습니다.

```bash
hermes mcp-server --port 8787
```

### 공식 Docker 이미지

`ghcr.io/nousresearch/hermes:<version>` — CLI와 게이트웨이 모드를 공식 배포.

```bash
docker run -it \
  -v ~/.hermes:/root/.hermes \
  -e OPENROUTER_API_KEY=${OPENROUTER_API_KEY} \
  ghcr.io/nousresearch/hermes:v2026.4.8
```

### Ordered Fallback 프로바이더 체인

프로바이더가 실패하면 **순서대로 자동 폴백**. SLA가 까다로운 배포에 적합.

```yaml
model_chain:
  - anthropic/claude-3-5-sonnet          # 1순위
  - openrouter/anthropic/claude-3-5-sonnet  # 2순위 (다른 라우팅)
  - openai/gpt-4o                         # 3순위 (비상)
fallback:
  on_errors: [rate_limit, timeout, 5xx]
  max_attempts: 3
```

### 신규 플랫폼

- **Feishu/Lark** — 메시지 카드, 그룹 채팅
- **WeCom (Enterprise WeChat)** — 텍스트·이미지·음성
- **Slack 멀티 워크스페이스 OAuth** — 동적 토큰 해석
- **Telegram 웹훅 모드** — 프로덕션 배포용 (폴링 대체)
- **Telegram 그룹 멘션 게이팅 + 정규식 트리거**

### 기타

- **Exa 검색 백엔드** — Firecrawl/DuckDuckGo 대체
- **원격 백엔드에 스킬·자격 증명 마운팅** — Modal, Docker에서도 로컬 스킬 사용 가능

---

## v0.5.0 · The Hardening Release

<div class="badge-box">
  <span class="badge-red">2026-03-28</span>
</div>

공급망 보안과 프로바이더 안정화.

### 주요 변경

- **Nous Portal 400+ 모델 지원**
- **Hugging Face 1급 프로바이더** — 큐레이션된 모델 피커
- **Telegram 비공개 채팅 토픽** — 프로젝트 단위 대화 분리
- **네이티브 Modal SDK** — `swe-rex` 의존성 제거, 직접 통합
- **플러그인 라이프사이클 훅** — `pre_llm_call`, `post_llm_call`, `session_start`, `session_end`
- **GPT 도구 사용 강제** — GPT 모델이 "행동을 설명만 하고 실행하지 않는" 문제 해결
- **Nix flake** — `uv2nix` 빌드, NixOS 모듈 지원
- **Anthropic 모델별 출력 한도** — Opus 128K, Sonnet 64K
- **공급망 하드닝** — 손상된 `litellm` 제거, 모든 의존성 해시 핀닝

::: danger litellm 제거
v0.5.0의 litellm 제거는 실제 공급망 공격에 대한 **신속한 대응**이었습니다. 이후 모든 의존성을 해시 단위로 핀닝하여 유사 공격을 차단합니다.
:::

---

## v0.4.0 · The Platform Expansion Release

<div class="badge-box">
  <span class="badge-red">2026-03-23</span>
  <span class="badge-gold">17 contributors</span>
</div>

플랫폼·프로바이더 폭발적 확장.

### OpenAI 호환 API 서버

`/v1/chat/completions` 엔드포인트로 Hermes를 **OpenAI 호환 백엔드**로 노출. 기존 OpenAI SDK 클라이언트가 그대로 Hermes를 쓸 수 있습니다.

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://localhost:8080/v1",
    api_key="hermes-local",
)

resp = client.chat.completions.create(
    model="default",
    messages=[{"role": "user", "content": "이 레포 요약해줘"}],
)
```

작업 관리(jobs) API도 포함. 자세한 것은 [API 서버](/features/api-server)에서.

### 6개 신규 메시징 어댑터

- **Signal**
- **DingTalk** (중국 기업용)
- **SMS (Twilio)**
- **Mattermost**
- **Matrix**
- **Webhook** (범용 HTTP)

### `@` 컨텍스트 레퍼런스

```
> "@src/auth/login.ts의 OAuth 플로우를 @https://oauth.net/2/ 스펙과 비교해줘"
```

`@file`, `@url`, `@glob`, `@symbol`까지 지원. **탭 자동완성**으로 파일 경로를 빠르게 끼워 넣습니다.

### 4개 신규 프로바이더

- **GitHub Copilot** (사용자 구독 활용)
- **Alibaba DashScope** (Qwen 시리즈)
- **Kilo Code**
- **OpenCode Zen/Go**

### MCP 서버 관리 CLI

`hermes mcp add/list/remove/auth` — OAuth 2.1 PKCE 플로우로 서버 인증.

### 게이트웨이 프롬프트 캐싱

Anthropic 프롬프트 캐시를 **게이트웨이 전환 시에도 유지**. 턴 간 캐시 적중률이 크게 향상.

### 컨텍스트 압축 개편

구조화된 요약 + 토큰 보호 예산. 긴 대화가 잘 보존되면서도 비용이 통제됩니다.

### CLI 스트리밍 기본 활성화

응답 토큰이 실시간으로 흘러나옵니다.

---

## v0.3.0 · Streaming · Plugins · Providers

<div class="badge-box">
  <span class="badge-red">2026-03-17</span>
</div>

### 주요 변경

- **통합 스트리밍 인프라** — CLI와 게이트웨이 모두 실시간 토큰 전송
- **1급 플러그인 아키텍처** — `~/.hermes/plugins/`에 Python 파일 드롭, 자세한 것은 [플러그인 시스템](/features/plugins)
- **네이티브 Anthropic 프로바이더** — OAuth PKCE 플로우
- **스마트 승인** — 안전 명령을 학습, 반복 승인 감소
- **`/stop` 명령** — 현재 실행 즉시 종료
- **Honcho 비동기 쓰기** — 메모리 업데이트가 턴을 블록하지 않음
- **멀티 사용자 격리** — 피어별 독립 메모리
- **음성 모드** — push-to-talk, 로컬 Whisper 전사
- **동시 도구 실행** — ThreadPoolExecutor로 독립 도구 병렬 호출
- **PII 리댁션** — `privacy.redact_pii` 활성화 시
- **`/browser connect`** — Chrome DevTools Protocol로 실행 중인 브라우저 연결
- **Vercel AI Gateway** 프로바이더 라우팅
- **중앙 프로바이더 라우터** — 통합 `/model` 명령
- **ACP 서버** — VS Code, Zed, JetBrains IDE 통합
- **영구 셸 모드** — 도구 호출 간 셸 상태 유지
- **Agentic On-Policy Distillation (OPD)** — RL 학습 환경

새로운 슬래시 명령: `/stop`, `/model`, `/browser connect`, `/thread`, `/plan`, `/rollback`, `/background`(`/bg`), `/new`, `/reset`, `/clear`, `/reasoning`, `/status`, `/usage`, `/insights`

---

## v0.2.0 · First Public Release

<div class="badge-box">
  <span class="badge-red">2026-03-12</span>
  <span class="badge-gold">216 PRs · 63 contributors · 119 issues · 3,289 tests</span>
</div>

Hermes Agent의 최초 공개 릴리스. 이미 프로덕션 수준의 기능을 갖춘 상태로 출시되었습니다.

### 기본 기능

- **멀티 플랫폼 메시징 게이트웨이** — Telegram, Discord, Slack, WhatsApp, Signal, Email, Home Assistant
- **MCP 클라이언트** — stdio/HTTP 전송
- **중앙 프로바이더 라우터** — `call_llm()`, `async_call_llm()`
- **스킬 생태계** — 기본 70+ 스킬, 15+ 카테고리
- **ACP 서버** — VS Code, Zed, JetBrains 지원
- **CLI 스킨/테마 엔진** — 7개 내장 스킨
- **Git worktree 격리** — `hermes -w` 플래그
- **파일 시스템 체크포인트 & 롤백** — `/rollback`

### 플랫폼별 기능

- Telegram forum topic isolation
- Discord 채널 토픽·봇 필터링
- Slack 문서+비디오
- WhatsApp 멀티 사용자
- Signal 게이트웨이
- Email IMAP/SMTP
- **Home Assistant** REST + WebSocket 통합

### 보안

- 경로 탐색 방지
- 쉘 주입 하드닝
- 심볼릭 링크 경계 검증
- 프롬프트 주입 방어
- 아토믹 쓰기
- Windows 네이티브 지원

---

## 릴리스 속도의 의미

6주간 7개 릴리스 — **주당 1개 이상**의 메이저 릴리스입니다. 이 속도는 두 가지를 말해줍니다.

### 긍정적

- **활발한 개발** — 375명의 기여자가 동시에 움직임
- **빠른 피드백 반영** — 이슈 → 릴리스 사이클이 짧음
- **공급망 보안 대응 속도** — litellm 사건처럼 48시간 내 대응
- **기능 확장의 폭** — 한 달 반 만에 플랫폼 15+ 개, 프로바이더 10+ 개

### 주의할 점

- **API 안정성** — v1.0 이전이므로 마이너 버전 간 breaking change 가능
- **문서 지연** — 기능 출시 속도 > 문서 업데이트 속도
- **엣지 케이스** — 새 기능은 초기에 버그 잠복 가능성
- **학습 곡선** — 매 주 바뀌는 기능 세트를 따라가기 힘들 수 있음

::: tip 버전 고정 전략
프로덕션에서는 **특정 버전에 핀닝**하고, 주요 릴리스마다 변경 사항을 검토한 후 업그레이드하세요. `hermes --version`으로 현재 버전 확인, `hermes update --to v2026.4.8`로 특정 버전 설치.
:::

---

## 앞으로 나올 기능 (v0.9.0 예상)

GitHub 프로젝트 보드와 최근 커밋 트렌드에서 엿볼 수 있는 방향:

- **엔터프라이즈 관리 콘솔** — 중앙 정책 배포, 사용량 대시보드
- **에이전트 간 A2A 프로토콜** — 여러 Hermes 인스턴스의 협업
- **온디바이스 모델 통합** — llama.cpp, Ollama, LM Studio
- **GUI 데스크톱 앱** — Electron/Tauri 기반
- **SSO/SAML** — 엔터프라이즈 인증
- **스킬 마켓플레이스 유료 티어** — 검증된 상업 스킬 유통

::: info 주의
위 목록은 **공개된 로드맵에서 유추한 것**이며 공식 발표가 아닙니다. 확정 계획은 GitHub Milestones를 확인하세요.
:::

---

::: tip 연결 문서
- API 서버 사용법 → [API 서버](/features/api-server)
- 플러그인 시스템 → [플러그인 시스템](/features/plugins)
- 프로파일 다중 인스턴스 → [프로파일 시스템](/features/profiles)
- 새 프로바이더 선택 가이드 → [모델 선택 가이드](/guide/model-selection)
:::
