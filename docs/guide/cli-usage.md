# CLI 사용법

<div class="badge-box">
  <span class="badge-red">Core Feature</span>
  <span class="badge-teal">TUI Interface</span>
</div>

> Hermes Agent의 CLI는 단순한 명령줄이 아닌, 풍부한 기능의 **터미널 사용자 인터페이스(TUI)** 입니다.

## 기본 명령어

### 핵심 명령어 테이블

| 명령어 | 설명 | 용도 |
|--------|------|------|
| `hermes` | 대화형 CLI 실행 | 일상적 사용 |
| `hermes model` | LLM 모델 선택 | 모델 변경 |
| `hermes tools` | 도구 구성 | 도구 활성화/비활성화 |
| `hermes config set` | 개별 설정 변경 | 세부 설정 |
| `hermes gateway` | 메시징 게이트웨이 | 플랫폼 연결 |
| `hermes setup` | 설정 마법사 | 초기 설정 |
| `hermes update` | 버전 업데이트 | 최신 버전 설치 |
| `hermes doctor` | 시스템 진단 | 문제 해결 |
| `hermes status` | 상태 확인 | API 키, 설정 확인 |
| `hermes claw migrate` | OpenClaw 마이그레이션 | 기존 데이터 이전 |
| `hermes acp` | ACP 모드 실행 | IDE 통합 |

## TUI 기능

### 멀티라인 편집

CLI에서 여러 줄의 입력을 작성할 수 있습니다. `prompt-toolkit` 기반으로 구현되어 있어 풍부한 편집 경험을 제공합니다.

### 슬래시 명령어 자동완성

`/`를 입력하면 사용 가능한 명령어 목록이 자동완성으로 표시됩니다. 타이핑하면서 실시간으로 필터링됩니다.

### 스트리밍 출력

에이전트의 응답이 토큰 단위로 실시간 스트리밍됩니다. 긴 응답도 즉시 확인을 시작할 수 있습니다.

### 대화 히스토리 탐색

이전 대화를 탐색하고 이어서 진행할 수 있습니다. 세션이 SQLite 데이터베이스(`state.db`)에 지속적으로 저장됩니다.

### 인터럽트 & 리디렉트

응답 중간에 `Ctrl+C`로 인터럽트하고 새로운 방향으로 대화를 전환할 수 있습니다. 에이전트가 잘못된 방향으로 진행 중일 때 유용합니다.

### 지속 세션 관리

세션은 자동으로 저장되며, CLI를 종료했다가 다시 시작해도 이전 대화를 이어갈 수 있습니다.

## 슬래시 명령어 전체 목록

### 대화 관리

| 명령어 | 설명 |
|--------|------|
| `/new` 또는 `/reset` | 새 대화 시작 (히스토리 초기화) |
| `/retry` | 마지막 응답 재생성 |
| `/undo` | 마지막 턴 되돌리기 |
| `/compress` | 대화 컨텍스트 압축 (긴 대화 최적화) |

### 모델 & 페르소나

| 명령어 | 설명 |
|--------|------|
| `/model [provider:model]` | 사용 중 모델 변경 |
| `/personality [name]` | 에이전트 페르소나 전환 |

### 사용량 & 분석

| 명령어 | 설명 |
|--------|------|
| `/usage` | 토큰 사용량 확인 |
| `/insights [--days N]` | N일간 사용 분석 리포트 |

### 스킬 시스템

| 명령어 | 설명 |
|--------|------|
| `/skills` | 사용 가능한 스킬 목록 |
| `/<skill-name>` | 특정 스킬 직접 실행 |

### 제어

| 명령어 | 설명 |
|--------|------|
| `/stop` | 현재 작업 중단 (메시징) |
| `Ctrl+C` | 현재 작업 중단 (CLI) |

## 사용 예시

### 기본 대화

```bash
$ hermes
🔮 Hermes Agent v0.8.0

> 오늘 날씨를 알려줘
[에이전트가 웹 검색 도구를 호출하여 날씨 정보를 가져옵니다]

> /model openrouter/anthropic/claude-3.5-sonnet
✓ 모델이 변경되었습니다: openrouter/anthropic/claude-3.5-sonnet

> 이 Python 코드를 리뷰해줘
[코드 분석 및 리뷰 제공]
```

### 모델 선택

```bash
$ hermes model
? LLM 프로바이더를 선택하세요:
  ❯ Nous Portal
    OpenRouter (200+ 모델)
    OpenAI
    z.ai / GLM
    Kimi / Moonshot
    MiniMax
    커스텀 엔드포인트
```

### 도구 관리

```bash
$ hermes tools
? 활성화할 도구셋을 선택하세요:
  ✓ web-search
  ✓ code-execution
  ✓ file-management
  ○ image-generation
  ○ tts
  ✓ mcp-servers
```

## 키보드 단축키

| 단축키 | 동작 |
|--------|------|
| `Ctrl+C` | 현재 응답 인터럽트 |
| `Ctrl+D` | CLI 종료 |
| `↑` / `↓` | 입력 히스토리 탐색 |
| `Tab` | 자동완성 |
| `Enter` | 입력 전송 |

## 고급 CLI 옵션

```bash
# 특정 모델로 시작
hermes --model openrouter/nous/hermes-3-llama-3.1-70b

# 특정 페르소나로 시작
hermes --personality researcher

# 디버그 모드
HERMES_LOG_LEVEL=DEBUG hermes

# 비대화형 모드 (파이프라인용)
echo "이 코드를 분석해줘" | hermes --non-interactive

# 특정 설정 파일 사용
hermes --config /path/to/config.yaml
```

## 세션 관리

Hermes는 모든 대화를 `~/.hermes/state.db` (SQLite)에 저장합니다.

- **자동 저장**: 매 턴마다 자동 저장
- **세션 이어가기**: CLI 재시작 시 마지막 세션 자동 복원
- **세션 목록**: 이전 세션을 탐색하고 선택 가능
- **크로스 플랫폼 동기화**: CLI와 메시징 플랫폼 간 세션 연속성

::: info 컨텍스트 압축
긴 대화에서 컨텍스트 윈도우가 가득 차면 `/compress` 명령어로 이전 대화를 LLM이 요약하여 컨텍스트를 확보할 수 있습니다. 핵심 정보는 유지하면서 토큰을 절약합니다.
:::
