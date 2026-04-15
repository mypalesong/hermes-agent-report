# 설정 및 환경 변수 레퍼런스

<div class="badge-box">
  <span class="badge-red">Verified</span>
  <span class="badge-teal">v0.8.0</span>
  <span class="badge-gold">config.yaml + .env</span>
</div>

> 공식 configuration 문서와 릴리스 노트에서 직접 확인된 **모든 설정 키와 환경 변수**. 기본값이 있는 경우 괄호로 표시합니다.

## 설정 파일 위치

```
~/.hermes/
├── config.yaml        # 메인 설정
├── .env               # API 키 및 환경 변수
├── auth.json          # 프로바이더 인증 정보
├── SOUL.md            # 에이전트 페르소나
├── memories/          # 메모리 디렉토리
├── skills/            # 사용자·설치 스킬
├── cron/              # 크론 작업 정의
├── sessions/          # 세션 저장소
└── logs/              # v0.8.0+ 중앙 로그
```

**우선순위**: CLI 플래그 > config.yaml > .env > 내장 기본값

## Agent · 모델

| 키 | 기본값 | 설명 |
|----|-------|------|
| `agent.max_turns` | `90` | 한 턴에서의 도구 호출 상한 |
| `agent.reasoning_effort` | — | 추론 깊이 조절 (`high`/`medium`/`low`) |
| `agent.tool_use_enforcement` | `auto` | GPT 도구 호출 강제 정책 |
| `model.provider` | — | 기본 프로바이더 (openrouter, anthropic, nous, ...) |
| `model.model` | — | 모델 식별자 |
| `model.base_url` | — | 커스텀 엔드포인트 |

## 실행 환경 (Terminal Backend)

| 키 | 기본값 | 설명 |
|----|-------|------|
| `terminal.backend` | `local` | `local` / `docker` / `ssh` / `modal` / `daytona` / `singularity` |
| `terminal.cwd` | — | 작업 디렉토리 |
| `terminal.timeout` | `180` | 명령 타임아웃(초) |
| `terminal.persistent_shell` | — | 호출 간 셸 상태 유지 |
| `terminal.env_passthrough` | — | 호스트 환경 변수 전달 |
| `docker_image` | — | Docker 샌드박스 이미지 |
| `docker_mount_cwd_to_workspace` | — | cwd를 /workspace로 마운트 |
| `docker_forward_env` | — | 환경 변수 전달 |
| `docker_volumes` | — | 추가 볼륨 |
| `container_cpu` | — | CPU 제한 |
| `container_memory` | — | 메모리 제한 |
| `container_disk` | — | 디스크 제한 |
| `container_persistent` | — | 컨테이너 재사용 |
| `modal_image` | — | Modal 전용 이미지 |
| `daytona_image` | — | Daytona 전용 |
| `singularity_image` | — | Singularity 전용 |

## 메모리

| 키 | 기본값 | 설명 |
|----|-------|------|
| `memory.memory_enabled` | `true` | 전역 메모리 활성화 |
| `memory.user_profile_enabled` | — | USER.md 자동 업데이트 |
| `memory.memory_char_limit` | `2200` | MEMORY.md 요약 주입 문자 상한 |
| `memory.user_char_limit` | `1375` | USER.md 주입 문자 상한 |

## 컨텍스트 압축

| 키 | 기본값 | 설명 |
|----|-------|------|
| `compression.enabled` | — | `/compress` 자동화 |
| `compression.threshold` | `0.50` | 컨텍스트 이 비율 초과 시 트리거 |
| `compression.target_ratio` | `0.20` | 목표 축소 비율 |
| `compression.protect_last_n` | `20` | 최근 N턴은 건드리지 않음 |
| `compression.summary_model` | — | 요약용 모델 |
| `compression.summary_provider` | `auto` | 요약용 프로바이더 |
| `compression.summary_base_url` | — | 요약 전용 엔드포인트 |

## 컨텍스트 엔진

| 키 | 기본값 | 설명 |
|----|-------|------|
| `context.engine` | `compressor` | 플러거블 컨텍스트 엔진 (v0.7.0+) |
| `context.file_read_max_chars` | `100000` | 파일 읽기 단건 상한 |
| `context.worktree` | — | Git worktree 자동 사용 |

## 보조 모델 (모델 게이팅)

v0.8.0+에서 작업 유형별로 다른 모델을 쓰도록 하는 설정. 각 `auxiliary.<task>` 하위에 다음 키가 있습니다: `provider`, `model`, `base_url`, `api_key`, `timeout`.

