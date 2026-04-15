# MCP 서버 연동

<div class="badge-box">
  <span class="badge-red">Model Context Protocol</span>
  <span class="badge-teal">stdio · SSE</span>
  <span class="badge-gold">Unlimited Extension</span>
</div>

> Model Context Protocol (MCP)은 Anthropic이 주도하는 **AI 에이전트와 외부 시스템 간의 표준 프로토콜**입니다. Hermes Agent는 MCP 클라이언트로 동작하며, MCP 서버가 노출하는 도구를 자신의 도구 카탈로그에 자동 병합합니다.

## MCP가 해결하는 문제

기존 에이전트에서 새 외부 시스템(GitHub, Slack, 데이터베이스 등)을 추가하려면:

1. 해당 시스템 API 클라이언트를 에이전트 코드에 추가
2. 인증 관리 코드 작성
3. 도구 시그니처를 수작업으로 정의
4. 에이전트 재배포

MCP는 이것을 다음으로 바꿉니다:

```yaml
mcp:
  servers:
    - name: github
      command: "npx -y @modelcontextprotocol/server-github"
      env: { GITHUB_TOKEN: ${GITHUB_TOKEN} }
```

**한 블록 추가하면 끝**. 에이전트 코드는 건드리지 않고, 도구 카탈로그가 즉시 확장됩니다.

## 프로토콜 개요

MCP는 JSON-RPC 2.0 기반이며 두 가지 전송 방식을 지원합니다.

| 전송 | 특징 | 사용 사례 |
|-----|------|----------|
| **stdio** | 자식 프로세스 stdin/stdout | 로컬 도구, 샌드박스 실행 (기본) |
| **SSE** | HTTP Server-Sent Events | 원격 서버, 공유 서비스 |

핵심 RPC 메서드:

| 메서드 | 방향 | 용도 |
|--------|------|------|
| `initialize` | Client→Server | 프로토콜 버전, 기능 협상 |
| `tools/list` | Client→Server | 서버가 제공하는 도구 목록 |
| `tools/call` | Client→Server | 도구 호출 |
| `resources/list` | Client→Server | 읽기 가능 리소스 목록 |
| `resources/read` | Client→Server | 리소스 내용 조회 |
| `prompts/list` | Client→Server | 프롬프트 템플릿 목록 |
| `notifications/tools/list_changed` | Server→Client | 도구 목록 변경 알림 |

Hermes는 `tools/*`, `resources/*`, `prompts/*`를 모두 지원합니다.

## 서버 등록

### 기본 형태

```yaml
# ~/.hermes/config.yaml
mcp:
  servers:
    - name: github
      command: "npx -y @modelcontextprotocol/server-github"
      env:
        GITHUB_TOKEN: ${GITHUB_TOKEN}

    - name: postgres
      command: "npx -y @modelcontextprotocol/server-postgres"
      env:
        DATABASE_URL: "postgresql://user:pass@localhost/db"

    - name: filesystem
      command: "npx -y @modelcontextprotocol/server-filesystem"
      args:
        - "/home/user/projects"

    - name: slack
      command: "npx -y @modelcontextprotocol/server-slack"
      env:
        SLACK_TOKEN: ${SLACK_TOKEN}

    - name: gdrive
      command: "npx -y @modelcontextprotocol/server-gdrive"
      env:
        GOOGLE_CREDENTIALS: ${GOOGLE_CREDENTIALS}
```

### SSE (원격)

```yaml
- name: company-grafana
  url: "https://grafana.internal/mcp/sse"
  headers:
    Authorization: "Bearer ${GRAFANA_TOKEN}"
  timeout: 30
```

### 고급 옵션

