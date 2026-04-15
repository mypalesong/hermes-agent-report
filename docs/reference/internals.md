# 아키텍처 내부 동작

<div class="badge-box">
  <span class="badge-red">Verified</span>
  <span class="badge-teal">Source-Derived</span>
  <span class="badge-gold">Deep</span>
</div>

> GitHub 저장소의 파일 트리, 공식 개발자 가이드(`/docs/developer-guide/architecture/`), 그리고 보안 문서(`/docs/user-guide/security/`)에서 **직접 확인된** 내부 구조와 구현 디테일을 모았습니다. 개념 다이어그램은 [시스템 아키텍처](/advanced/architecture)에, 실제 파일 이름과 함수 이름은 여기 있습니다.

## 엔트리 포인트 (3종)

모든 경로가 결국 **같은 `AIAgent` 클래스**로 수렴합니다.

```
1. CLI 엔트리 ───────────────┐
   hermes_cli/cli.py         │
   (~8,500 lines)            │
                             │
2. 게이트웨이 엔트리 ───────── ┼───▶  AIAgent (agent/run_agent.py, ~9,200 lines)
   gateway/run.py            │
   (멀티 플랫폼 어댑터)         │
                             │
3. ACP 어댑터 ───────────────┘
   acp_adapter/
   (VS Code·Zed·JetBrains)
```

**왜 중요한가**: 세 가지 다른 진입점이 **동일한 에이전트 코어**를 공유한다는 것은, 기능(스킬·메모리·도구)이 어느 접점에서든 일관되게 동작함을 의미합니다. 게이트웨이에서 작성한 스킬을 CLI에서 그대로 쓸 수 있는 이유입니다.

## 저장소 디렉토리 구조

공식 아키텍처 문서와 GitHub 파일 트리에서 확인된 **실제 top-level 디렉토리**:

| 디렉토리 | 역할 |
|---------|------|
| `agent/` | 에이전트 코어 — `run_agent.py` (9.2k lines), `prompt_builder.py`, `hermes_state.py` |
| `hermes_cli/` | CLI 인터페이스 — `cli.py` (8.5k lines), `runtime_provider.py` (프로바이더 해석) |
| `gateway/` | 메시징 게이트웨이 + 14+ 어댑터 — 엔트리: `gateway/run.py` |
| `acp_adapter/` | ACP(Agent Client Protocol) 프로토콜 어댑터 |
| `acp_registry/` | ACP 에이전트 레지스트리 |
| `tools/` | 47개 도구 구현 — `tools/registry.py`가 import time에 self-registering |
| `skills/` | 내장 스킬 번들 |
| `plugins/` | 플러그인 인프라 |
| `cron/` | 스케줄링 엔진 |
| `docker/` | Dockerfile, 샌드박스 이미지 정의 |
| `environments/` | 실행 환경(backend) 구현 |
| `tinker-atropos/` | RL 학습 환경 서브모듈 |
| `tests/` | 테스트 스위트 |
| `docs/` | 공식 문서 소스 |
| `website/` | 프로젝트 홈페이지 소스 |
| `.github/` | CI/CD 워크플로우 |

Top-level 개별 파일:

- `cli.py` (~8.5k lines) — CLI 부트스트랩
- `run_agent.py` (~9.2k lines) — AIAgent 본체
- `model_tools.py` — 도구 디스패치 구현
- `pyproject.toml` — Python 패키지 메타 + 해시 핀닝

## AIAgent 구성

`agent/run_agent.py`의 `AIAgent` 클래스가 한 턴을 처리하는 협력자들:

```
AIAgent (run_agent.py)
    │
    ├─ PromptBuilder (agent/prompt_builder.py)
    │   └─ SOUL.md + MEMORY.md + USER.md + AGENTS.md + 도구/스킬 카탈로그 조립
    │
    ├─ HermesState (agent/hermes_state.py)
    │   └─ SQLite + FTS5 기반 세션·대화 히스토리
    │
    ├─ ToolDispatcher (model_tools.py)
    │   └─ tools/registry.py 조회 후 실행
    │
    ├─ ProviderRouter (hermes_cli/runtime_provider.py)
    │   └─ 프로바이더 어댑터 선택·폴백 체인
    │
    └─ ApprovalGate
        └─ Tirith 스캐너 호출 + 정책 결정
```

