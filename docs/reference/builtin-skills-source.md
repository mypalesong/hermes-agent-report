# 내장 스킬 원본 (EN + KO)

<div class="badge-box">
  <span class="badge-red">Verbatim</span>
  <span class="badge-teal">EN · KO</span>
  <span class="badge-gold">Official Source</span>
</div>

> [NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent) 레포의 실제 **SKILL.md 원문**을 영문 그대로 수록하고, **한글 번역**을 같이 싣습니다. 번역은 원문의 의미·구조·코드 블록을 보존하며, 기술 용어는 원어를 병기합니다.
>
> 수록 대상:
> - **arxiv** — Research 카테고리, arXiv/Semantic Scholar API 사용
> - **github-pr-workflow** — GitHub 카테고리, PR 전체 라이프사이클
> - **test-driven-development** — Software Development, TDD Red-Green-Refactor
> - **systematic-debugging** — Software Development, 4-Phase 디버깅
>
> (참고: `plan` 스킬의 verbatim은 [스킬 시스템 · 공식 문서 기반 실증 자료](/features/skills#official-docs)에 이미 수록)

---

## 1. `arxiv` — 학술 논문 검색·회수

출처: [skills/research/arxiv/SKILL.md](https://github.com/NousResearch/hermes-agent/blob/main/skills/research/arxiv/SKILL.md)

### 원문 (EN)

````markdown
---
name: arxiv
description: Search and retrieve academic papers from arXiv using their free REST API. No API key needed. Search by keyword, author, category, or ID. Combine with web_extract or the ocr-and-documents skill to read full paper content.
version: 1.0.0
author: Hermes Agent
license: MIT
metadata:
  hermes:
    tags: [Research, Arxiv, Papers, Academic, Science, API]
    related_skills: [ocr-and-documents]
---

# arXiv Research

Search and retrieve academic papers from arXiv via their free REST API. No API key, no dependencies — just curl.

## Quick Reference

| Action | Command |
|--------|---------|
| Search papers | `curl "https://export.arxiv.org/api/query?search_query=all:QUERY&max_results=5"` |
| Get specific paper | `curl "https://export.arxiv.org/api/query?id_list=2402.03300"` |
| Read abstract (web) | `web_extract(urls=["https://arxiv.org/abs/2402.03300"])` |
| Read full paper (PDF) | `web_extract(urls=["https://arxiv.org/pdf/2402.03300"])` |

## Search Query Syntax

| Prefix | Searches | Example |
|--------|----------|---------|
| `all:` | All fields | `all:transformer+attention` |
| `ti:`  | Title     | `ti:large+language+models` |
| `au:`  | Author    | `au:vaswani` |
| `abs:` | Abstract  | `abs:reinforcement+learning` |
| `cat:` | Category  | `cat:cs.AI` |
| `co:`  | Comment   | `co:accepted+NeurIPS` |

### Boolean operators
```
search_query=all:transformer+attention          # AND (default)
search_query=all:GPT+OR+all:BERT                # OR
search_query=all:language+model+ANDNOT+all:vision  # AND NOT
search_query=ti:"chain+of+thought"              # exact phrase
```

## Sort and Pagination

| Parameter | Options |
|-----------|---------|
| `sortBy` | `relevance`, `lastUpdatedDate`, `submittedDate` |
| `sortOrder` | `ascending`, `descending` |
| `start` | Result offset (0-based) |
| `max_results` | Default 10, max 30000 |

## Semantic Scholar (Citations, Related Papers, Author Profiles)

arXiv doesn't provide citation data or recommendations. Use the **Semantic Scholar API** for that — free, no key needed for basic use (1 req/sec), returns JSON.

Examples:
- Paper details + citations: `GET /graph/v1/paper/arXiv:{id}?fields=title,citationCount,...`
- Citations OF a paper: `GET /graph/v1/paper/arXiv:{id}/citations?fields=...&limit=10`
- References FROM a paper: `GET /graph/v1/paper/arXiv:{id}/references?...`
- Recommendations: `POST /recommendations/v1/papers/` with positive/negative paper IDs

## Rate Limits

| API | Rate | Auth |
|-----|------|------|
| arXiv | ~1 req / 3s | None |
| Semantic Scholar | 1 req / s | None (100/s with key) |

## Notes

- arXiv returns Atom XML — use helper script or parsing snippet.
- IDs: old (`hep-th/0601001`) vs new (`2402.03300`).
- `arxiv.org/abs/{id}` → latest, `arxiv.org/abs/{id}v1` → immutable version.
- Preserve the version suffix you actually read to prevent citation drift.
- Withdrawn papers: check `<summary>` for "withdrawn" / "retracted".
````

### 한글 번역

````markdown
---
name: arxiv
description: arXiv의 무료 REST API로 학술 논문을 검색·회수한다. API 키 불필요. 키워드·저자·카테고리·ID로 검색 가능. 전체 본문이 필요하면 web_extract 또는 ocr-and-documents 스킬과 조합한다.
version: 1.0.0
author: Hermes Agent
license: MIT
metadata:
  hermes:
    tags: [Research, Arxiv, Papers, Academic, Science, API]
    related_skills: [ocr-and-documents]
---

# arXiv 논문 조사

arXiv의 무료 REST API로 학술 논문을 검색·회수한다. API 키도, 별도 의존성도 필요 없다 — `curl`만 있으면 된다.

## 빠른 참조

| 동작 | 명령 |
|------|------|
| 논문 검색 | `curl "https://export.arxiv.org/api/query?search_query=all:QUERY&max_results=5"` |
| 특정 논문 조회 | `curl "https://export.arxiv.org/api/query?id_list=2402.03300"` |
| 초록 읽기 (웹) | `web_extract(urls=["https://arxiv.org/abs/2402.03300"])` |
| 전체 논문 읽기 (PDF) | `web_extract(urls=["https://arxiv.org/pdf/2402.03300"])` |

## 검색 쿼리 문법

| 접두어 | 검색 대상 | 예시 |
|--------|----------|------|
| `all:` | 모든 필드 | `all:transformer+attention` |
| `ti:`  | 제목 | `ti:large+language+models` |
| `au:`  | 저자 | `au:vaswani` |
| `abs:` | 초록 | `abs:reinforcement+learning` |
| `cat:` | 카테고리 | `cat:cs.AI` |
| `co:`  | 코멘트 | `co:accepted+NeurIPS` |

### 불리언 연산자
```
search_query=all:transformer+attention             # AND (기본)
search_query=all:GPT+OR+all:BERT                   # OR
search_query=all:language+model+ANDNOT+all:vision  # AND NOT
search_query=ti:"chain+of+thought"                 # 정확한 구절
```

## 정렬 & 페이지네이션

| 파라미터 | 옵션 |
|---------|------|
| `sortBy` | `relevance`, `lastUpdatedDate`, `submittedDate` |
| `sortOrder` | `ascending`, `descending` |
| `start` | 결과 오프셋 (0부터) |
| `max_results` | 기본 10, 최대 30,000 |

## Semantic Scholar (인용·연관 논문·저자 프로필)

arXiv는 인용 데이터·추천을 제공하지 않는다. 이 용도는 **Semantic Scholar API**를 쓰면 된다 — 무료, 기본 사용에 키 불필요(초당 1회), JSON 반환.

예시:
- 논문 상세 + 인용 수: `GET /graph/v1/paper/arXiv:{id}?fields=title,citationCount,...`
- **해당 논문을 인용한** 논문 목록: `GET /graph/v1/paper/arXiv:{id}/citations?...&limit=10`
- **해당 논문이 인용한** 논문 목록: `GET /graph/v1/paper/arXiv:{id}/references?...`
- 추천: `POST /recommendations/v1/papers/` (긍정/부정 논문 ID)

## 호출 제한

| API | 빈도 | 인증 |
|-----|------|------|
| arXiv | 약 3초에 1회 | 불필요 |
| Semantic Scholar | 초당 1회 | 불필요 (키 있으면 초당 100회) |

## 메모

- arXiv는 **Atom XML**을 반환한다 — 헬퍼 스크립트나 파싱 스니펫을 사용하라.
- ID: 구 형식(`hep-th/0601001`) 대 신 형식(`2402.03300`).
- `arxiv.org/abs/{id}`는 **최신판**, `arxiv.org/abs/{id}v1`은 **고정판**.
- 인용문 드리프트(시간이 지나 내용이 바뀌는 문제)를 막으려면 **실제로 읽은 버전 접미어**를 보존하라.
- 철회된 논문: `<summary>`에 "withdrawn" / "retracted" 표기를 확인하라.
````

::: info 한글판 사용 주의
위 한글판은 **번역본**이다. Hermes 에이전트는 현재 SKILL.md의 `name`·`description`을 Level 0 카탈로그에 넣고 라우팅에 사용한다. 한글 `description`으로 바꾸면 한국어 자연어 프롬프트에 대한 매칭 정확도가 올라가는 반면, 영문 프롬프트 매칭은 내려갈 수 있다. 팀 언어에 맞춰 선택하라.
:::

---

## 2. `github-pr-workflow` — PR 라이프사이클 전체

출처: [skills/github/github-pr-workflow/SKILL.md](https://github.com/NousResearch/hermes-agent/blob/main/skills/github/github-pr-workflow/SKILL.md)

### 원문 (EN)

````markdown
---
name: github-pr-workflow
description: Full pull request lifecycle — create branches, commit changes, open PRs, monitor CI status, auto-fix failures, and merge. Works with gh CLI or falls back to git + GitHub REST API via curl.
version: 1.1.0
author: Hermes Agent
license: MIT
metadata:
  hermes:
    tags: [GitHub, Pull-Requests, CI/CD, Git, Automation, Merge]
    related_skills: [github-auth, github-code-review]
---

# GitHub Pull Request Workflow

Complete guide for managing the PR lifecycle. Each section shows the `gh` way first, then the `git` + `curl` fallback for machines without `gh`.

## Prerequisites
- Authenticated with GitHub (see `github-auth` skill)
- Inside a git repository with a GitHub remote

### Quick Auth Detection
```bash
if command -v gh &>/dev/null && gh auth status &>/dev/null; then
  AUTH="gh"
else
  AUTH="git"
  if [ -z "$GITHUB_TOKEN" ]; then
    if [ -f ~/.hermes/.env ] && grep -q "^GITHUB_TOKEN=" ~/.hermes/.env; then
      GITHUB_TOKEN=$(grep "^GITHUB_TOKEN=" ~/.hermes/.env | head -1 | cut -d= -f2 | tr -d '\n\r')
    elif grep -q "github.com" ~/.git-credentials 2>/dev/null; then
      GITHUB_TOKEN=$(grep "github.com" ~/.git-credentials 2>/dev/null | head -1 | sed 's|https://[^:]*:\([^@]*\)@.*|\1|')
    fi
  fi
fi
```

### Extracting Owner/Repo from the Git Remote
```bash
REMOTE_URL=$(git remote get-url origin)
OWNER_REPO=$(echo "$REMOTE_URL" | sed -E 's|.*github\.com[:/]||; s|\.git$||')
OWNER=$(echo "$OWNER_REPO" | cut -d/ -f1)
REPO=$(echo "$OWNER_REPO" | cut -d/ -f2)
```

## 1. Branch Creation
```bash
git fetch origin
git checkout main && git pull origin main
git checkout -b feat/add-user-authentication
```
Naming: `feat/` `fix/` `refactor/` `docs/` `ci/`

## 2. Commits (Conventional Commits)
```
type(scope): short description
```
Types: `feat`, `fix`, `refactor`, `docs`, `test`, `ci`, `chore`, `perf`

## 3. Push & Create PR
```bash
git push -u origin HEAD

# gh
gh pr create --title "feat: ..." --body "## Summary ..."

# curl fallback
curl -s -X POST -H "Authorization: token $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github.v3+json" \
  https://api.github.com/repos/$OWNER/$REPO/pulls \
  -d "{\"title\":\"...\",\"body\":\"...\",\"head\":\"$BRANCH\",\"base\":\"main\"}"
```

## 4. Monitor CI
- `gh pr checks [--watch]`
- curl: `GET /repos/$OWNER/$REPO/commits/$SHA/status` + `check-runs`
- Poll loop every 30s, up to 10 min

## 5. Auto-Fix CI
1. Check status → identify failures
2. Read failure logs (`gh run view --log-failed` / download zip via curl)
3. Use `read_file` + `patch`/`write_file` → fix code
4. `git add . && git commit -m "fix: ..." && git push`
5. Wait, re-check
6. Repeat up to **3 attempts**, then ask the user

## 6. Merge
```bash
# gh
gh pr merge --squash --delete-branch
gh pr merge --auto --squash --delete-branch

# curl
curl -s -X PUT -H "Authorization: token $GITHUB_TOKEN" \
  .../pulls/$PR_NUMBER/merge \
  -d "{\"merge_method\":\"squash\"}"
```
Methods: `merge`, `squash`, `rebase`.
Auto-merge via GraphQL `enablePullRequestAutoMerge` mutation.

## Useful PR Commands

| Action | gh | git + curl |
|--------|-----|------------|
| List my PRs | `gh pr list --author @me` | `GET /repos/.../pulls?state=open` |
| View PR diff | `gh pr diff` | `git diff main...HEAD` |
| Add comment | `gh pr comment N --body "..."` | `POST .../issues/N/comments` |
| Request review | `gh pr edit N --add-reviewer user` | `POST .../pulls/N/requested_reviewers` |
| Close PR | `gh pr close N` | `PATCH .../pulls/N {"state":"closed"}` |
| Checkout PR | `gh pr checkout N` | `git fetch origin pull/N/head:pr-N` |
````

### 한글 번역

````markdown
---
name: github-pr-workflow
description: 풀 리퀘스트의 전체 라이프사이클 — 브랜치 생성, 커밋, PR 오픈, CI 모니터링, 실패 자동 수정, 머지. gh CLI로 동작하되 없으면 git + GitHub REST API(curl)로 폴백.
version: 1.1.0
author: Hermes Agent
license: MIT
metadata:
  hermes:
    tags: [GitHub, Pull-Requests, CI/CD, Git, Automation, Merge]
    related_skills: [github-auth, github-code-review]
---

# GitHub Pull Request 워크플로

PR 전체 라이프사이클 관리 가이드. 각 절은 `gh` 방식을 먼저, `gh`가 없는 환경을 위한 `git` + `curl` 폴백을 뒤에 제시한다.

## 전제 조건
- GitHub 인증 완료 (`github-auth` 스킬 참조)
- GitHub 리모트가 연결된 git 저장소 안

### 인증 빠른 감지
```bash
if command -v gh &>/dev/null && gh auth status &>/dev/null; then
  AUTH="gh"
else
  AUTH="git"
  # API 호출용 토큰 확보
  # 1) ~/.hermes/.env의 GITHUB_TOKEN
  # 2) ~/.git-credentials의 github.com 항목
  ...
fi
```

### git 리모트에서 Owner/Repo 추출
```bash
REMOTE_URL=$(git remote get-url origin)
OWNER_REPO=$(echo "$REMOTE_URL" | sed -E 's|.*github\.com[:/]||; s|\.git$||')
OWNER=$(echo "$OWNER_REPO" | cut -d/ -f1)
REPO=$(echo "$OWNER_REPO" | cut -d/ -f2)
```

## 1. 브랜치 생성
```bash
git fetch origin
git checkout main && git pull origin main
git checkout -b feat/add-user-authentication
```
작명 규약: `feat/` (기능) `fix/` (수정) `refactor/` (리팩터) `docs/` (문서) `ci/` (파이프라인)

## 2. 커밋 — Conventional Commits
```
type(scope): 짧은 설명
```
타입: `feat`, `fix`, `refactor`, `docs`, `test`, `ci`, `chore`, `perf`

## 3. 푸시 & PR 생성
```bash
git push -u origin HEAD

# gh
gh pr create --title "feat: ..." --body "## 요약 ..."

# curl 폴백
curl -s -X POST -H "Authorization: token $GITHUB_TOKEN" \
  -H "Accept: application/vnd.github.v3+json" \
  https://api.github.com/repos/$OWNER/$REPO/pulls \
  -d "{\"title\":\"...\",\"body\":\"...\",\"head\":\"$BRANCH\",\"base\":\"main\"}"
```
초안(draft)으로 열려면 JSON 본문에 `"draft": true` 추가.

## 4. CI 모니터링
- `gh pr checks [--watch]`
- curl: `GET /repos/$OWNER/$REPO/commits/$SHA/status` + `check-runs`
- 30초 간격 폴링, 최대 10분

## 5. CI 실패 자동 수정
1. 상태 확인 → 실패 체크 식별
2. 실패 로그 읽기 (`gh run view --log-failed` 또는 curl로 zip 내려받기)
3. `read_file` + `patch`/`write_file`로 코드 수정
4. `git add . && git commit -m "fix: ..." && git push`
5. CI 재확인
6. **최대 3회** 반복 후에도 실패하면 사용자에게 질문

## 6. 머지
```bash
# gh
gh pr merge --squash --delete-branch            # 가장 깔끔
gh pr merge --auto --squash --delete-branch      # 체크 통과 시 자동 머지

# curl
curl -s -X PUT -H "Authorization: token $GITHUB_TOKEN" \
  .../pulls/$PR_NUMBER/merge \
  -d "{\"merge_method\":\"squash\"}"
```
메서드: `merge`(머지 커밋), `squash`(스쿼시), `rebase`(리베이스).
자동 머지는 GraphQL `enablePullRequestAutoMerge` 뮤테이션을 사용.

## 유용한 PR 명령

| 동작 | gh | git + curl |
|------|-----|-----------|
| 내 PR 목록 | `gh pr list --author @me` | `GET /repos/.../pulls?state=open` |
| PR diff 보기 | `gh pr diff` | `git diff main...HEAD` |
| 코멘트 달기 | `gh pr comment N --body "..."` | `POST .../issues/N/comments` |
| 리뷰 요청 | `gh pr edit N --add-reviewer user` | `POST .../pulls/N/requested_reviewers` |
| PR 닫기 | `gh pr close N` | `PATCH .../pulls/N {"state":"closed"}` |
| PR 체크아웃 | `gh pr checkout N` | `git fetch origin pull/N/head:pr-N` |
````

---

## 3. `test-driven-development` — RED-GREEN-REFACTOR

출처: [skills/software-development/test-driven-development/SKILL.md](https://github.com/NousResearch/hermes-agent/blob/main/skills/software-development/test-driven-development/SKILL.md)

> ※ 해당 SKILL.md는 Anthropic에서 널리 회자된 단호한 문체로 유명하다. 핵심 어구를 verbatim으로 인용하고 해설을 붙인다.

### 원문 (EN · 핵심 인용)

> **Core principle**: "NO PRODUCTION CODE WITHOUT A FAILING TEST FIRST."
>
> **Three phases**:
> - **RED** — Write a minimal failing test that demonstrates the desired behavior **before any implementation exists**.
> - **GREEN** — Implement the simplest code possible to make the test pass — nothing extra.
> - **REFACTOR** — Improve code quality while keeping all tests green.
>
> **On post-hoc tests**: "Tests written after code pass immediately. Passing immediately proves nothing" — they might test the wrong behavior or miss edge cases entirely.
>
> **Verification**: "If you didn't watch the test fail, you don't know if it tests the right thing." You must watch each test fail before implementing.
>
> **Rationalizations rejected**: The skill lists common excuses ("just this once," "the code is trivial," "we're behind schedule") and rejects each — strict adherence is required.

### 한글 번역

> **핵심 원칙**: "**실패하는 테스트 없이는 어떤 프로덕션 코드도 쓰지 않는다.**"
>
> **3단계 사이클**:
> - **RED (빨강)** — 원하는 동작을 보여주는 **최소한의 실패하는 테스트**를 **구현이 존재하기 전에** 작성한다.
> - **GREEN (초록)** — 테스트를 통과시킬 **가장 단순한 코드**를 작성한다. 그 이상은 금지.
> - **REFACTOR (리팩터)** — 모든 테스트가 초록을 유지하는 범위 안에서 품질을 개선한다.
>
> **사후 테스트에 대해**: "구현 뒤에 쓴 테스트는 **즉시 통과**한다. 즉시 통과한다는 것은 아무것도 증명하지 않는다" — 잘못된 동작을 검증하거나 엣지 케이스를 통째로 빠뜨렸을 수 있다.
>
> **검증 요건**: "**테스트가 실패하는 것을 직접 보지 않았다면**, 그 테스트가 제대로 된 것을 검증하는지 알 수 없다." 매 테스트는 구현 **전**에 실패를 눈으로 확인해야 한다.
>
> **합리화 거부**: "이번 한 번만", "코드가 단순해서", "일정이 빠듯해서" 등 흔한 변명을 **하나씩 반박**한다. 엄격한 준수가 요구된다.

::: tip 한국어 환경에서의 의미
엄격한 "RED 먼저"는 LLM 에이전트와 특히 잘 맞는다. 에이전트가 "일단 돌아가는 코드를 짜 놓고 나중에 테스트를 붙이는" 유혹에 빠지는 것을 원천 차단하기 때문. TDD 스킬은 이를 **행동 규범**으로 고정한다.
:::

---

## 4. `systematic-debugging` — 4단계 디버깅 방법론

출처: [skills/software-development/systematic-debugging/SKILL.md](https://github.com/NousResearch/hermes-agent/blob/main/skills/software-development/systematic-debugging/SKILL.md)

### 원문 (EN · 핵심 인용)

> **Core principle**: "NO FIXES WITHOUT ROOT CAUSE INVESTIGATION FIRST."
>
> **Phase 1 · Root Cause Investigation**: Read error messages carefully, reproduce consistently, review recent changes, gather diagnostic evidence, trace data flow upstream.
>
> **Phase 2 · Pattern Analysis**: Find comparable working code, study reference implementations completely, identify differences, understand dependencies.
>
> **Phase 3 · Hypothesis and Testing**: Scientific method — form specific hypothesis, test with minimal changes (one variable at a time), avoid multiple simultaneous fixes.
>
> **Phase 4 · Implementation**: Create regression test **first**, implement single fix addressing root cause, verify results.
>
> **The Rule of Three**: "After three failed fixes, stop and question whether the architecture itself is problematic rather than continuing to apply symptom-based patches."
>
> **Red flags**: skipping investigation, making multiple changes simultaneously, attempting repeated fixes without architectural review.

### 한글 번역

> **핵심 원칙**: "**근본 원인 조사 없이는 어떤 수정도 금지.**"
>
> **Phase 1 · 근본 원인 조사**: 오류 메시지를 꼼꼼히 읽고, 일관되게 재현하고, 최근 변경을 검토하고, 진단 증거를 모으고, 데이터 흐름을 **상류 방향**으로 추적한다.
>
> **Phase 2 · 패턴 분석**: 동작하는 유사 코드를 찾고, 참조 구현을 **전체적으로** 학습하고, 작동/고장 구현의 차이를 식별하고, 의존 관계를 이해한다.
>
> **Phase 3 · 가설과 테스트**: 과학적 방법 — 구체적 가설을 세우고, **한 번에 한 변수**만 최소 변경으로 검증한다. 동시에 여러 수정을 시도하지 않는다.
>
> **Phase 4 · 구현**: **회귀 테스트를 먼저** 만들고, 근본 원인을 겨냥한 **단일 수정**을 적용하고, 결과를 검증한다.
>
> **삼진 규칙 (Rule of Three)**: "**세 번 고쳐도 실패**하면, 증상 기반 패치를 계속 바르지 말고 **아키텍처 자체**가 문제인지 의심하라."
>
> **경고 신호**: 조사를 건너뛰기, 동시에 여러 개 바꾸기, 아키텍처 검토 없이 반복 수정.

---

## 스킬 설치·사용 원리 요약 (한글판 활용 시)

### 파일을 설치하는 법

```bash
# 개인용 로컬 스킬
mkdir -p ~/.hermes/skills/arxiv-ko
cd ~/.hermes/skills/arxiv-ko
# SKILL.md에 위 한글 번역 붙여넣기

# 팀 공유용 (프로젝트에 커밋)
mkdir -p <repo>/.hermes/skills/arxiv-ko
```

### 한글판과 영문 원본의 공존 전략

- **이름을 분리**: `arxiv` (영문 원본) + `arxiv-ko` (한글판) — 두 스킬이 동시에 인덱싱됨
- **카탈로그 단계(Level 0)**에서 LLM이 한국어/영어 프롬프트에 맞춰 알맞은 쪽을 고름
- 두 스킬이 동일 바이너리 도구(`curl` 등)를 공유하므로 중복 비용은 없음

### 검증

```bash
hermes skills validate ~/.hermes/skills/arxiv-ko
hermes skills run arxiv-ko query="transformer attention"
```

---

## 출처 (Sources)

- [NousResearch/hermes-agent (GitHub 레포)](https://github.com/NousResearch/hermes-agent)
- [skills/research/arxiv/SKILL.md](https://github.com/NousResearch/hermes-agent/blob/main/skills/research/arxiv/SKILL.md)
- [skills/github/github-pr-workflow/SKILL.md](https://github.com/NousResearch/hermes-agent/blob/main/skills/github/github-pr-workflow/SKILL.md)
- [skills/software-development/test-driven-development/SKILL.md](https://github.com/NousResearch/hermes-agent/blob/main/skills/software-development/test-driven-development/SKILL.md)
- [skills/software-development/systematic-debugging/SKILL.md](https://github.com/NousResearch/hermes-agent/blob/main/skills/software-development/systematic-debugging/SKILL.md)
- [skills-catalog.md (전체 번들 목록)](https://github.com/NousResearch/hermes-agent/blob/main/website/docs/reference/skills-catalog.md)

---

::: tip 함께 보기
- [스킬 시스템 · 공식 문서 기반 실증 자료](/features/skills#official-docs) — `plan` 스킬의 verbatim, 공식 용어 정의
- [스킬 예시집 (문서 작성 12종)](/reusability/skill-examples) — 바로 복사해 쓰는 한글 스킬
- [스킬 저작 가이드](/reusability/skill-authoring) — 직접 스킬 쓰는 법
:::