| 작업 | 설명 |
|------|------|
| `auxiliary.vision` | 이미지 분석 |
| `auxiliary.web_extract` | 웹 추출 |
| `auxiliary.approval` | 자동 승인 판단 |
| `auxiliary.compression` | 컨텍스트 요약 |
| `auxiliary.session_search` | 세션 검색 리랭크 |
| `auxiliary.skills_hub` | 스킬 허브 질의 |
| `auxiliary.mcp` | MCP 서버 보조 |
| `auxiliary.flush_memories` | 메모리 큐레이션 |

## 디스플레이 (TUI)

| 키 | 기본값 | 설명 |
|----|-------|------|
| `display.tool_progress` | — | 도구 진행 표시 |
| `display.tool_progress_command` | — | 커스텀 진행 커맨드 |
| `display.skin` | — | TUI 스킨 (7종 내장) |
| `display.personality` | — | 페르소나 (기본·pirate·kawaii·concise) |
| `display.compact` | — | 컴팩트 모드 |
| `display.resume_display` | — | 재개 시 화면 표시 |
| `display.bell_on_complete` | — | 완료 시 벨 |
| `display.show_reasoning` | — | 추론 과정 표시 |
| `display.streaming` | — | 스트리밍 표시 |
| `display.show_cost` | — | 비용 표시 |
| `display.tool_preview_length` | — | 도구 미리보기 길이 |
| `display.tool_progress_overrides` | — | 도구별 진행 오버라이드 |

## 스트리밍

| 키 | 기본값 | 설명 |
|----|-------|------|
| `streaming.enabled` | — | 스트리밍 on/off |
| `streaming.transport` | — | 전송 방식 |
| `streaming.edit_interval` | — | 편집 간격 |
| `streaming.buffer_threshold` | — | 버퍼 임계값 |
| `streaming.cursor` | — | 커서 표시 |

## 음성 (TTS/STT)

| 키 | 기본값 | 설명 |
|----|-------|------|
| `tts.provider` | — | `edge` / `elevenlabs` / `openai` / `neutts` |
| `stt.provider` | — | `local` / `groq` / `openai` |
| `voice.record_key` | — | 녹음 시작 키 |
| `voice.max_recording_seconds` | — | 최대 녹음 시간 |
| `voice.auto_tts` | — | 자동 TTS |
| `voice.silence_threshold` | — | 무음 임계값 |
| `voice.silence_duration` | — | 무음 지속 시간 |

## 웹 · 브라우저

| 키 | 기본값 | 설명 |
|----|-------|------|
| `web.backend` | — | `firecrawl` / `parallel` / `tavily` / `exa` |
| `browser.inactivity_timeout` | — | 브라우저 유휴 타임아웃 |
| `browser.command_timeout` | — | 명령 타임아웃 |
| `browser.record_sessions` | — | 세션 녹화 |
| `browser.camofox.managed_persistence` | — | Camofox 영구 세션 관리 (v0.7.0+) |

## 코드 실행

| 키 | 기본값 | 설명 |
|----|-------|------|
| `code_execution.timeout` | `300` | 코드 실행 타임아웃 |
| `code_execution.max_tool_calls` | `50` | 최대 호출 수 |

## 메시징 공통

| 키 | 기본값 | 설명 |
|----|-------|------|
| `group_sessions_per_user` | — | 그룹 내 사용자별 세션 분리 |
| `unauthorized_dm_behavior` | `pair` | `pair` / `ignore` |
| `human_delay.mode` | — | 사람스러운 지연 모드 |
| `human_delay.min_ms` | — | 최소 지연 |
| `human_delay.max_ms` | — | 최대 지연 |

## 플랫폼별

```yaml
discord:
  require_mention: true        # @멘션 시에만 응답
  free_response_channels: []   # 자유 응답 채널
  auto_thread: false           # 자동 스레드 생성

slack:
  reply_in_thread: true        # 스레드로 답변
```

## 보안

| 키 | 기본값 | 설명 |
|----|-------|------|
| `privacy.redact_pii` | `false` | PII 리댁션 |
| `security.redact_secrets` | `true` | 시크릿 자동 리댁션 |
| `security.tirith_enabled` | — | Tirith 사전 실행 스캐너 |
| `security.tirith_path` | — | 바이너리 경로 |
| `security.tirith_timeout` | `5` | 스캐너 타임아웃(초) |
| `security.tirith_fail_open` | `true` | 스캐너 실패 시 통과 |
| `security.website_blocklist.enabled` | — | 웹사이트 블록리스트 |
| `security.website_blocklist.domains` | — | 차단 도메인 |
| `security.website_blocklist.shared_files` | — | 공유 블록리스트 파일 |
| `approvals.mode` | — | `manual` / `smart` / `off` |