## 도구 레지스트리 (`tools/registry.py`)

공식 아키텍처 문서 원문:

> **47 registered tools across 20 toolsets, self-registering at import time**

<dl class="kv">
  <dt>등록 방식</dt><dd>각 도구 모듈이 import되면 데코레이터가 레지스트리에 자신을 추가</dd>
  <dt>토구셋</dt><dd>20개의 용도별 그룹 (default, hermes-acp, headless, 커스텀)</dd>
  <dt>동적 갱신</dt><dd>MCP 서버가 연결되면 그 서버의 도구도 같은 레지스트리에 병합</dd>
  <dt>권한 메타</dt><dd>각 도구는 <code>side_effects</code>, <code>reversible</code>, <code>permission</code>을 annotation으로 선언</dd>
</dl>

::: warning 공식 도구 목록은 미공개
47개 도구의 **완전한 이름 리스트**는 공식 문서에 없습니다(`/docs/user-guide/tools/`가 404). 본 보고서의 [도구 카탈로그](/features/tools) 페이지는 README·릴리스 노트·공개 스크린샷을 조합해 재구성한 것입니다. 누락이 있을 수 있습니다.
:::

## 세션 스토어 (`agent/hermes_state.py`)

**SQLite + FTS5** 기반. 공식 아키텍처 문서에서 확인된 특징:

<dl class="kv">
  <dt>대화 계보(lineage)</dt><dd>각 턴은 parent/child 포인터를 가짐 — <code>/compress</code> 이벤트 전후를 추적 가능</dd>
  <dt>압축 이벤트 보존</dt><dd>압축된 원본도 참조 가능한 형태로 보관 (완전 삭제 아님)</dd>
  <dt>플랫폼별 격리</dt><dd>한 파일 안에 여러 플랫폼 데이터가 공존해도 네임스페이스로 분리</dd>
  <dt>원자적 쓰기</dt><dd>동시성 경합 처리 — 멀티 플랫폼이 같은 DB를 터치해도 안전</dd>
  <dt>FTS5 인덱스</dt><dd>턴 콘텐츠에 대한 전문 검색 — <code>/memory search</code>의 엔진</dd>
</dl>

공식 DDL은 공개되어 있지 않지만, 존재하는 개념 테이블:

- `sessions` — 세션 메타
- `turns` — 턴별 내용·도구 호출·비용
- `turns_fts` (가상 테이블) — FTS5 인덱스
- `skill_usage` — 학습 루프 통계
- `trajectories` — 참조만 (파일 기반 저장 추정)

## 플러그인 디스커버리 (3단계)

공식 개발자 가이드에서 확인된 플러그인 로드 경로:

```
1. ~/.hermes/plugins/           ← 사용자 전역
2. <project>/.hermes/plugins/   ← 프로젝트 로컬 (v0.6+)
3. pip entry_points             ← 패키지 설치형 (pip install hermes-plugin-*)
```

### 특수 플러그인 종류

일반 이벤트 훅 플러그인 외에, **두 가지 특수 카테고리**가 있습니다:

<dl class="kv">
  <dt>memory provider</dt><dd>메모리 백엔드 구현 (Honcho, vector, postgres 등). <strong>단일 인스턴스</strong>로만 활성 — config.yaml의 <code>memory.provider</code>로 선택</dd>
  <dt>context engine</dt><dd>컨텍스트 윈도우 관리 전략 (compressor 등). 마찬가지로 단일 인스턴스</dd>
</dl>

이 특수 플러그인은 일반 훅 플러그인과 달리 **정확히 하나만 활성**되며 config로 선택합니다.

### 등록 가능한 확장 포인트

