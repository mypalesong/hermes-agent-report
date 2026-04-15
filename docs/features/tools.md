# 도구 카탈로그

<div class="badge-box">
  <span class="badge-red">47 Tools · 20 Toolsets</span>
  <span class="badge-teal">MCP Extension</span>
  <span class="badge-gold">Self-Registering</span>
  <span class="badge-green">Python RPC</span>
</div>

> 도구(Tool)는 에이전트가 외부 세계에 작용하는 **원자적 실행 단위**입니다. 스킬이 "무엇을 어떤 순서로"를 다룬다면, 도구는 "각 단계가 실제로 무슨 일을 하는가"를 다룹니다. 공식 아키텍처 문서 기준 **47개 도구가 20개 도구셋에 걸쳐** 등록되어 있습니다.

::: info 공식 전체 목록 미공개
Hermes는 공식적으로 47개 도구의 **완전한 이름 목록**을 문서화하고 있지 않습니다(`/docs/user-guide/tools/`가 404). 이 페이지의 도구 목록은 README·릴리스 노트·공개 스크린샷을 조합해 재구성한 것으로, 일부 도구는 이름이 다르거나 존재를 확인 못한 것이 섞여 있을 수 있습니다. 정확한 목록은 `hermes tools list`로 로컬 확인을 권장합니다.
:::

## 도구의 3가지 출처

Hermes Agent가 쓸 수 있는 도구는 세 곳에서 옵니다.

```
  ┌────────────────────┐  ┌────────────────────┐  ┌────────────────────┐
  │  내장 도구 (47+)    │  │  MCP 서버 도구      │  │  스킬 RPC 도구     │
  │  tools/ 디렉토리    │  │  stdio/SSE 연결     │  │  skills/*/scripts/ │
  │                    │  │                    │  │                    │
  │  web-search        │  │  github            │  │  infer_intent.py   │
  │  file-write        │  │  postgres          │  │  validate.sh       │
  │  code-execution    │  │  slack             │  │  custom_analyzer   │
  │  ...               │  │  ...               │  │  ...               │
  └─────────┬──────────┘  └─────────┬──────────┘  └─────────┬──────────┘
            │                       │                       │
            └───────────────────────┼───────────────────────┘
                                    │
                                    ▼
                        ┌────────────────────┐
                        │  통합 도구 카탈로그  │
                        │  (동적 시스템 프롬프트)│
                        └────────────────────┘
```

세 출처 모두 **같은 인터페이스**(JSON Schema 기반 호출)로 노출되어 에이전트는 출처를 신경 쓰지 않습니다.

## 도구 vs 스킬

자주 묻는 질문이므로 먼저 정리합니다.

| 항목 | 도구 (Tool) | 스킬 (Skill) |
|------|------------|-------------|
| **역할** | 단일 기능 실행 | 도구 조합 워크플로우 |
| **예시** | `web-search` | `literature-survey` (검색→요약→클러스터) |
| **생성 주체** | 시스템/MCP/개발자 | 자동/수동 — 누구든 |
| **시그니처** | JSON Schema | SKILL.md + 매개변수 |
| **진화** | 고정 (버전 업그레이드) | 학습 루프로 개선 |
| **합성** | 다른 도구에서 직접 호출 ✗ | 다른 스킬이 체이닝 ✓ |
| **테스트** | 유닛 테스트 | 통합 테스트 (tests/) |

도구는 **프로그래밍 언어의 함수**, 스킬은 **함수들을 엮은 프로그램**에 가깝습니다.

## 내장 도구 카테고리별 전체 목록

### 웹 & 정보 수집

| 도구 | 설명 | 주요 옵션 |
|------|------|----------|
| `web-search` | 웹 검색 | `provider`(exa/google/brave/firecrawl/duckduckgo), `max_results`, `freshness` |
| `web-browse` | 웹 페이지 읽기 및 렌더링 | `url`, `wait_for`, `selector` |
| `web-extract` | 구조화 추출 (Firecrawl) | `url`, `schema`(JSON Schema) |
| `web-vision` | 페이지 스크린샷 + 비전 분석 | `url`, `prompt` |
| `parallel-web` | 여러 URL 동시 요청 | `urls[]`, `concurrency` |
| `browser-connect` | 실행 중 Chrome에 CDP로 연결 (v0.3+) | `port`, `target` |
| `camofox-browser` | 안티 디텍션 브라우저 (v0.7+) | `profile_dir`, `fingerprint` |