```yaml
- name: analytics-db
  command: "python /opt/analytics-mcp/server.py"
  env:
    DB_URL: ${DB_URL}
    LOG_LEVEL: INFO
  cwd: /opt/analytics-mcp
  
  # 이 MCP 서버가 활성화될 조건
  scope:
    projects: ["acme-analytics", "acme-reports"]   # 특정 프로젝트에서만
    profiles: ["local", "prod-debug"]              # 특정 프로파일에서만
  
  # 도구 필터링 (서버가 주는 것 중 일부만 노출)
  expose:
    include: ["run_query", "list_tables"]
    exclude: ["drop_table", "truncate"]
  
  # 재시작 정책
  restart:
    on_crash: true
    max_retries: 3
    backoff_ms: 1000
  
  # 로깅
  log:
    level: info
    capture_stderr: true
```

## 서버 생명주기

```
1. Hermes 시작
   └─ config.yaml의 mcp.servers 스캔
      └─ 각 서버마다 MCPClient 인스턴스 생성
   
2. 연결 수립 (lazy: 첫 사용 시 또는 eager: 시작 시)
   └─ stdio: subprocess.Popen
   └─ SSE: httpx.AsyncClient 스트림
   
3. initialize 핸드셰이크
   └─ 프로토콜 버전, 기능 협상
   
4. 도구 목록 가져오기
   └─ tools/list → 도구 카탈로그에 병합
   
5. 대화 중 tool_call 수신
   ├─ 도구 이름이 MCP 서버 소속인지 확인
   ├─ tools/call RPC 전송
   └─ 결과를 일반 도구 결과처럼 LLM에 주입
   
6. list_changed 알림 시
   └─ 카탈로그 재빌드, 시스템 프롬프트 갱신
   
7. Hermes 종료
   └─ 모든 서버에 shutdown 전송, 프로세스 종료
```

## 인기 MCP 서버 카탈로그

공식 및 커뮤니티 MCP 서버 중 검증된 것들:

### 개발

| 서버 | 제공 도구 | 패키지 |
|------|----------|--------|
| **github** | 이슈, PR, 코드 검색, 리뷰 | `@modelcontextprotocol/server-github` |
| **gitlab** | 동일 (GitLab용) | `@modelcontextprotocol/server-gitlab` |
| **filesystem** | 파일 CRUD, 검색 | `@modelcontextprotocol/server-filesystem` |
| **git** | 로컬 git 작업 | `@modelcontextprotocol/server-git` |
| **sentry** | 에러 조회 | `@modelcontextprotocol/server-sentry` |

### 데이터

| 서버 | 제공 도구 | 패키지 |
|------|----------|--------|
| **postgres** | SQL 쿼리, 스키마 | `@modelcontextprotocol/server-postgres` |
| **sqlite** | 로컬 DB 쿼리 | `@modelcontextprotocol/server-sqlite` |
| **bigquery** | GCP BQ | community |
| **snowflake** | Snowflake 웨어하우스 | community |

### 커뮤니케이션

| 서버 | 제공 도구 | 패키지 |
|------|----------|--------|
| **slack** | 메시지, 채널, 검색 | `@modelcontextprotocol/server-slack` |
| **gmail** | 메일 작성·조회 | community |
| **discord** | 채널·DM | community |

### 지식 & 문서

| 서버 | 제공 도구 | 패키지 |
|------|----------|--------|
| **gdrive** | Google Drive 읽기/쓰기 | `@modelcontextprotocol/server-gdrive` |
| **notion** | Notion DB·페이지 | community |
| **confluence** | Confluence 문서 | community |
| **brave-search** | 웹 검색 | `@modelcontextprotocol/server-brave-search` |

### 웹 & 자동화

| 서버 | 제공 도구 | 패키지 |
|------|----------|--------|
| **puppeteer** | 브라우저 자동화 | `@modelcontextprotocol/server-puppeteer` |
| **playwright** | 더 강력한 브라우저 자동화 | community |
| **fetch** | HTTP 요청 | `@modelcontextprotocol/server-fetch` |

## 커스텀 MCP 서버 작성

MCP 서버는 어떤 언어로든 작성 가능합니다. Python 예시:

