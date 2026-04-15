# 슬래시 명령어 & 컨텍스트

<div class="badge-box">
  <span class="badge-red">Slash Commands</span>
  <span class="badge-teal">Context Files</span>
  <span class="badge-gold">Quick Wins</span>
</div>

> 슬래시 명령어는 **스킬보다 가볍고 프롬프트보다 재사용 가능한** 중간 단계입니다. `~/.hermes/commands/`에 Markdown 파일 하나만 두면 즉시 슬래시 명령으로 노출됩니다.

## 언제 슬래시 명령을 만들까

<div class="two-col">
  <div class="col-card">
    <h4>슬래시 명령 적합</h4>
    <ul>
      <li>복잡한 지시를 반복 입력</li>
      <li>결과가 비결정적이어도 괜찮음</li>
      <li>도구 호출 계획이 매번 다름</li>
      <li>개인용·임시 자동화</li>
      <li>아직 스킬화하기엔 이름조차 애매한 작업</li>
    </ul>
  </div>
  <div class="col-card">
    <h4>스킬로 승격할 신호</h4>
    <ul>
      <li>5번 이상 사용, 패턴 고정</li>
      <li>매개변수가 3개 이상</li>
      <li>출력 형식을 프로그램이 파싱해야 함</li>
      <li>다른 스킬이 체이닝해서 쓰려 함</li>
      <li>테스트 가능한 성공/실패 기준</li>
    </ul>
  </div>
</div>

## 파일 위치와 우선순위

슬래시 명령은 세 곳에서 로드되며, 충돌 시 프로젝트가 우선입니다.

```
1. <proj>/.hermes/commands/     ← 프로젝트 전용 (팀 공유)
2. ~/.hermes/commands/          ← 개인용 (모든 프로젝트)
3. hermes-agent/commands/       ← 내장 기본값
```

파일명이 명령 이름이 됩니다. `review.md` → `/review`.

## 최소 예시

```markdown
<!-- ~/.hermes/commands/review.md -->
---
description: 현재 staged diff를 프로젝트 규약 기준으로 리뷰
---

`git diff --staged`의 변경을 리뷰하라.

체크리스트:
1. 테스트 유무 & 엣지 케이스 커버리지
2. AGENTS.md의 '자주 틀리는 것' 대조
3. N+1, O(n²), 불필요한 await
4. env 직접 접근, 사용자 입력 신뢰
5. 네이밍 명확성

각 항목에 ✅/⚠️/❌와 file:line. 마지막에 우선순위 3가지.
```

사용:

```bash
> /review
```

## frontmatter 옵션

모든 필드는 선택사항입니다.

```yaml
---
description: "한 줄 설명 — /commands 목록에 표시"
aliases: [rv, check]             # /rv, /check로도 호출 가능
category: "development"          # 그룹화용
parameters:                      # 인자 파싱
  - name: scope
    type: string
    default: "staged"
    values: [staged, last-commit, branch]
tools:                           # 이 명령에만 적용할 도구 제한
  enabled: [file-read, shell-execute]
  disabled: [file-write]
security:
  approval: auto                 # auto | required
model: "openrouter/anthropic/claude-3.5-sonnet"   # 특정 모델 강제
---
```

## 매개변수 전달

인자를 받아 본문에서 치환합니다.

```markdown
<!-- ~/.hermes/commands/summarize.md -->
---
description: 지정 파일의 주요 함수를 한 문단으로 요약
parameters:
  - name: file
    type: path
    required: true
  - name: depth
    type: enum
    values: [brief, detailed]
    default: brief
---

`{{file}}`을 읽고 {{depth}} 수준으로 요약하라.

- **brief**: 3–4문장, 파일의 목적과 공개 API만
- **detailed**: 파일당 문단 + 각 public 함수 한 줄 설명

코드 예시는 포함하지 말고, 의존성 관계가 있으면 맨 끝에 언급.
```

사용:

```bash
> /summarize file=src/auth/login.ts depth=detailed
```

## 내장 슬래시 명령 레퍼런스

Hermes 기본 제공:

### 대화 관리

| 명령 | 설명 |
|------|------|
| `/new` | 새 세션 (히스토리 초기화) |
| `/reset` | 현재 세션 초기화 + 메모리 유지 |
| `/retry` | 마지막 응답 재생성 |
| `/undo` | 마지막 턴 되돌리기 |
| `/compress` | 컨텍스트 압축 |
| `/history [n]` | 최근 n턴 요약 |

### 모델 & 설정

| 명령 | 설명 |
|------|------|
| `/model [name]` | 모델 전환 |
| `/personality [name]` | 페르소나 전환 |
| `/profile [name]` | 프로파일(환경) 전환 |
| `/temperature [0-1]` | 샘플링 온도 조정 |

### 스킬 & 도구

| 명령 | 설명 |
|------|------|
| `/skills` | 활성 스킬 목록 |
| `/skills search <q>` | 검색 |
| `/tools` | 활성 도구 목록 |
| `/tools toggle <name>` | 활성/비활성 |
| `/mcp` | 연결된 MCP 서버 상태 |

### 메모리 & 컨텍스트

| 명령 | 설명 |
|------|------|
| `/memory` | 현재 메모리 스냅샷 |
| `/memory save "note"` | 노트 즉시 기록 |
| `/memory search <q>` | 과거 대화 전문 검색 |
| `/context` | 현재 주입된 프롬프트 레이어 표시 |

### 분석

| 명령 | 설명 |
|------|------|
| `/usage` | 토큰/비용/캐시 적중률 |
| `/insights --days 7` | 7일 사용 리포트 |
| `/trace` | 마지막 턴의 도구 호출 트레이스 |