### 코드 & 실행

| 도구 | 설명 | 주요 옵션 |
|------|------|----------|
| `code-execution` | Python/JS 코드 실행 (샌드박스) | `language`, `code`, `timeout` |
| `code-analysis` | AST 기반 정적 분석 | `path`, `rules` |
| `repl` | 대화형 REPL 세션 유지 | `session_id`, `expr` |
| `shell-execute` | 쉘 명령 실행 | `cmd`, `cwd`, `env`, `timeout` |

### 파일 시스템

| 도구 | 설명 | 주요 옵션 |
|------|------|----------|
| `file-read` | 파일 읽기 (바이너리/텍스트) | `path`, `offset`, `limit`, `encoding` |
| `file-write` | 파일 쓰기 (덮어쓰기) | `path`, `content`, `mode` |
| `file-edit` | 부분 수정 (search/replace) | `path`, `old`, `new`, `count` |
| `file-search` | glob + grep | `pattern`, `path`, `type` |
| `directory-tree` | 트리 시각화 | `path`, `depth`, `exclude` |
| `file-diff` | 두 파일/디렉토리 diff | `a`, `b`, `format` |

### 이미지 & 비전

| 도구 | 설명 | 주요 옵션 |
|------|------|----------|
| `image-generation` | AI 이미지 생성 (fal.ai) | `prompt`, `model`, `size` |
| `image-edit` | 이미지 편집 (인페인팅 등) | `image`, `mask`, `prompt` |
| `image-analysis` | 비전 분석 | `image`, `prompt` |
| `image-ocr` | OCR | `image`, `lang` |

### 오디오

| 도구 | 설명 | 주요 옵션 |
|------|------|----------|
| `tts` | 텍스트→음성 | `text`, `voice`, `provider`(edge-tts/elevenlabs) |
| `voice-memo` | 음성→텍스트 (faster-whisper) | `audio`, `lang` |
| `audio-processing` | 자르기·포맷 변환 | `input`, `ops[]` |

### 시스템 & 인프라

| 도구 | 설명 | 주요 옵션 |
|------|------|----------|
| `docker-manage` | 컨테이너 CRUD | `action`, `image`, `name` |
| `ssh-execute` | 원격 명령 | `host`, `cmd` |
| `process-manage` | 프로세스 조회·종료 | `pid` or `name` |
| `systemd-control` | 서비스 제어 (Linux) | `unit`, `action` |

### 통신

| 도구 | 설명 | 주요 옵션 |
|------|------|----------|
| `message-send` | 메시징 플랫폼 전송 | `platform`, `channel`, `text` |
| `email-send` | IMAP/SMTP 이메일 | `to`, `subject`, `body`, `attachments` |
| `notification` | 데스크탑/모바일 알림 | `title`, `body`, `urgency` |

### 데이터 처리

| 도구 | 설명 | 주요 옵션 |
|------|------|----------|
| `json-process` | JSONPath/jq 쿼리 | `data`, `query` |
| `csv-process` | CSV read/filter/agg | `path`, `ops[]` |
| `pdf-extract` | 텍스트·표 추출 | `path`, `pages` |
| `markdown-render` | MD → HTML/PDF | `content`, `format` |

### 버전 관리

| 도구 | 설명 | 주요 옵션 |
|------|------|----------|
| `git-status` | 워킹 트리 상태 | `path` |
| `git-diff` | diff (staged/unstaged/ref) | `ref`, `staged` |
| `git-log` | 커밋 로그 | `path`, `limit`, `format` |
| `git-blame` | blame | `file`, `line` |

### 메타 도구

| 도구 | 설명 | 주요 옵션 |
|------|------|----------|
| `spawn-subagent` | 서브에이전트 생성 | `task`, `timeout`, `toolset` |
| `memory-write` | 메모리 즉시 기록 | `section`, `content` |
| `memory-search` | 메모리 전문 검색 | `query`, `scope` |
| `approval-request` | 사용자 승인 요청 | `action`, `reason` |