- **도구 등록** — 새 도구 추가
- **라이프사이클 훅** — `pre_llm_call`, `post_llm_call`, `session_start`, `session_end` 등
- **CLI 서브커맨드** (v0.8.0+) — `hermes <my-cmd>` 추가
- **메모리 프로바이더** (특수)
- **컨텍스트 엔진** (특수)

자세한 것은 [플러그인 시스템](/features/plugins) 참조.

## Tirith 사전 실행 스캐너

공식 `/docs/user-guide/security/` 문서에서 확인된 Hermes 고유의 보안 레이어.

### 무엇을 하는가

셸 명령·URL·파일 경로 등을 **실행 전에** 분석하여 다음을 탐지:

- **홈그래프 URL** — `paypaI.com` 같은 시각적 유사 도메인
- **파이프 → 인터프리터** — `curl ... | sh`, `wget ... | bash` 패턴
- **터미널 이스케이프 주입** — ANSI/control 코드로 터미널 오염
- **기타 휴리스틱 기반 위험 패턴**

### 동작 방식

```
도구 호출 요청
    ↓
Tirith 서브프로세스 호출
    ├─ 입력: 도구 이름 + 인자
    ├─ 타임아웃: 5초 (기본)
    └─ 실패 정책: fail_open=true (기본)
    ↓
결과: allow | block | flag
    ↓
allow → 일반 승인 게이트로
block → 즉시 차단
flag  → 사용자에게 경고 후 확인
```

### 설정 키

| 키 | 기본값 |
|----|-------|
| `security.tirith_enabled` | (사용자가 활성화) |
| `security.tirith_path` | (자동) |
| `security.tirith_timeout` | `5` (초) |
| `security.tirith_fail_open` | `true` |

### 자동 설치

Tirith 바이너리는 GitHub에서 **SHA-256 체크섬 검증을 거쳐 자동 다운로드**됩니다 — 사용자가 수동 설치할 필요 없음. 체크섬 불일치 시 설치 거부.

::: tip fail_open 기본값이 의미하는 것
기본 `fail_open: true`는 "스캐너에 문제가 생기면 에이전트를 멈추지 않고 계속 진행"을 뜻합니다. 프로덕션·엔터프라이즈는 `false`로 바꿔 **scanner-unavailable → deny** 정책으로 운영하는 것이 권장됩니다.
:::

## 승인 모드 (3단계)

```yaml
approvals:
  mode: manual    # 모든 위험 작업에 사용자 승인
  mode: smart     # 학습된 안전 명령은 자동 승인 (v0.3.0+)
  mode: off       # 승인 게이트 비활성 (비권장)
```

`smart` 모드는 사용자가 반복 승인한 패턴을 학습하여 다음 번에는 자동 통과시킵니다. 학습은 세션·프로파일 범위로 격리됩니다.

## 크론 실행 격리

공식 아키텍처 문서에서 확인된 크론 작업의 특수 실행 환경:

<div class="pull">
크론 작업은 <strong>대화 히스토리 없이</strong> 실행됩니다. 작업에 첨부된 스킬만 컨텍스트로 주입되므로, 하루 전 대화가 크론 결과에 영향을 주지 않습니다.
</div>

이것이 의미하는 것:

- 크론은 **결정론적 환경**에서 돌아감
- 메모리(MEMORY.md)는 참조하지만 **세션 히스토리는 아님**
- 실패한 사용자 대화가 크론 작업 품질에 영향 없음
- 매 실행이 독립적 — idempotent하게 설계해야 함

## 체크포인트 시스템

파일 시스템 스냅샷을 **도구 호출 전후로 자동 저장**:

```yaml
checkpoints:
  enabled: true
  max_snapshots: 50       # 기본값
```

실행 취소(`/undo`)가 파일 변경까지 되돌리는 기반입니다. 내부적으로:

- 각 스냅샷은 변경된 파일만 저장(증분)
- 50개 초과 시 가장 오래된 것 폐기
- 세션별 격리

## 프로바이더 라우터 (`hermes_cli/runtime_provider.py`)

프로바이더 해석과 폴백 체인을 담당합니다.

