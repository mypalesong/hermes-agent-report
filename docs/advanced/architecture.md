# 시스템 아키텍처

<div class="badge-box">
  <span class="badge-red">Deep Dive</span>
  <span class="badge-teal">5-Layer Architecture</span>
  <span class="badge-gold">Async Core</span>
</div>

> Hermes Agent의 내부 구조를 레이어별로 해부합니다. 코드를 읽지 않고도 **각 컴포넌트가 무엇을 담당하고, 어떻게 서로 이야기하는지** 이해할 수 있게 설계했습니다.

## 5-레이어 아키텍처 한눈에

```
┌──────────────────────────────────────────────────────────────┐
│                     Interface Layer                          │
│  ┌──────┐  ┌─────────┐  ┌──────┐  ┌────────┐  ┌────────┐    │
│  │ CLI  │  │ Gateway │  │ ACP  │  │  Cron  │  │  Web   │    │
│  │ TUI  │  │  15+    │  │ IDE  │  │Engine  │  │  API   │    │
│  └──┬───┘  └────┬────┘  └──┬───┘  └───┬────┘  └────┬───┘    │
│     └───────────┴──────────┴──────────┴────────────┘        │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
┌──────────────────────────────────────────────────────────────┐
│                       Agent Core                              │
│  ┌─────────────────────────────────────────────────────┐     │
│  │  Conversation Manager · State Machine              │     │
│  │  ┌──────────┐ ┌──────────┐ ┌─────────────┐         │     │
│  │  │  System  │ │ Context  │ │    Tool     │         │     │
│  │  │  Prompt  │ │  Window  │ │ Orchestrator│         │     │
│  │  │  Builder │ │  Manager │ │             │         │     │
│  │  └──────────┘ └──────────┘ └─────────────┘         │     │
│  │  ┌──────────┐ ┌──────────┐ ┌─────────────┐         │     │
│  │  │ Approval │ │   Cost   │ │  Trajectory │         │     │
│  │  │   Gate   │ │  Tracker │ │   Recorder  │         │     │
│  │  └──────────┘ └──────────┘ └─────────────┘         │     │
│  └─────────────────────────────────────────────────────┘     │
│  ┌─────────────────────────────────────────────────────┐     │
│  │         Model Provider Abstraction                  │     │
│  │  Nous · OpenRouter · OpenAI · Anthropic · Custom    │     │
│  └─────────────────────────────────────────────────────┘     │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
┌──────────────────────────────────────────────────────────────┐
│                     Capability Layer                         │
│  ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐  ┌───────┐  │
│  │ Tools  │  │ Skills │  │Plugins │  │  MCP   │  │Script │  │
│  │ (47+)  │  │ (643+) │  │        │  │Clients │  │  RPC  │  │
│  └────────┘  └────────┘  └────────┘  └────────┘  └───────┘  │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
┌──────────────────────────────────────────────────────────────┐
│                    Persistence Layer                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────────┐  │
│  │ Memory   │  │ Session  │  │  Honcho  │  │ Trajectory  │  │
│  │MEMORY.md │  │state.db  │  │  Peers   │  │    Store    │  │
│  │USER.md   │  │ (SQLite) │  │          │  │             │  │
│  └──────────┘  └──────────┘  └──────────┘  └─────────────┘  │
└──────────────────────────────┬──────────────────────────────┘
                               ▼
┌──────────────────────────────────────────────────────────────┐
│                     Execution Layer                          │
│  ┌──────┐  ┌────────┐  ┌─────┐  ┌───────┐  ┌────────────┐   │
│  │Local │  │ Docker │  │ SSH │  │Daytona│  │Singularity │   │
│  └──────┘  └────────┘  └─────┘  └───────┘  └────────────┘   │
│                          ┌───────┐                            │
│                          │ Modal │                            │
│                          └───────┘                            │
└──────────────────────────────────────────────────────────────┘
```

이 구조는 **도메인 주도 설계(DDD)의 레이어 아키텍처**와 **Ports & Adapters**를 혼합한 형태로, 각 레이어가 상위 레이어에만 의존합니다.

## Layer 1 · Interface Layer

사용자 접점. 입력을 정규화해 Agent Core로 넘기고, 응답을 사용자에게 전달합니다.

### hermes_cli — 터미널 TUI

`prompt-toolkit` 기반. 주요 컴포넌트:

<dl class="kv">
  <dt>InputLoop</dt><dd>멀티라인 편집, 히스토리, 자동완성</dd>
  <dt>StreamRenderer</dt><dd>토큰 스트림을 마크다운/코드 하이라이트와 함께 렌더</dd>
  <dt>ApprovalPrompt</dt><dd>도구 실행 승인 UI (색상 구분, diff 뷰)</dd>
  <dt>SlashRouter</dt><dd>`/` 명령어 파싱 및 라우팅</dd>
  <dt>SessionPanel</dt><dd>세션 상태 바 — 모델, 토큰, 토구셋, 프로파일</dd>
</dl>

### gateway — 멀티 플랫폼 어댑터

각 플랫폼마다 별도 어댑터 클래스. 공통 인터페이스 `PlatformAdapter`를 구현합니다.

```python
class PlatformAdapter(Protocol):
    async def send(self, channel_id: str, message: Message) -> None: ...
    async def stream_incoming(self) -> AsyncIterator[Message]: ...
    async def pair_user(self, user_id: str) -> PairingResult: ...
    def normalize_message(self, raw: Any) -> Message: ...
```

구현체: `TelegramAdapter`, `DiscordAdapter`, `SlackAdapter`, `MatrixAdapter`, `EmailAdapter`, `SmsAdapter`, ...

게이트웨이 코어는 어댑터들의 입력 스트림을 **하나의 통합 스트림**으로 merge하고, 세션 라우터를 거쳐 Agent Core로 보냅니다.

### ACP — IDE 통합

Agent Client Protocol은 JSON-RPC over stdio 기반. IDE 플러그인이 클라이언트가 되고, `hermes acp` 프로세스가 서버입니다.

주요 메서드:

| 메서드 | 방향 | 용도 |
|-------|------|------|
| `agent/chat` | IDE→Agent | 사용자 메시지 전송 |
| `agent/stream` | Agent→IDE | 토큰 스트림 |
| `file/apply_edit` | Agent→IDE | diff 적용 요청 (사용자 승인 후 IDE가 파일 쓰기) |
| `shell/run` | Agent→IDE | IDE 터미널에서 명령 실행 |
| `approval/ask` | Agent→IDE | 승인 UI 띄우기 |

### cron — 스케줄 엔진

자연어 → cron 표현식 변환 + APScheduler 기반 실행기. 실행 결과는 게이트웨이나 이메일로 라우팅됩니다.

## Layer 2 · Agent Core

에이전트의 "두뇌". 가장 복잡한 레이어이므로 서브컴포넌트를 자세히 봅시다.

### System Prompt Builder

매 턴 시스템 프롬프트를 **동적으로 재조립**합니다. 이것이 [프롬프트 관리](/reusability/prompts)에서 설명한 레이어링의 실제 구현입니다.

```python
def build_system_prompt(ctx: TurnContext) -> str:
    parts = [
        BASE_SYSTEM_PROMPT,                    # 프레임워크 내장
        load(SOUL_MD),                          # Layer 1
        load(USER_MD),                          # Layer 2
        render_profile(ctx.profile),            # 환경별
        load_project_agents_md(ctx.cwd),        # Layer 3
        render_skill_catalog(ctx.active_skills),
        render_tool_catalog(ctx.active_toolset),
        render_memory_snapshot(ctx.memory),
    ]
    return "\n\n".join(p for p in parts if p)
```

캐시 경계(`cache_control: ephemeral`)는 각 파트 뒤에 삽입되어 프롬프트 캐싱 효과를 극대화합니다.

### Context Window Manager

토큰 예산을 관리합니다.

```python
class ContextWindowManager:
    def budget(self, model: ModelInfo) -> Budget:
        total = model.context_length
        return Budget(
            system=min(total * 0.3, 8000),    # 시스템 프롬프트 30%
            history=total * 0.5,               # 히스토리 50%
            tools=total * 0.15,                # 도구 결과 15%
            reserve=total * 0.05,              # 여유 5%
        )
    
    def compact_if_needed(self, conv: Conversation) -> Conversation:
        if conv.token_count > budget.threshold:
            return llm_summarize_old_turns(conv)
        return conv
```

`/compress` 명령은 이 매니저를 직접 호출합니다.

### Tool Orchestrator

도구 호출 계획을 실행합니다.