## 도구 호출 인터페이스

모든 도구는 OpenAI function-calling 규약을 따릅니다.

```json
{
  "name": "file-edit",
  "description": "Replace a text segment in a file. Old string must be unique.",
  "parameters": {
    "type": "object",
    "properties": {
      "path":    { "type": "string", "description": "Absolute file path" },
      "old":     { "type": "string", "description": "Exact text to replace" },
      "new":     { "type": "string", "description": "Replacement text" },
      "count":   { "type": "integer", "default": 1, "minimum": 1 }
    },
    "required": ["path", "old", "new"]
  },
  "annotations": {
    "permission": "manual_approve",
    "side_effects": ["local_write"],
    "reversible": true
  }
}
```

`annotations`는 Hermes 확장 필드로 **안전 정책**에 쓰입니다:

- `permission` — `auto` / `manual_approve` / `blocked`
- `side_effects` — `network`, `local_write`, `remote_write`, `credentials`, `process_spawn`
- `reversible` — true면 실패 시 롤백 가능

## 도구셋 (Toolsets)

도구를 **용도별로 그룹화**한 것이 도구셋입니다. 활성 도구셋이 시스템 프롬프트에 주입되는 카탈로그를 결정합니다.

### 내장 도구셋

```yaml
# 기본: 일반 CLI
toolset: default
includes:
  - web-search
  - file-read, file-write, file-edit
  - code-execution
  - shell-execute
  - git-*
  - memory-*

# ACP 모드: IDE용 경량
toolset: hermes-acp
includes:
  - file-*
  - code-execution, code-analysis
  - git-*
  - web-search
excludes:
  - tts, image-generation
  - message-send, email-send
  - docker-manage

# 헤드리스: 크론·CI
toolset: headless
includes:
  - file-read
  - shell-execute
  - git-*
excludes:
  - approval-request        # 무인 실행
```

### 커스텀 도구셋

```yaml
# ~/.hermes/config.yaml
toolsets:
  my-devops:
    extends: default
    includes:
      - docker-manage
      - ssh-execute
      - systemd-control
    excludes:
      - image-generation
      - tts
  
  research:
    extends: default
    includes:
      - web-extract
      - parallel-web
      - pdf-extract
    overrides:
      web-search:
        provider: exa
        max_results: 20
```

CLI에서 활성화:

```bash
hermes --toolset my-devops
# 또는
export HERMES_TOOLSET=research
```

## 도구별 고급 설정

도구는 **글로벌 옵션**과 **호출 시 옵션**으로 이중 설정됩니다.

```yaml
# ~/.hermes/config.yaml — 글로벌 기본값
tools:
  web-search:
    provider: exa
    max_results: 10
    freshness: month
    safesearch: true

  image-generation:
    provider: fal
    default_model: flux-schnell
    default_size: "1024x1024"
    cache: true              # 동일 프롬프트 캐시

  tts:
    provider: edge-tts
    voice: ko-KR-SunHiNeural
    rate: "+0%"
    pitch: "+0Hz"

  code-execution:
    language: python
    timeout: 30
    max_output_bytes: 10000
    allow_network: false     # 기본적으로 네트워크 차단
    packages: [numpy, pandas, requests]  # 사전 설치
  
  shell-execute:
    shell: /bin/zsh
    timeout: 60
    inherit_env: true
    deny_patterns:
      - "rm -rf /"
      - "chmod 777 /"
      - "curl * | bash"
```

호출 시 오버라이드:

```
에이전트가 다음과 같이 호출:
  web-search(query="rust async runtime", provider="brave", max_results=20)
→ 이 호출만 Brave 사용, 나머지는 기본 Exa 유지
```

## Python 스크립트 RPC 도구

스킬 디렉토리의 `scripts/*.py`는 자동으로 **도구 처럼** 노출됩니다.