### 제어

| 명령 | 설명 |
|------|------|
| `/stop` | 현재 작업 중단 |
| `/approve` | 대기 중인 승인 일괄 처리 |
| `/quit`, `Ctrl+D` | CLI 종료 |

## 컨텍스트 파일 전체 레퍼런스

프롬프트 레이어를 구성하는 파일들. [프롬프트 관리](/reusability/prompts)와 함께 읽으세요.

### 글로벌 (모든 프로젝트)

| 파일 | 역할 |
|------|------|
| `~/.hermes/SOUL.md` | 에이전트 페르소나 |
| `~/.hermes/USER.md` | 사용자 프로필 |
| `~/.hermes/MEMORY.md` | 에이전트 큐레이션 메모 |
| `~/.hermes/config.yaml` | 글로벌 설정 |
| `~/.hermes/.env` | API 키 |
| `~/.hermes/commands/` | 개인 슬래시 명령 |
| `~/.hermes/skills/` | 개인 스킬 |

### 프로젝트 전용

| 파일 | 역할 |
|------|------|
| `<proj>/.hermes/AGENTS.md` | 레포 컨벤션 & 가이드 |
| `<proj>/.hermes/context.yaml` | 프로젝트 설정 오버라이드 |
| `<proj>/.hermes/prompts/` | 재사용 프롬프트 조각 |
| `<proj>/.hermes/commands/` | 팀 공유 슬래시 명령 |
| `<proj>/.hermes/skills/` | 팀 공유 스킬 |
| `<proj>/.hermes/profiles/*.yaml` | 환경별 프로파일 |

### 로드 순서

```
1. 시스템 내장 베이스
2. ~/.hermes/SOUL.md
3. ~/.hermes/USER.md
4. ~/.hermes/config.yaml
5. <proj>/.hermes/context.yaml        ← 프로젝트 오버라이드
6. <proj>/.hermes/AGENTS.md
7. <proj>/.hermes/prompts/ (AGENTS.md에서 include된 것)
8. 활성 스킬 카탈로그 인덱스
9. 선택된 스킬의 SKILL.md
10. 도구 카탈로그
11. 메모리 스냅샷 (MEMORY.md 요약)
12. 현재 대화 히스토리
```

`/context` 명령으로 현재 로드된 레이어를 실시간 확인할 수 있습니다.

## include 문법

슬래시 명령 본문과 프롬프트 조각은 동일한 include 문법을 공유합니다.

```markdown
## 프롬프트 조각 재사용
{{> prompts/review_checklist.md }}

## 상대 경로
{{> ./common/tone.md }}

## 변수 치환
`{{file}}`을 분석하라. 결과는 {{output_path | default:"./out.md"}}에 저장.

## 조건부 (간단 표현만)
{{#if depth == "detailed"}}
자세한 분석 모드. 의존성 그래프까지 포함.
{{/if}}
```

::: info 튜링 완전성 경고
의도적으로 **조건부·include만** 지원합니다. 반복·함수 호출은 지원하지 않습니다 — 그 지점이 오면 **스킬로 승격**할 신호입니다. 프롬프트 템플릿을 프로그래밍하려 하지 마세요.
:::

## 팀 공유 전략

### 패턴 1 · 레포 커밋

가장 단순하고 가장 효과적입니다.

```bash
cd my-project
mkdir -p .hermes/commands
cat > .hermes/commands/review.md <<'EOF'
---
description: 이 레포의 리뷰 체크리스트로 staged diff 검토
---
...
EOF

git add .hermes/
git commit -m "chore: add team slash commands"
git push
```

팀원이 `git pull` 하면 끝. 별도 설치 불필요.

### 패턴 2 · 공유 명령 레포

여러 프로젝트가 공유할 명령은 별도 레포로.

```bash
git clone https://github.com/yourteam/hermes-commands ~/.hermes/commands/team
```

`~/.hermes/config.yaml`:

```yaml
commands:
  paths:
    - ~/.hermes/commands
    - ~/.hermes/commands/team      # 추가 경로
```

### 패턴 3 · 심볼릭 링크

개인 dotfiles 레포를 쓴다면:

```bash
ln -s ~/dotfiles/hermes/commands ~/.hermes/commands
```

## 디버깅

```bash
# 모든 로드된 명령
hermes commands list

# 특정 명령 내용 확인 (치환 전)
hermes commands show review

# 치환 후 최종 프롬프트 미리보기
hermes commands dry-run review --params file=src/x.ts

# 로드 경로 확인
hermes commands paths
```

## 안티패턴

::: warning 하지 말 것
- **시크릿을 본문에 하드코딩** — `{{env.XXX}}` 문법으로 런타임 주입
- **길이 2000토큰 이상의 본문** — 스킬로 쪼개야 할 신호
- **도구 호출 순서를 세밀히 지시** — 에이전트가 상황에 맞게 조정하지 못하게 됨. 원칙만 쓰고 나머지는 맡기세요
- **여러 관심사를 한 명령에** — `/review-and-fix-and-commit` 같은 것. 분리 후 체이닝
- **팀 공유 명령에 개인 취향** — SOUL.md/USER.md로 분리
:::

---

::: tip 다음 단계
- 프롬프트 레이어링 전체 그림 → [프롬프트 관리](/reusability/prompts)
- 슬래시 명령을 스킬로 승격하는 법 → [스킬 저작 가이드](/reusability/skill-authoring)
- 합성·조합 패턴 → [재사용성 패턴](/reusability/patterns)
:::
