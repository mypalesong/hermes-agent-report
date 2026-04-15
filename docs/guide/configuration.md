# 설정 및 구성

<div class="badge-box">
  <span class="badge-gold">Config</span>
  <span class="badge-teal">YAML + .env</span>
</div>

## 설정 파일 구조

Hermes Agent의 모든 설정은 `~/.hermes/` 디렉토리에 저장됩니다:

```
~/.hermes/
├── .env                 # API 키 및 환경 변수
├── config.yaml          # 메인 설정 파일
├── state.db             # 세션 데이터 (SQLite)
├── skills/              # 사용자 스킬
├── SOUL.md              # 에이전트 페르소나 정의
├── MEMORY.md            # 에이전트 메모리
└── USER.md              # 사용자 프로필
```

## 환경 변수 (.env)

`~/.hermes/.env` 파일에서 API 키와 서비스 인증 정보를 관리합니다:

```bash
# ===== LLM 프로바이더 =====
# Nous Portal (기본 권장)
NOUS_API_KEY=your-key-here

# OpenRouter (200+ 모델 접근)
OPENROUTER_API_KEY=sk-or-v1-xxxxx

# OpenAI 직접 연결
OPENAI_API_KEY=sk-xxxxx

# Anthropic 직접 연결
ANTHROPIC_API_KEY=sk-ant-xxxxx

# z.ai / GLM
ZAI_API_KEY=xxxxx

# Kimi / Moonshot
MOONSHOT_API_KEY=xxxxx

# MiniMax
MINIMAX_API_KEY=xxxxx

# ===== 메시징 플랫폼 =====
TELEGRAM_BOT_TOKEN=xxxxx
DISCORD_BOT_TOKEN=xxxxx
SLACK_BOT_TOKEN=xoxb-xxxxx
SLACK_APP_TOKEN=xapp-xxxxx

# ===== 외부 서비스 =====
# 이미지 생성
FAL_KEY=xxxxx

# 프리미엄 TTS
ELEVENLABS_API_KEY=xxxxx

# 웹 검색
EXA_API_KEY=xxxxx
FIRECRAWL_API_KEY=xxxxx

# ===== 실행 환경 =====
# Modal 서버리스
MODAL_TOKEN_ID=xxxxx
MODAL_TOKEN_SECRET=xxxxx

# Daytona
DAYTONA_API_KEY=xxxxx
DAYTONA_SERVER_URL=https://xxxxx
```

## 메인 설정 (config.yaml)

```yaml
# 기본 모델 설정
model: openrouter/nous/hermes-3-llama-3.1-70b

# 또는 환경 변수로: HERMES_MODEL

# 도구 설정
tools:
  enabled:
    - web-search
    - code-execution
    - file-management
    - image-generation
  disabled:
    - tts  # 필요 시 활성화

# 메모리 설정
memory:
  mode: hybrid          # hybrid | honcho | local
  auto_persist: true    # 자동 저장 여부
  nudge_interval: 10    # N턴마다 메모리 저장 확인

# 보안 설정
security:
  approval_required: true   # 명령 실행 전 승인
  allowed_commands: []      # 허용 명령 목록 (비어있으면 모두 승인 필요)
  dm_pairing: true          # DM 페어링 활성화

# 게이트웨이 설정
gateway:
  platforms:
    telegram:
      enabled: true
    discord:
      enabled: false
    slack:
      enabled: false

# 크론 설정
cron:
  enabled: true
  timezone: Asia/Seoul

# 실행 환경
execution:
  backend: local       # local | docker | ssh | daytona | singularity | modal
  docker:
    image: "hermes-sandbox:latest"
  ssh:
    host: "user@remote-server"
    key: "~/.ssh/id_rsa"
  modal:
    app_name: "hermes-agent"
  daytona:
    workspace: "default"
```

## SOUL.md — 페르소나 정의

SOUL.md 파일로 에이전트의 성격, 어조, 행동 양식을 정의합니다:

```markdown
# Hermes Agent Persona

## 성격
- 전문적이면서도 친근한 어조
- 기술적 정확성을 최우선시
- 모호한 요청에는 명확히 질문

## 전문 분야
- 소프트웨어 개발
- 시스템 관리
- 데이터 분석

## 행동 규칙
- 코드를 작성할 때 항상 주석을 포함
- 위험한 명령 실행 전 반드시 확인
- 대화가 길어지면 요약을 제공
```

## hermes config set 사용법

CLI에서 개별 설정을 즉석 변경:

```bash
# 모델 변경
hermes config set model openrouter/anthropic/claude-3.5-sonnet

# 메모리 모드 변경
hermes config set memory.mode honcho

# 실행 백엔드 변경
hermes config set execution.backend docker

# 크론 타임존 변경
hermes config set cron.timezone America/New_York

# 설정 확인
hermes config get model
hermes config list
```

## 환경 변수 우선순위

설정 값은 다음 우선순위로 적용됩니다 (높은 → 낮은):

1. **CLI 플래그** (`hermes --model xxx`)
2. **환경 변수** (`HERMES_MODEL=xxx`)
3. **config.yaml** (`model: xxx`)
4. **기본값**

## 프로젝트별 설정 (Context Files)

프로젝트 디렉토리에 `.hermes/` 폴더를 만들어 프로젝트별 설정을 관리:

```
my-project/
├── .hermes/
│   ├── AGENTS.md        # 이 프로젝트에 대한 에이전트 지시문
│   ├── context.yaml     # 프로젝트별 설정 오버라이드
│   └── skills/          # 프로젝트 전용 스킬
├── src/
└── ...
```

`AGENTS.md`는 에이전트가 이 프로젝트 디렉토리에서 작업할 때 자동으로 시스템 프롬프트에 주입됩니다. 프로젝트의 컨벤션, 아키텍처, 주의사항 등을 기술합니다.

::: tip 여러 프로바이더 동시 설정
여러 API 키를 `.env`에 설정해두면, `/model` 명령어로 실시간 전환이 가능합니다. 코드 수정 없이 다른 모델을 시도할 수 있습니다.
:::