```python
# ~/.hermes/skills/log-analysis/scripts/analyze.py
"""
Analyze server log patterns.

Args (JSON via stdin):
  path (str): log file path
  pattern (str): regex
  since (str, optional): ISO timestamp

Returns (JSON via stdout):
  total (int): lines scanned
  matches (int): matching lines
  samples (list): up to 10 matching lines
"""
import json, re, sys
from datetime import datetime

def main():
    args = json.loads(sys.stdin.read())
    path, pat = args["path"], args["pattern"]
    since = args.get("since")
    since_dt = datetime.fromisoformat(since) if since else None

    total = matches = 0
    samples = []
    with open(path) as f:
        for line in f:
            total += 1
            if since_dt and _line_time(line) < since_dt:
                continue
            if re.search(pat, line):
                matches += 1
                if len(samples) < 10:
                    samples.append(line.strip())

    print(json.dumps({"total": total, "matches": matches, "samples": samples}))

if __name__ == "__main__":
    main()
```

스킬 frontmatter에 도구 시그니처를 선언:

```yaml
# SKILL.md frontmatter 일부
scripts:
  - name: analyze-logs
    path: scripts/analyze.py
    description: Scan log file for regex pattern within optional time window
    parameters:
      - { name: path, type: path, required: true }
      - { name: pattern, type: string, required: true }
      - { name: since, type: string, required: false, format: iso8601 }
```

에이전트가 자연어로 호출하면 Hermes가 JSON stdin으로 번역합니다.

## `@` 컨텍스트 레퍼런스 (v0.4.0+)

v0.4.0에서 대화 중 **파일·URL·심볼·glob**을 `@` 구문으로 첨부할 수 있게 되었습니다. 탭 자동완성 지원.

```
> "@src/auth/login.ts 의 OAuth 플로우를 @https://oauth.net/2/ 스펙과 비교해줘"

> "@src/**/*.test.ts 전체에서 외부 API mock이 없는 테스트를 찾아줘"

> "@symbol:AuthProvider 가 어디서 쓰이는지 추적"
```

### 지원 레퍼런스 종류

| 형식 | 예시 | 동작 |
|------|------|------|
| `@file` | `@src/x.ts`, `@./README.md` | 파일 내용을 컨텍스트에 첨부 |
| `@url` | `@https://example.com/doc` | URL을 web-browse로 가져와 첨부 |
| `@glob` | `@src/**/*.tsx` | glob 매칭 파일 리스트 |
| `@symbol` | `@symbol:AuthProvider` | LSP로 심볼 위치·정의 조회 |
| `@diff` | `@diff:HEAD~1` | git diff 첨부 |
| `@issue` | `@issue:123` | GitHub 이슈 첨부 |

자동완성이 있으므로 `@src/au` + Tab → `@src/auth/` 로 빠르게 끼워 넣습니다.

## 동시 도구 실행 (v0.3.0+)

v0.3.0에서 **독립 도구 호출을 병렬로 실행**하는 인프라가 추가되었습니다. Tool Orchestrator가 `side_effects` 태깅을 읽어 서로 독립적인 호출만 `ThreadPoolExecutor`로 병렬화합니다.

```
사용자: "이 5개 파일을 읽고 요약해줘"

에이전트 계획:
  [group 1 · 병렬]
    file-read(a.ts), file-read(b.ts), file-read(c.ts),
    file-read(d.ts), file-read(e.ts)
  → 5개가 동시에 실행, 총 소요 ≈ max(각 개별 시간)

  [group 2 · 순차]
    summarize(all)
```

같은 파일에 쓰는 호출이나 상호 의존성이 있는 호출은 자동으로 순차 실행. 설정:

```yaml
tools:
  concurrency:
    enabled: true                # 기본 true
    max_workers: 8
    group_timeout_seconds: 120
```

## 음성 모드 (v0.3.0+)

v0.3.0에서 **push-to-talk 음성 입력**이 추가되었습니다. 로컬 Whisper로 전사하여 프라이버시를 보존.

```yaml
tools:
  voice:
    enabled: true
    stt_engine: faster-whisper
    model: small
    language: ko
    device: cpu
  voice_cli:
    push_to_talk_key: "ctrl+space"
```

CLI에서 `Ctrl+Space`를 누른 채 말하면 전사 후 바로 에이전트에 전송됩니다.

## MCP 서버 도구

Model Context Protocol 서버를 추가하면 그 서버가 제공하는 모든 도구가 즉시 카탈로그에 병합됩니다.