```
요청 모델: "anthropic/claude-3-5-sonnet"
    ↓
1. provider='anthropic'로 파싱
    ↓
2. 등록된 프로바이더 어댑터 조회
    ↓
3. 자격 증명 풀에서 available key 선택 (v0.7.0+)
    ↓
4. 호출
    ↓
실패 (rate_limit/timeout/5xx)?
    ├─ yes → model_chain 다음 항목으로 폴백
    └─ no → 결과 반환
```

폴백 체인은 `config.yaml`의 `model_chain`으로 선언하며, `hermes_cli/runtime_provider.py`가 순차적으로 시도합니다.

## 스킬 슬래시 자동 등록

설치된 스킬은 **자동으로 슬래시 명령**이 됩니다. 예:

- `hermes skills install gif-search` → `/gif-search` 사용 가능
- `hermes skills install github-pr-workflow` → `/github-pr-workflow` 사용 가능

스킬 이름이 곧 슬래시 이름이므로, 이름 충돌을 피해야 합니다 — 특히 커뮤니티 스킬을 설치할 때 주의.

## 메시징 패키지 네이밍

공식 문서에서 확인된 플랫폼별 Python 패키지 네이밍 규약:

```
hermes-telegram      — pip install hermes-telegram
hermes-discord       — pip install hermes-discord
hermes-slack         — pip install hermes-slack
hermes-whatsapp      — pip install hermes-whatsapp
...
```

게이트웨이 어댑터가 **별도 패키지**로 배포되어 필요한 것만 설치할 수 있습니다. 의존성 경량화 + 공급망 공격 표면 최소화.

## 지원 메시징 플랫폼 (실제 17개)

README와 index가 "15+"라고 표기하지만, 공식 messaging 문서에 실제 열거된 것은 **17개**입니다:

Telegram, Discord, Slack, WhatsApp, Signal, SMS (Twilio), Email, Home Assistant, Mattermost, Matrix, DingTalk, Feishu/Lark, WeCom, Weixin (WeChat), BlueBubbles (iMessage), Open WebUI, Webhooks

::: info Open WebUI 포함의 의미
Open WebUI가 목록에 있다는 것은, Hermes가 **Open WebUI 백엔드 프로토콜을 구현**한다는 것입니다. 즉 Open WebUI 프론트엔드를 Hermes에 연결해 쓸 수 있음을 의미합니다. 이건 [Web UI 통합 패턴](/integration/web-ui)의 대안 경로가 될 수 있습니다.
:::

## 퀵 커맨드 (YAML 셸 단축키)

```yaml
quick_commands:
  dev-up:
    type: exec
    command: "pnpm dev"
  test-watch:
    type: exec
    command: "pnpm test:unit -- --watch"
  deploy-staging:
    type: exec
    command: "./scripts/deploy.sh staging"
```

CLI에서 `/dev-up`, `/test-watch`, `/deploy-staging`으로 호출. 슬래시 명령과 스킬의 중간 단계 — **타이핑 절약**이 목적.

## 실제 관찰된 미해결 이슈 영역

GitHub Issues에서 활발하게 논의되는 문제 카테고리 (v0.8.0 시점):

- **게이트웨이·통합 버그** — Telegram active-session guard, WeChat `aes_key` 인코딩, Slack `reply_in_thread` 구성 누락, WeCom 구성 이슈
- **Windows 인코딩** — `hermes doctor`의 GBK/Unicode 처리
- **비전 도구** — `vision_analyze`가 로컬 경로 지원 부족
- **모델 피커 중복** — 같은 모델이 여러 경로로 등록되어 중복 표시
- **세션 재개 루프** — 특정 조건에서 resume이 멈춤

프로덕션 도입 전 해당 이슈의 해결 여부를 확인하세요.

---

::: tip 연결 문서
- 개념적 아키텍처 → [시스템 아키텍처](/advanced/architecture)
- CLI 사용법 → [CLI 명령 전체 레퍼런스](/reference/cli)
- 설정 키 → [설정 및 환경 변수 레퍼런스](/reference/config)
- 보안 체계 전체 → [보안 체계](/advanced/security)
:::