```python
# my_mcp_server.py
"""
회사 내부 데이터베이스에 접근하는 MCP 서버.
Hermes Agent가 SQL 쿼리를 안전하게 실행할 수 있게 한다.
"""
import asyncio
import os
from mcp.server import Server
from mcp.server.stdio import stdio_server
from mcp.types import Tool, TextContent, Resource
import asyncpg

server = Server("acme-internal-db")
pool: asyncpg.Pool | None = None


@server.list_tools()
async def list_tools() -> list[Tool]:
    return [
        Tool(
            name="run_query",
            description="Execute a read-only SQL query against the acme DB",
            inputSchema={
                "type": "object",
                "properties": {
                    "sql": { "type": "string", "description": "SELECT query" },
                    "limit": { "type": "integer", "default": 100 }
                },
                "required": ["sql"]
            }
        ),
        Tool(
            name="list_tables",
            description="List all tables in the public schema",
            inputSchema={ "type": "object", "properties": {} }
        ),
    ]


@server.call_tool()
async def call_tool(name: str, arguments: dict) -> list[TextContent]:
    global pool
    if pool is None:
        pool = await asyncpg.create_pool(os.environ["DB_URL"])

    if name == "run_query":
        sql = arguments["sql"].strip()
        if not sql.lower().startswith("select"):
            return [TextContent(type="text", text="ERROR: only SELECT allowed")]
        limit = arguments.get("limit", 100)
        async with pool.acquire() as conn:
            rows = await conn.fetch(f"SELECT * FROM ({sql}) AS sub LIMIT {limit}")
            return [TextContent(type="text", text=str([dict(r) for r in rows]))]

    if name == "list_tables":
        async with pool.acquire() as conn:
            rows = await conn.fetch(
                "SELECT table_name FROM information_schema.tables "
                "WHERE table_schema = 'public'"
            )
            return [TextContent(type="text", text=", ".join(r["table_name"] for r in rows))]

    return [TextContent(type="text", text=f"Unknown tool: {name}")]


@server.list_resources()
async def list_resources() -> list[Resource]:
    """스키마 문서 같은 읽기 전용 리소스 노출"""
    return [
        Resource(
            uri="schema://public",
            name="public schema",
            description="Full DDL of the public schema",
            mimeType="text/plain",
        )
    ]


async def main():
    async with stdio_server() as (read_stream, write_stream):
        await server.run(read_stream, write_stream, server.create_initialization_options())


if __name__ == "__main__":
    asyncio.run(main())
```

등록:

```yaml
mcp:
  servers:
    - name: acme-db
      command: "python /opt/acme-db-mcp/my_mcp_server.py"
      env:
        DB_URL: "postgresql://readonly:***@db.internal/acme"
      expose:
        include: ["run_query", "list_tables"]
```

### MCP 서버 설계 원칙

<dl class="kv">
  <dt>최소 권한 원칙</dt><dd>읽기 전용이면 DB 읽기 사용자만 써라. 삭제 권한은 절대 노출하지 말 것</dd>
  <dt>입력 검증</dt><dd>SQL, 쉘, URL 등 위험한 입력은 서버 측에서 검증 — 에이전트를 신뢰하지 마라</dd>
  <dt>결과 크기 제한</dt><dd>결과가 LLM 컨텍스트를 터뜨리지 않도록 서버 측에서 truncate</dd>
  <dt>에러 메시지 정보량</dt><dd>에이전트가 복구할 수 있을 만큼의 힌트, 내부 구현 노출은 금지</dd>
  <dt>로깅</dt><dd>모든 도구 호출을 감사 로그로 남겨라 — 의심스러운 쿼리 감지</dd>
</dl>

## OAuth 2.1 PKCE 인증 (v0.4.0+)

v0.4.0부터 MCP 서버 등록 시 **OAuth 2.1 PKCE 플로우**를 지원합니다. API 키 대신 사용자 계정 단위 인증을 받는 서버(예: GitHub Copilot MCP)에 필수입니다.