```yaml
# ~/.hermes/config.yaml
mcp:
  servers:
    - name: github
      command: "npx -y @modelcontextprotocol/server-github"
      env: { GITHUB_TOKEN: ${GITHUB_TOKEN} }
    
    - name: postgres
      command: "npx -y @modelcontextprotocol/server-postgres"
      env: { DATABASE_URL: ${DATABASE_URL} }
      scope: "acme-*"         # 특정 프로젝트에서만 활성

    - name: grafana
      url: "https://grafana.internal/mcp/sse"
      headers: { Authorization: "Bearer ${GRAFANA_TOKEN}" }
```

자세한 내용은 [MCP 서버 연동](/advanced/mcp) 참조.

## 도구 호출 흐름 (내부 동작)

```
1. LLM이 응답 중 tool_call 생성
       │
       ▼
2. Tool Orchestrator가 수신
   ├─ 도구 이름 해석 (built-in / MCP / RPC)
   ├─ 매개변수 검증 (JSON Schema)
   └─ annotations 확인 (권한)
       │
       ▼
3. 권한 게이트
   ├─ auto → 바로 실행
   ├─ manual_approve → 사용자에게 승인 요청
   └─ blocked → 에러 리턴
       │
       ▼
4. Execution Backend에 위임
   (local / docker / ssh / modal ...)
       │
       ▼
5. 결과 수집
   ├─ stdout / stderr / exit code
   ├─ 파일 diff (쓰기 도구)
   └─ duration, resource usage
       │
       ▼
6. 결과를 LLM 컨텍스트에 tool_result로 주입
       │
       ▼
7. LLM이 다음 턴 생성 (도구 호출 종료까지 반복)
```

각 단계는 **트레이스**로 기록되어 `/trace`로 확인 가능합니다.

## 도구 안전 정책

```yaml
# ~/.hermes/config.yaml
security:
  approval_required: true
  
  tool_policies:
    auto_approve:
      - web-search
      - file-read
      - code-analysis
      - git-status, git-diff, git-log
    
    manual_approve:
      - file-write, file-edit
      - shell-execute
      - docker-manage
      - ssh-execute
      - email-send
      - message-send
    
    blocked:
      - some-dangerous-experimental-tool
    
    confirm_once:           # 세션당 한 번만 묻기
      - git-commit
    
    # 매개변수별 정책
    parameterized:
      shell-execute:
        allow:
          - "pnpm test:*"
          - "pnpm typecheck"
          - "git diff*"
        deny:
          - "rm -rf*"
          - "*curl*|*sh*"
```

## 도구 디버깅

```bash
# 카탈로그 확인
hermes tools list
hermes tools list --toolset my-devops

# 특정 도구 상세
hermes tools info file-edit

# 도구 직접 호출 (디버깅용)
hermes tools call web-search --args '{"query":"rust async","max_results":5}'

# 도구 호출 트레이스 (최근 세션)
hermes trace --tool file-edit

# 실시간 디버그 로그
HERMES_LOG_LEVEL=DEBUG hermes
```

## 새 도구 기여하기

내장 도구에 추가하고 싶다면 `tools/` 디렉토리에 모듈을 만들고 등록합니다.

```python
# tools/my_tool.py
from hermes.tools import tool, ToolResult

@tool(
    name="my-cool-tool",
    description="Does a cool thing with a string",
    permission="auto",
    side_effects=[],
    reversible=True,
)
async def my_cool_tool(text: str, upper: bool = False) -> ToolResult:
    """
    Args:
      text: input string
      upper: whether to uppercase
    """
    result = text.upper() if upper else text[::-1]
    return ToolResult(ok=True, data={"result": result})
```

`@tool` 데코레이터가 JSON Schema 생성, 등록, 권한 주석까지 처리합니다. 자세한 내용은 기여 가이드 참조.

---

::: tip 연결 문서
- 외부 시스템 접근이 필요하다면 → [MCP 서버 연동](/advanced/mcp)
- 도구를 스킬에 어떻게 엮는가 → [스킬 저작 가이드](/reusability/skill-authoring)
- 도구 승인 정책 → [보안 체계](/advanced/security)
- 실행 격리 → [실행 환경](/advanced/execution-backends)
:::