```python
async def execute_tool_calls(calls: list[ToolCall]) -> list[ToolResult]:
    # 1. 병렬 가능성 분석
    groups = plan_parallel_groups(calls)
    
    results = []
    for group in groups:
        # 2. 권한 게이트 일괄 확인
        await approval_gate.check_batch(group)
        
        # 3. 병렬 실행 (도구가 서로 독립적일 때만)
        group_results = await asyncio.gather(*[
            execute_single(call) for call in group
        ])
        results.extend(group_results)
    
    return results
```

**병렬 가능성 분석**은 도구의 `side_effects` 태깅을 읽어 판단합니다. 두 도구가 같은 파일을 쓰려 하면 순차 실행, 서로 다른 네트워크 요청이면 병렬 실행.

### Model Provider Abstraction

다양한 LLM API를 동일 인터페이스로 감쌉니다.

```python
class ModelProvider(Protocol):
    async def chat(
        self,
        messages: list[Message],
        tools: list[ToolSchema],
        options: ChatOptions,
    ) -> AsyncIterator[ChatDelta]: ...

class NousProvider(ModelProvider): ...
class OpenRouterProvider(ModelProvider): ...
class OpenAIProvider(ModelProvider): ...
class AnthropicProvider(ModelProvider): ...
class CustomOpenAICompatProvider(ModelProvider): ...
```

프로바이더 어댑터는 다음 차이를 흡수합니다.

- 메시지 포맷 (OpenAI vs Anthropic 스타일)
- 도구 호출 규약 (JSON vs XML tool use)
- 스트리밍 이벤트 타입
- 프롬프트 캐싱 지시
- 에러 코드 및 재시도 정책 (`tenacity`)

## Layer 3 · Capability Layer

에이전트가 "할 수 있는 것"을 정의합니다.

### tools/

각 도구는 `BaseTool` 서브클래스 또는 `@tool` 데코레이터로 등록됩니다. 레지스트리는 시작 시 디렉토리를 스캔하여 빌드.

### skills/

`SkillLoader`가 `~/.hermes/skills/`, `<proj>/.hermes/skills/`, 내장 `skills/`를 스캔하여 **카탈로그 인덱스**를 빌드합니다. 인덱스는 `name`, `description`, `triggers`만 담고, 본문은 lazy load.

### plugins/

이벤트 훅 시스템. 주요 훅:

| 훅 | 타이밍 | 용도 |
|---|------|------|
| `before_turn` | 턴 시작 전 | 컨텍스트 수정 |
| `after_turn` | 턴 완료 후 | 로깅, 메트릭 |
| `on_tool_call` | 도구 호출 직전 | 감사, 차단 |
| `on_tool_result` | 도구 결과 수신 | 변환, 필터 |
| `on_skill_extract` | 스킬 추출 직후 | 커스텀 저장 |
| `on_approval` | 승인 요청 | 자동화 (정책 기반) |

### MCP 클라이언트

각 MCP 서버마다 별도 클라이언트 프로세스/연결을 유지합니다. stdio는 `asyncio.subprocess`로, SSE는 `httpx.AsyncClient`로.

## Layer 4 · Persistence Layer

상태·지식·이력을 저장합니다.

### Memory Store

파일 기반 + 선택적 Honcho 동기화. 파일 포맷은 Markdown, 메타데이터는 YAML frontmatter.

### Session Store (state.db)

SQLite 스키마 (단순화):

```sql
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  created_at INTEGER,
  last_active INTEGER,
  title TEXT,
  platform TEXT,
  workspace_path TEXT,
  metadata JSON
);

CREATE TABLE turns (
  id TEXT PRIMARY KEY,
  session_id TEXT REFERENCES sessions(id),
  turn_index INTEGER,
  role TEXT,               -- user | assistant | tool | system
  content JSON,
  tool_calls JSON,
  cost_tokens INTEGER,
  duration_ms INTEGER,
  created_at INTEGER
);

CREATE VIRTUAL TABLE turns_fts USING fts5(content, session_id);
```