```yaml
mcp:
  servers:
    - name: github-copilot
      url: https://api.github.com/copilot/mcp
      auth:
        type: oauth2_pkce
        authorization_endpoint: https://github.com/login/oauth/authorize
        token_endpoint: https://github.com/login/oauth/access_token
        client_id: ${GITHUB_OAUTH_CLIENT_ID}
        scopes: [copilot, read:user]
        redirect_uri: http://localhost:9988/callback
```

인증 흐름:

```bash
hermes mcp auth github-copilot
# → 브라우저 열림 → GitHub 로그인 → 권한 승인
# → 토큰이 ~/.hermes/mcp/tokens/ 에 암호화 저장
# → 갱신은 자동 (refresh_token)
```

```bash
# 등록된 인증 관리
hermes mcp auth list
hermes mcp auth refresh github-copilot
hermes mcp auth revoke github-copilot
```

## OSV 악성코드 스캐닝 (v0.8.0+)

v0.8.0에서 MCP 서버를 등록할 때 **OSV(Open Source Vulnerabilities) 데이터베이스에 대조**하여 알려진 악성 패키지를 차단합니다.

```bash
hermes mcp add @suspicious/mcp-server
# → ⚠ OSV 경고: 이 패키지는 2026-04-02에 악성 패키지로 보고되었습니다
# → CVE-2026-XXXX: supply chain attack
# → 등록이 차단되었습니다. --force로 우회할 수 있지만 권장하지 않습니다.
```

설정:

```yaml
mcp:
  security:
    osv_scan:
      enabled: true              # 기본 true
      block_on_match: true       # true | warn-only
      include_transitive: true   # 전이 의존성까지 스캔
      cache_ttl_hours: 24
```