## 체크포인트

| 키 | 기본값 | 설명 |
|----|-------|------|
| `checkpoints.enabled` | — | 파일 시스템 체크포인트 |
| `checkpoints.max_snapshots` | `50` | 스냅샷 상한 |

## 기타

| 키 | 기본값 | 설명 |
|----|-------|------|
| `clarify.timeout` | `120` | 사용자 응답 대기 |
| `timezone` | — | 기본 타임존 |
| `quick_commands.<name>.type` | `exec` | 퀵 커맨드 타입 |
| `quick_commands.<name>.command` | — | 실행할 셸 명령 |
| `skills.config.<name>` | — | 스킬별 설정 |
| `delegation.model` | — | 위임용 모델 |
| `delegation.provider` | — | 위임용 프로바이더 |
| `delegation.base_url` | — | 위임용 엔드포인트 |
| `delegation.api_key` | — | 위임용 키 |

## 환경 변수 전수

### LLM 프로바이더 API 키

- `OPENROUTER_API_KEY`
- `ANTHROPIC_API_KEY`
- `OPENAI_API_KEY`
- `GOOGLE_API_KEY`
- `GROQ_API_KEY`

### 실행 환경

- `MODAL_TOKEN_ID`, `MODAL_TOKEN_SECRET`
- `DAYTONA_API_KEY`
- `TERMINAL_SSH_HOST`, `TERMINAL_SSH_USER`, `TERMINAL_SSH_PORT`, `TERMINAL_SSH_KEY`
- `TERMINAL_SSH_PERSISTENT`
- `TERMINAL_LOCAL_PERSISTENT`
- `TERMINAL_SCRATCH_DIR`
- `TERMINAL_SANDBOX_DIR`
- `TERMINAL_DOCKER_VOLUMES`
- `TERMINAL_CWD`

### 웹 검색 · 추출

- `FIRECRAWL_API_KEY`, `FIRECRAWL_API_URL`
- `TAVILY_API_KEY`
- `EXA_API_KEY`
- `PARALLEL_API_KEY`, `PARALLEL_SEARCH_MODE`

### 음성

- `VOICE_TOOLS_OPENAI_KEY`
- `STT_GROQ_MODEL`
- `STT_OPENAI_MODEL`
- `STT_OPENAI_BASE_URL`
- `GROQ_BASE_URL`

### 보조 모델

- `AUXILIARY_VISION_*` (provider, model, base_url, api_key 등 접미사)
- `AUXILIARY_WEB_EXTRACT_*`
- `CUSTOM_VISION_URL`
- `DELEGATION_KEY`

### 메시징

- `MESSAGING_CWD`

### 스트리밍 · API 타임아웃

- `HERMES_STREAM_READ_TIMEOUT` (120)
- `HERMES_STREAM_STALE_TIMEOUT` (180)
- `HERMES_API_TIMEOUT` (1800)

### 보안

- `HERMES_YOLO_MODE`

## .env 파일 예시 (최소 작동)

```bash
# LLM 프로바이더 중 하나는 필수
OPENROUTER_API_KEY=sk-or-v1-...
# 또는
ANTHROPIC_API_KEY=sk-ant-...

# 메시징 (선택)
TELEGRAM_BOT_TOKEN=...
DISCORD_BOT_TOKEN=...

# Modal 서버리스 실행 (선택)
MODAL_TOKEN_ID=...
MODAL_TOKEN_SECRET=...
```

## config.yaml 예시 (실전 세팅)

```yaml
model:
  provider: anthropic
  model: claude-3-5-sonnet-20241022

agent:
  max_turns: 120
  reasoning_effort: medium

terminal:
  backend: docker
  timeout: 300

memory:
  memory_enabled: true
  user_profile_enabled: true

compression:
  enabled: true
  threshold: 0.55
  protect_last_n: 25

auxiliary:
  vision:
    provider: nous
    model: mimo-v2-pro
  compression:
    provider: nous
    model: mimo-v2-pro

security:
  tirith_enabled: true
  redact_secrets: true
  website_blocklist:
    enabled: true
    domains: ["attacker.com"]

approvals:
  mode: smart

display:
  skin: dark-editorial
  show_cost: true
  show_reasoning: false

checkpoints:
  enabled: true
  max_snapshots: 100
```

---

::: tip 다른 레퍼런스
- 명령 이름 찾기 → [CLI 명령 전체 레퍼런스](/reference/cli)
- 내부 동작 원리 → [아키텍처 내부 동작](/reference/internals)
:::