FTS5 가상 테이블이 [메모리 전문 검색](/features/memory#전문-검색-full-text-search)의 엔진입니다.

### Honcho Peers

Honcho 서비스의 local cache. 네트워크 중단 시 fallback으로 쓰입니다.

### Trajectory Store

`~/.hermes/trajectories/*.jsonl` — 한 줄에 하나의 트라젝토리 JSON. 학습 루프의 원자료입니다.

## Layer 5 · Execution Layer

도구가 실제로 "어디서 실행되는가"를 결정합니다.

각 백엔드는 `ExecutionBackend` 인터페이스를 구현합니다.

```python
class ExecutionBackend(Protocol):
    async def run_command(self, cmd: str, env: dict, cwd: str, timeout: int) -> CmdResult: ...
    async def read_file(self, path: str) -> bytes: ...
    async def write_file(self, path: str, content: bytes) -> None: ...
    async def spawn_process(self, ...) -> ProcessHandle: ...
    @property
    def isolation_level(self) -> Isolation: ...
```

자세한 내용은 [실행 환경](/advanced/execution-backends) 참조.

## 요청 처리 전체 흐름 (한 턴의 생애)

```
1. 사용자 입력
   └─ CLI/Gateway/ACP/Cron이 Message 객체 생성
      
2. Session Router
   └─ session_id 결정 (per-directory/global/manual)
   └─ 이전 히스토리 로드
      
3. TurnContext 구성
   └─ profile, workspace, active_toolset, active_skills
      
4. System Prompt Builder
   └─ 모든 레이어 병합, 캐시 경계 삽입
      
5. Context Window Manager
   └─ 토큰 예산 확인, 필요 시 /compress 실행
      
6. Model Provider
   └─ 선택된 프로바이더 어댑터로 chat() 호출
   └─ 스트리밍 ChatDelta 수신
      
7. 응답 파싱
   ├─ 텍스트 → Interface로 스트림
   └─ tool_call → Tool Orchestrator
      
8. Tool Orchestrator
   ├─ 도구 계획 (병렬 그룹)
   ├─ Approval Gate 확인
   └─ Execution Backend 위임
      
9. 결과 수신
   └─ tool_result 메시지로 6단계로 복귀
      
10. 도구 호출이 없을 때까지 6–9 반복
      
11. 최종 응답 스트림 완료
      
12. Post-turn 훅
    ├─ Trajectory Recorder 기록
    ├─ Session Store에 turn 저장
    ├─ Memory Curator 넛지 (조건부)
    ├─ Learning Loop 추출기 평가 (조건부)
    └─ Cost Tracker 업데이트
      
13. 플러그인 after_turn 훅 호출
```

한 턴에서 수행되는 I/O는 대부분 **asyncio** 기반이므로 네트워크 대기 중에 다른 작업(Honcho 프리페치, 트라젝토리 디스크 쓰기)이 동시 진행됩니다.

## 모듈 디렉토리 구조 (검증됨)

공식 아키텍처 문서와 GitHub 파일 트리에서 확인된 **실제** 디렉토리 구조:

```
hermes-agent/
├── agent/                   # 에이전트 코어
│   ├── run_agent.py           # AIAgent 클래스 (~9,200 lines)
│   ├── prompt_builder.py      # 시스템 프롬프트 조립
│   └── hermes_state.py        # SQLite + FTS5 상태 관리
├── hermes_cli/              # CLI 인터페이스
│   ├── cli.py                 # CLI 엔트리 (~8,500 lines)
│   └── runtime_provider.py    # 프로바이더 해석·폴백
├── gateway/                 # 14+ 메시징 어댑터
│   └── run.py                 # 게이트웨이 엔트리
├── acp_adapter/             # ACP (IDE) 프로토콜
├── acp_registry/            # ACP 에이전트 레지스트리
├── tools/                   # 도구 구현
│   └── registry.py            # 47 tools across 20 toolsets, self-registering
├── skills/                  # 내장 스킬 번들
├── plugins/                 # 플러그인 인프라
├── cron/                    # 스케줄링 엔진
├── environments/            # 실행 백엔드 구현
├── docker/                  # Dockerfile, 샌드박스 정의
├── tinker-atropos/          # RL 학습 환경 (서브모듈)
├── tests/
├── docs/
├── website/
├── .github/
├── cli.py                   # Top-level CLI bootstrap
├── run_agent.py             # Top-level AIAgent (~9.2k lines)
├── model_tools.py           # 도구 디스패치 구현
└── pyproject.toml           # 해시 핀닝된 의존성
```

### 세 엔트리 포인트, 하나의 AIAgent

공식 개발자 가이드 원문을 그대로 옮기면:

> **3 entry points (CLI `cli.py`, Gateway `gateway/run.py`, ACP adapter) → unified `AIAgent` class in `run_agent.py`**

세 접점이 **같은 코어**를 공유하므로 기능·스킬·메모리가 어느 인터페이스에서든 일관되게 동작합니다.

### 47 tools across 20 toolsets

공식 원문:

> **47 registered tools across 20 toolsets, self-registering at import time** (`tools/registry.py`)

각 도구는 import 시점에 데코레이터를 통해 레지스트리에 자기 자신을 등록합니다. MCP 서버가 연결되면 그 서버가 제공하는 도구도 **같은 레지스트리에 병합**되어 일관된 카탈로그가 됩니다.

파일 이름·줄 수까지 포함한 더 자세한 내부 구조는 [아키텍처 내부 동작](/reference/internals) 참조.

## 확장 포인트 (어디를 건드려야 하는가)

| 하고 싶은 일 | 건드릴 곳 |
|------------|-----------|
| 새 LLM 프로바이더 추가 | `providers/` 에 어댑터 작성 |
| 새 내장 도구 | `tools/`에 `@tool` 모듈 |
| 새 메시징 플랫폼 | `gateway/adapters/`에 어댑터 |
| 새 실행 백엔드 | `execution/`에 Backend 구현 |
| 턴 이벤트에 훅 걸기 | 플러그인 작성 |
| 커스텀 스킬 | `~/.hermes/skills/<name>/` |
| 커스텀 메모리 규칙 | `memory_curator.py` 서브클래싱 |
| 커스텀 승인 정책 | `approval_gate.py` 플러그인 훅 |

대부분의 확장은 **코어 코드를 건드리지 않고** 가능합니다 — 이것이 플러그인·어댑터 아키텍처의 가치입니다.

## 성능 특성

<dl class="kv">
  <dt>콜드 스타트</dt><dd>CLI 기동 ~600–900ms (Python 인터프리터 + 스킬 인덱스 로드)</dd>
  <dt>턴 지연</dt><dd>모델 첫 토큰까지 300–800ms (프로바이더·캐시 적중률 의존)</dd>
  <dt>토큰 처리량</dt><dd>모델 한계 그대로 (Hermes는 오버헤드 < 5%)</dd>
  <dt>메모리 검색</dt><dd>FTS5 대부분 10ms 이하</dd>
  <dt>스킬 매칭</dt><dd>카탈로그 인덱스 인메모리 → 1ms 이내</dd>
  <dt>Honcho 프리페치</dt><dd>턴 종료 직후 시작, 다음 턴엔 완료</dd>
</dl>

## 핵심 설계 결정 & 트레이드오프

### 결정 1 · Markdown 파일 기반 상태

**선택**: 프롬프트·메모리를 DB가 아닌 Markdown 파일에.
**이유**: 투명성, git 친화, LLM 직접 주입, 이식성.
**대가**: 대용량 검색 성능은 FTS5에 의존. DB만큼 트랜잭셔널하지 않음.

### 결정 2 · 스킬 = 디렉토리

**선택**: 스킬을 단일 파일이 아닌 디렉토리 번들로.
**이유**: progressive disclosure, 스크립트·예시·테스트 동봉.
**대가**: 간단한 스킬도 디렉토리라 다소 무겁게 느껴질 수 있음.

### 결정 3 · OpenAI SDK 기반 추상화

**선택**: 모델 호출의 기준 인터페이스로 OpenAI SDK를 채택.
**이유**: 가장 널리 쓰이고, OpenRouter가 호환성을 제공.
**대가**: Anthropic 고유 기능(확장 사고 등)은 어댑터가 흡수해야 함.

### 결정 4 · 동기적 대화 루프 + 비동기 I/O

**선택**: 한 턴 안에서는 sequential하지만, I/O는 asyncio로 동시 처리.
**이유**: 에이전트 상태 추론을 단순화.
**대가**: 서브에이전트 병렬은 별도 메커니즘으로 구현.

### 결정 5 · 실행 백엔드 6종

**선택**: Local부터 Modal까지 6종 지원.
**이유**: 인프라 무관 설계, 개인~엔터프라이즈 스펙트럼 커버.
**대가**: 백엔드마다 엣지 케이스, 테스트 매트릭스 확장.

---

::: tip 연결 문서
- 각 백엔드 상세 → [실행 환경](/advanced/execution-backends)
- MCP 클라이언트 내부 → [MCP 서버 연동](/advanced/mcp)
- 서브에이전트 병렬 처리 → [서브에이전트](/advanced/subagents)
- ACP 프로토콜 세부 → [ACP (IDE 통합)](/advanced/acp)
:::