이것은 v0.5.0의 litellm 공급망 사건에 대한 구조적 대응입니다. 자세한 것은 [보안 체계](/advanced/security#supply-chain)에서.

## 클라이언트 제공 MCP 서버 (v0.7.0+)

IDE 같은 클라이언트가 **자체 MCP 서버 목록을 Hermes에게 전달**할 수 있습니다. 에디터가 파일 시스템·LSP·디버거 정보를 MCP로 노출하여 에이전트가 활용.

```json
// VS Code 확장의 클라이언트 제공 MCP 선언 (ACP 핸드셰이크 시 전송)
{
  "mcp_servers": [
    {
      "name": "vscode-lsp",
      "transport": "stdio",
      "command": "vscode-lsp-mcp-bridge",
      "scope": "session"          // 이 세션에서만
    },
    {
      "name": "vscode-debugger",
      "transport": "stdio",
      "command": "vscode-dap-mcp-bridge",
      "scope": "session"
    }
  ]
}
```

Hermes는 이 정보를 받아 세션 동안 임시 MCP 클라이언트로 연결, 세션 종료 시 정리합니다. 사용자가 config.yaml에 등록하지 않아도 **IDE가 동적으로 도구를 주입**하는 구조입니다.

## Hermes가 MCP 서버 되기 (v0.6.0+)

v0.6.0에서 Hermes 자체가 **MCP 서버가 되어 외부에 대화를 노출**하는 모드가 추가되었습니다 — Streamable HTTP transport 기반.

```bash
hermes mcp-server --port 8787
```

다른 에이전트나 시스템이 Hermes를 MCP 도구로 연결:

```yaml
# 다른 에이전트의 config
mcp:
  servers:
    - name: hermes-agent
      url: http://localhost:8787
      transport: streamable-http
```

이것으로 할 수 있는 것:

- **에이전트 오케스트레이션** — 메인 에이전트가 Hermes를 하위 전문가로 호출
- **LangChain/LlamaIndex 통합** — 기존 파이프라인이 Hermes의 스킬을 MCP 도구처럼 사용
- **서브 오케스트레이션** — 여러 Hermes 인스턴스(프로파일별)를 연결

노출되는 것:

| 엔드포인트 | 설명 |
|-----------|------|
| `tools/list` | Hermes의 내장 도구 + 활성 스킬을 도구로 노출 |
| `tools/call` | 도구 호출 또는 스킬 실행 |
| `resources/list` | 메모리 섹션, 스킬 문서를 리소스로 |
| `prompts/list` | 슬래시 명령을 프롬프트 템플릿으로 |

보안 정책은 Hermes의 기존 승인 시스템이 그대로 적용됩니다.

## 보안 고려사항

::: danger MCP 서버는 도구 공급 사슬입니다
서드파티 MCP 서버를 설치하는 것은 **임의 코드를 호스트에서 실행하는 것**과 같습니다. 다음을 반드시 확인하세요.

- **OSV 스캔을 활성화** (v0.8.0 기본 on)
- **소스 코드 검토** — 특히 프로덕션에서는 직접 빌드 권장
- **npm/pip 패키지 신뢰성** — 공식 조직 계정인지, 최근 업데이트 이력
- **OAuth 2.1 PKCE 선호** — API 키 공유보다 사용자 계정 인증
- **필요 권한 확인** — 서버가 요구하는 토큰·자격증명의 범위
- **네트워크 격리** — 민감 서버는 Docker/Modal 백엔드 안에서 실행
- **감사 로그** — MCP 호출을 앱 로그와 별도로 수집
- **명시적 expose 필터** — 서버가 주는 도구를 모두 노출하지 말고 화이트리스트
:::

### 도구 승인 정책과 MCP

MCP 도구도 일반 도구와 동일하게 승인 정책이 적용됩니다.

```yaml
security:
  tool_policies:
    auto_approve:
      - "github:get_issue"
      - "github:list_pulls"
      - "postgres:run_query"
    manual_approve:
      - "github:create_pull_request"
      - "slack:post_message"
      - "postgres:*"        # 와일드카드
    blocked:
      - "filesystem:delete_*"
```

도구 이름 앞의 prefix(`github:`)가 MCP 서버 이름입니다. 내장 도구와 이름 충돌은 MCP가 우선되지 않고 에러를 발생시키도록 설계되어 있습니다.

## 디버깅

```bash
# MCP 서버 상태
hermes mcp list
hermes mcp status

# 특정 서버 로그
hermes mcp logs github --follow

# 도구 목록 조회
hermes mcp tools github

# 재시작
hermes mcp restart github

# 서버 직접 호출 (RPC)
hermes mcp call github tools/list

# 디버그 모드로 Hermes 실행
HERMES_LOG_LEVEL=DEBUG HERMES_MCP_LOG=debug hermes
```

## 성능 팁

<dl class="kv">
  <dt>Lazy 연결</dt><dd>자주 쓰지 않는 서버는 <code>lazy: true</code>로 설정 — 첫 호출 시에만 스폰</dd>
  <dt>도구 필터링</dt><dd><code>expose.include</code>로 쓸 것만 노출 — 카탈로그 토큰 절약</dd>
  <dt>결과 캐싱</dt><dd>읽기 전용 쿼리는 서버 측에서 캐시</dd>
  <dt>스코프 제한</dt><dd><code>scope.projects</code>로 프로젝트별 활성화 — 불필요한 서버 기동 회피</dd>
</dl>

## 스킬과 MCP의 조합

MCP 서버는 스킬의 `requires` 필드에 선언될 수 있습니다. 이것이 "팀이 공유하는 운영 자동화" 패턴의 핵심입니다.

```yaml
# skills/oncall-triage/SKILL.md frontmatter
requires:
  tools: [web-search, file-write]
  mcp_servers:
    - pagerduty
    - grafana
    - slack
    - github
```

스킬을 실행할 때 Hermes는 필요 MCP 서버가 연결되어 있는지 확인하고, 안 되어 있으면 자동 스폰합니다. 자세한 패턴은 [재사용성 패턴 · 패턴 8](/reusability/patterns#패턴-8-mcp-서버-조합-tool-extension) 참조.

---

::: tip 다음 단계
- 스킬에서 MCP를 활용하는 법 → [재사용성 패턴](/reusability/patterns)
- 내장 도구와의 관계 → [도구 카탈로그](/features/tools)
- 도구 승인 정책 → [보안 체계](/advanced/security)
:::
