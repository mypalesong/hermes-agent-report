# 스킬 예시집 · 문서 작성 12종

<div class="badge-box">
  <span class="badge-red">Copy & Use</span>
  <span class="badge-teal">Doc Writing</span>
  <span class="badge-gold">Production-Ready</span>
</div>

> 바로 복사해서 쓸 수 있는 **완성된 스킬 12종**입니다. 주제는 **문서 작성 계열**에 집중했습니다 — PR 설명, 릴리스 노트, 회의록, API 문서, 체인지로그, 블로그 초안 등. 각 스킬은 frontmatter + 본문이 모두 갖춰져 있어 `~/.hermes/skills/<이름>/SKILL.md`에 붙여 넣기만 하면 동작합니다.

## 사용 방법

```bash
# 1. 스킬 디렉토리 생성
mkdir -p ~/.hermes/skills/pr-description-ko
cd ~/.hermes/skills/pr-description-ko

# 2. 아래 SKILL.md 본문을 그대로 붙여넣기
vim SKILL.md

# 3. 검증
hermes skills validate pr-description-ko

# 4. 실행
hermes skills run pr-description-ko base_ref=main
```

팀 공유하려면 `~/.hermes/skills/` 대신 `<project>/.hermes/skills/`로.

::: tip 커스터마이즈 팁
- **language**, **tone**, **length_hint** 같은 공통 매개변수는 본인 취향에 맞게 기본값 조정
- 한국어가 기본값이지만 영어 출력이 필요하면 `language: en`으로
- 팀 규약에 맞게 본문의 "절차"와 "포맷" 섹션을 수정
:::

---

## 목차

<div class="gallery-grid cols-3">

<a href="#1-pr-description-ko" class="gcard">
<span class="gcard-tag">#1</span>
<div class="gcard-icon">📝</div>
<h3>pr-description-ko</h3>
<p>git diff를 한국어 PR 설명으로 (Summary / Changes / Test plan)</p>
</a>

<a href="#2-release-notes-ko" class="gcard">
<span class="gcard-tag">#2</span>
<div class="gcard-icon">🎉</div>
<h3>release-notes-ko</h3>
<p>두 태그 사이 변경을 사용자 관점 릴리스 노트로</p>
</a>

<a href="#3-meeting-notes-formatter" class="gcard">
<span class="gcard-tag">#3</span>
<div class="gcard-icon">📋</div>
<h3>meeting-notes-formatter</h3>
<p>녹취/메모를 구조화된 회의록으로 (결정·액션·이슈)</p>
</a>

<a href="#4-api-docs-from-code" class="gcard">
<span class="gcard-tag">#4</span>
<div class="gcard-icon">📘</div>
<h3>api-docs-from-code</h3>
<p>TypeScript/Python 파일에서 API 레퍼런스 자동 생성</p>
</a>

<a href="#5-tech-spec-writer" class="gcard">
<span class="gcard-tag">#5</span>
<div class="gcard-icon">📐</div>
<h3>tech-spec-writer</h3>
<p>문제 설명 → 기술 스펙(RFC) 초안</p>
</a>

<a href="#6-readme-updater" class="gcard">
<span class="gcard-tag">#6</span>
<div class="gcard-icon">📖</div>
<h3>readme-updater</h3>
<p>코드 변경 감지하여 README 해당 섹션 갱신</p>
</a>

<a href="#7-incident-postmortem" class="gcard">
<span class="gcard-tag">#7</span>
<div class="gcard-icon">🚨</div>
<h3>incident-postmortem</h3>
<p>인시던트 타임라인 → 포스트모템 문서 5 Why 포함</p>
</a>

<a href="#8-blog-post-drafter" class="gcard">
<span class="gcard-tag">#8</span>
<div class="gcard-icon">✍</div>
<h3>blog-post-drafter</h3>
<p>노트 조각/아이디어 → 블로그 포스트 초안</p>
</a>

<a href="#9-docs-consistency-check" class="gcard">
<span class="gcard-tag">#9</span>
<div class="gcard-icon">🔎</div>
<h3>docs-consistency-check</h3>
<p>문서 세트의 용어·스타일 일관성 검증 리포트</p>
</a>

<a href="#10-slide-outline-generator" class="gcard">
<span class="gcard-tag">#10</span>
<div class="gcard-icon">🎞</div>
<h3>slide-outline-generator</h3>
<p>주제 → 발표 슬라이드 아웃라인 (제목·내용·노트)</p>
</a>

<a href="#11-docs-translator-ko-en" class="gcard">
<span class="gcard-tag">#11</span>
<div class="gcard-icon">🌐</div>
<h3>docs-translator-ko-en</h3>
<p>한↔영 기술 문서 번역 (용어 사전 유지)</p>
</a>

<a href="#12-user-story-writer" class="gcard">
<span class="gcard-tag">#12</span>
<div class="gcard-icon">👤</div>
<h3>user-story-writer</h3>
<p>요구사항 → As-a/I-want/So-that 유저 스토리 + AC</p>
</a>

</div>

---

## #1 pr-description-ko

**git diff를 분석해 한국어 PR 설명을 자동 생성**합니다. Conventional Commits 규약이 있으면 활용, 없으면 파일 경로로 의도 추론.

````markdown
---
name: pr-description-ko
version: 1.0.0
description: |
  git diff를 분석해 한국어 PR 설명을 Markdown으로 생성한다.
  Summary / Changes / Test plan 3섹션 구조, Conventional Commits 우선 활용.
  Breaking change는 상단에 별도 섹션으로 강조.

author: template
license: MIT
category: Software Dev
tags: [git, pr, korean, markdown, documentation]

triggers:
  keywords: [PR 설명, pull request 설명, PR 내용, PR description]
  intent: documentation

requires:
  tools: [shell-execute, file-write, file-read]
  binaries: [git]

parameters:
  - name: base_ref
    type: string
    default: "main"
    description: "비교 기준 ref"
  - name: head_ref
    type: string
    default: "HEAD"
  - name: tone
    type: enum
    values: [concise, detailed, casual]
    default: concise
  - name: output_path
    type: path
    default: "./PR_DESCRIPTION.md"

safety:
  approval: auto
  side_effects: [local_write]
  reversible: true
---

# PR Description (한국어)

## 목표
`{{base_ref}}` → `{{head_ref}}` 사이의 변경을 한국어 PR 설명으로 `{{output_path}}`에 저장.

## 절차

1. **변경 수집**
   - `git log {{base_ref}}..{{head_ref}} --format="%H%x00%s%x00%b%x00%an"` 실행
   - `git diff --stat {{base_ref}}..{{head_ref}}` 로 파일별 증감
   - 커밋 0개면 "변경 없음" 리턴하고 종료

2. **커밋 분류** — Conventional Commits 우선
   - feat → "새 기능"
   - fix → "버그 수정"
   - perf → "성능 개선"
   - refactor → "리팩터링"
   - docs → "문서"
   - chore, style, build, ci → concise에서는 제외, detailed에서는 "기타"

3. **Breaking 감지**
   - `!` 마크 또는 `BREAKING CHANGE:` 푸터
   - 상단에 "⚠ Breaking Changes" 섹션 필수

4. **문서 구성** (기본 템플릿)

   ```
   # <핵심 요약 한 문장>
   
   ## 요약
   <2–4문장, 해결하는 문제와 접근>
   
   ## 변경사항
   ### 새 기능
   - <feat 불릿>
   ### 버그 수정
   - <fix 불릿>
   
   ## 테스트 계획
   - [ ] <영역별 체크리스트>
   
   ## 참고 (있을 때만)
   - 관련 이슈, 후속 작업, 제한
   ```

5. **톤 적용**
   - `concise`: 불릿 위주, 200단어 이하
   - `detailed`: 각 항목에 배경·의도, 400–600단어
   - `casual`: 1인칭 복수 ("우리", "저희"), 편안한 어투

6. **저장 + 보고**
   - 파일 저장
   - 단어 수·섹션 수·Breaking 개수 요약

## 실패 기준 (do-not)
- 커밋에 없는 내용을 **날조**하지 않는다
- `.env`, `secrets/` 등 민감 경로가 diff에 있으면 **경고 후 중단**
- 테스트 파일 변경이 없으면 "기존 테스트로 커버" 문구 + 경고
- 출력은 **한국어**, 코드 스니펫 주석은 영어 OK
````

---

## #2 release-notes-ko

두 git 태그 사이의 변경을 **사용자 관점** 릴리스 노트로 변환합니다.

````markdown
---
name: release-notes-ko
version: 1.0.0
description: |
  두 태그(또는 ref) 사이 커밋을 분석해 사용자 관점 한국어 릴리스 노트를 생성한다.
  개발자 용어가 아닌 사용자가 체감하는 가치 중심으로 서술.

author: template
license: MIT
category: Software Dev
tags: [release-notes, changelog, korean, markdown]

triggers:
  keywords: [릴리스 노트, 체인지로그, release notes, 버전 변경사항]
  file_patterns: [CHANGELOG.md, RELEASES.md]
  intent: release-documentation

requires:
  tools: [shell-execute, file-write, file-read]
  binaries: [git]

parameters:
  - name: from_tag
    type: string
    default: "auto"
    description: "이전 태그. 'auto'면 직전 태그 자동 탐지"
  - name: to_tag
    type: string
    default: "HEAD"
  - name: version_label
    type: string
    description: "릴리스 버전 이름 (예: v2.3.0)"
    required: true
  - name: codename
    type: string
    description: "릴리스 코드네임 (선택)"
    required: false
  - name: output_path
    type: path
    default: "./CHANGELOG.md"
  - name: mode
    type: enum
    values: [prepend, new_file, replace_section]
    default: prepend

safety:
  approval: auto
  side_effects: [local_write]
  reversible: true

progressive_disclosure:
  load_on_demand:
    - trigger: "codename provided"
      files: [references/narrative-style.md]
---

# Release Notes (한국어 · 사용자 관점)

## 목표
`{{from_tag}}` → `{{to_tag}}`의 변경사항을 **사용자가 체감하는 가치** 중심으로 정리해 릴리스 노트로 저장.

## 절차

1. **범위 확정**
   - `from_tag`이 "auto"면 `git describe --tags --abbrev=0 HEAD^`로 직전 태그
   - 태그 없으면 최초 커밋 사용
   - `git log {{from_tag}}..{{to_tag}}` 수집

2. **사용자 관점 분류**
   - ✨ **새 기능** (feat) — "무엇이 가능해졌나"
   - 🛠 **개선** (perf, refactor가 사용자에 영향) — "무엇이 더 좋아졌나"
   - 🐛 **수정** (fix) — "무엇이 고쳐졌나"
   - ⚠ **Breaking** — "사용자가 해야 할 것"
   - 📝 **문서·내부** (docs, chore, ci) — 기본 제외, detailed에서만

3. **번역 원칙** (개발자 용어 → 사용자 용어)
   
   | 개발자 용어 | 사용자 용어 |
   |-----------|-----------|
   | refactor session module | 로그인 상태가 더 안정적으로 유지 |
   | add indexing on users.email | 로그인 속도 개선 |
   | fix null pointer in /api/users | 프로필 화면 간헐적 오류 수정 |
   | bump deps | (대부분 제외, 보안 패치면 "보안 업데이트") |

4. **문서 구성**

   ```
   # {{version_label}}{{#if codename}} — "{{codename}}"{{/if}}
   
   *릴리스 날짜: YYYY-MM-DD*
   
   {{#if breaking}}
   ## ⚠ Breaking Changes
   이 버전으로 업그레이드하기 전에 확인해 주세요.
   - <변경 내용> — <사용자가 해야 할 것>
   {{/if}}
   
   ## ✨ 새 기능
   - **<기능명>** — <사용자가 얻는 가치>. <간단한 사용 예>
   
   ## 🛠 개선
   - <개선사항> — <체감되는 변화>
   
   ## 🐛 버그 수정
   - <문제가 뭐였고 언제 발생했는지> — <수정됨>
   
   ## 📝 기타 (detailed만)
   - <문서·내부 변경>
   
   ---
   
   기여해주신 분들: <git shortlog --summary 결과>
   ```

5. **저장 모드 처리**
   - `prepend`: 기존 CHANGELOG.md 상단에 삽입
   - `new_file`: 새 파일로 생성
   - `replace_section`: `## Unreleased` 섹션을 대체

## 실패 기준
- 없는 기능을 지어내지 않는다
- "XXX 모듈 리팩터" 같은 **내부 용어 그대로 노출** 금지
- 기여자 이름은 커밋 author에서만
- 이슈 번호는 `#123` 형태로 링크 가능하게
````

---

## #3 meeting-notes-formatter

음성 메모 전사·자유 형식 노트를 **구조화된 회의록**으로 변환.

````markdown
---
name: meeting-notes-formatter
version: 1.0.0
description: |
  회의 중 작성한 러프 노트나 음성 메모 전사를 받아
  참석자 / 안건 / 논의 / 결정 / 액션 아이템으로 구조화된 회의록 Markdown으로 변환한다.

author: template
license: MIT
category: Productivity
tags: [meeting, notes, korean, markdown]

triggers:
  keywords: [회의록, 회의 노트, 미팅 정리, meeting notes]
  intent: documentation

requires:
  tools: [file-read, file-write]

parameters:
  - name: input_path
    type: path
    required: true
    description: "원본 노트 파일 경로 (txt, md, 음성 전사 결과)"
  - name: meeting_title
    type: string
    required: true
  - name: meeting_date
    type: string
    default: "today"
    description: "YYYY-MM-DD 또는 'today'"
  - name: attendees
    type: string
    required: false
    description: "쉼표 구분 참석자 리스트. 없으면 본문에서 추출 시도"
  - name: output_path
    type: path
    default: "./meeting-notes-{{meeting_date}}.md"

safety:
  approval: auto
  side_effects: [local_write]
  reversible: true
---

# Meeting Notes Formatter

## 목표
`{{input_path}}`의 러프 노트를 구조화된 회의록으로 `{{output_path}}`에 저장.

## 절차

1. **원본 로드 & 파싱**
   - `file-read`로 input_path 읽기
   - 음성 전사본이면 타임스탬프 제거 (`[00:12]` 같은 패턴)
   - 단락 경계 식별

2. **메타 정보 추출**
   - 참석자: 매개변수로 받았으면 그대로, 아니면 본문에서 이름 패턴 감지
   - 시작/종료 시각: "10시에 시작" 같은 언급 탐지
   - 장소/링크: "Zoom", "회의실" 언급

3. **안건 식별**
   - 원본을 스캔해 주제 전환 지점 탐지
   - 숫자 목록("첫째", "1.")나 제목("### 주제")이 있으면 그대로
   - 없으면 문맥상 분리

4. **각 안건별 구조화**
   
   섹션 템플릿:
   ```
   ### 안건: <주제>
   
   **배경**: <왜 논의했는지, 1–2문장>
   
   **논의 내용**:
   - <핵심 논점 1>
   - <핵심 논점 2>
   
   **결정**:
   - ✅ <결정 사항. 담당자 지정>
   
   **보류/이슈**:
   - ⏸ <결론 나지 않은 것>
   ```

5. **액션 아이템 추출**
   - "할게요", "하겠습니다", "내가 할 거야" 같은 **1인칭 미래형**
   - "~해 주세요"로 지정된 것
   - 기한 언급("이번 주", "금요일까지")과 함께

   최종 섹션:
   ```
   ## 액션 아이템
   | # | 내용 | 담당 | 기한 |
   |---|------|------|------|
   | 1 | <액션> | <이름> | <날짜> |
   ```

6. **최종 회의록 구성**
   
   ```
   # {{meeting_title}}
   
   **일시**: {{meeting_date}} <시작-종료>
   **참석**: {{attendees}}
   **작성**: 에이전트 자동 생성 (원본: {{input_path}})
   
   ## 안건 개요
   1. <안건 1>
   2. <안건 2>
   
   ## 논의 상세
   <각 안건별 구조화된 섹션>
   
   ## 액션 아이템
   <테이블>
   
   ## 다음 회의
   <언급 있으면>
   
   ---
   *이 문서는 {{input_path}}의 원본 노트를 구조화한 것입니다.*
   ```

## 실패 기준
- 원본에 없는 결정·액션을 지어내지 않는다
- 참석자 이름이 불확실하면 "[확인 필요]"로 표시
- 1인칭 발화자가 누구인지 불명이면 "[담당자 미정]"
- 개인정보(전화번호, 이메일)는 원본에 있어도 회의록에 포함하지 않는다
````

---

## #4 api-docs-from-code

TypeScript/Python 파일에서 **공개 API 레퍼런스**를 자동 생성.

````markdown
---
name: api-docs-from-code
version: 1.0.0
description: |
  TypeScript/Python 소스 파일을 분석해 공개 함수·클래스·타입의 API 레퍼런스 문서를 생성한다.
  JSDoc/docstring 주석을 우선 활용하고, 없으면 시그니처에서 추론한다.

author: template
license: MIT
category: Software Dev
tags: [api, documentation, typescript, python, markdown]

triggers:
  keywords: [API 문서, api docs, API reference, 레퍼런스 문서]

requires:
  tools: [file-read, file-write, file-search]

parameters:
  - name: source_path
    type: path
    required: true
    description: "분석할 소스 파일 또는 디렉토리"
  - name: language
    type: enum
    values: [typescript, javascript, python, auto]
    default: auto
  - name: output_path
    type: path
    default: "./docs/api-reference.md"
  - name: include_private
    type: boolean
    default: false
  - name: group_by
    type: enum
    values: [file, module, kind]
    default: file

safety:
  approval: auto
  side_effects: [local_write]
  reversible: true
---

# API Docs from Code

## 목표
`{{source_path}}`의 공개 API를 분석해 레퍼런스 문서를 `{{output_path}}`에 생성.

## 절차

1. **파일 스캔**
   - `source_path`가 파일이면 단일 처리
   - 디렉토리면 언어 확장자로 필터: `.ts`, `.tsx`, `.js`, `.py`
   - 테스트 파일(`*.test.*`, `_test.py`) 제외
   - 자동 생성 파일(`*.generated.*`, `*_pb2.py`) 제외

2. **언어 감지**
   - `language: auto`면 파일 확장자 기반
   - TypeScript: `export function`, `export class`, `export interface`, `export type`
   - Python: `class`, `def` (언더스코어 시작은 기본 제외)

3. **심볼 추출** — 공개 항목만
   
   TypeScript:
   - `export function foo(...)`, `export const foo = (...) =>`
   - `export class Foo`, `export interface Foo`, `export type Foo`
   - JSDoc (`/** ... */`) 블록 함께 수집
   
   Python:
   - `def func(...)`, `class Foo:`
   - `__all__` 정의되어 있으면 그것만
   - docstring (`"""..."""`) 함께 수집

4. **각 심볼 문서화**
   
   템플릿:
   ```
   ### <이름>
   
   \`\`\`<lang>
   <시그니처 그대로>
   \`\`\`
   
   <JSDoc/docstring 설명. 없으면 시그니처 기반 추론>
   
   **매개변수**
   - `name: type` — <설명>
   
   **반환**
   - `type` — <설명>
   
   **예외** (Python만, `raises` 감지 시)
   - `ExceptionType` — <언제>
   
   **예시** (주석에 있을 때만)
   \`\`\`<lang>
   <예시>
   \`\`\`
   
   **위치**: `<상대 경로>:<라인>`
   ```

5. **그룹핑** — `group_by` 파라미터에 따라
   - `file`: 파일별 H2 섹션
   - `module`: 디렉토리/패키지별
   - `kind`: Functions / Classes / Types / Interfaces

6. **목차 생성**
   
   파일 상단:
   ```
   # API Reference
   
   _생성: YYYY-MM-DD by api-docs-from-code_
   
   ## 목차
   - [Module Foo](#module-foo)
     - [func1](#func1)
     - [Class A](#class-a)
   ```

7. **검증 & 저장**
   - 깨진 링크 감지 (목차와 섹션 매칭)
   - 중복 이름 경고
   - 저장 후 심볼 수·파일 수 보고

## 의사결정 분기
- **JSDoc 없는 TypeScript** → 타입에서 목적 추론 (`Result<T>`, `Option<T>` 등 관습 인식)
- **Python 타입 힌트 없음** → `Any` 대신 "타입 미지정"으로
- **오버로드된 함수** → 각 오버로드를 별도 블록으로

## 실패 기준
- 시그니처를 **날조**하지 않는다 (추론 불가 시 "타입 미지정")
- 프라이빗 심볼(`_foo`, `#foo`)은 `include_private: true` 아니면 제외
- 주석이 오래되어 코드와 불일치하면 **주석 우선**하되 ⚠ 표시
````

---

## #5 tech-spec-writer

아이디어/문제 설명을 **기술 스펙(RFC) 초안**으로.

````markdown
---
name: tech-spec-writer
version: 1.0.0
description: |
  해결하려는 문제나 아이디어 설명을 받아 기술 스펙(RFC) 초안을 한국어 Markdown으로 작성한다.
  Context / Problem / Proposal / Alternatives / Trade-offs / Plan 구조.

author: template
license: MIT
category: Software Dev
tags: [rfc, spec, design, korean, markdown]

triggers:
  keywords: [기술 스펙, RFC, design doc, 설계 문서, 스펙 문서]

requires:
  tools: [file-read, file-write, web-search]

parameters:
  - name: topic
    type: string
    required: true
    description: "스펙 주제 한 문장"
  - name: context_path
    type: path
    required: false
    description: "배경 자료 파일 (문제 설명, 기존 문서)"
  - name: depth
    type: enum
    values: [sketch, standard, deep]
    default: standard
  - name: output_path
    type: path
    default: "./docs/rfcs/rfc-{{slug}}.md"

safety:
  approval: auto
  side_effects: [local_write, network]
  reversible: true
---

# Tech Spec Writer

## 목표
`{{topic}}`에 대한 기술 스펙 초안을 한국어로 작성. 결정을 돕는 문서이지 결정 자체가 아님.

## 절차

1. **컨텍스트 수집**
   - `context_path`가 있으면 file-read
   - 필요 시 web-search로 "<topic> design patterns" 검색
   - 기존 문서 참조 (`docs/`, `README.md`)

2. **문제 구조화** — 혼란스러운 입력을 5요소로 정리
   - **What**: 무엇을 해결하려 하는가 (한 문장)
   - **Why**: 지금 왜 해야 하는가
   - **Who**: 누구에게 영향을 주는가
   - **Constraints**: 이미 정해진 제약
   - **Non-goals**: 의도적으로 **안** 하는 것

3. **스펙 본문 작성** — depth에 따라 섹션 깊이 조절
   
   ```
   # RFC: {{topic}}
   
   **상태**: Draft | **작성자**: <user> | **일자**: YYYY-MM-DD
   **관련**: <이슈/PR/문서 링크>
   
   ## 요약 (TL;DR)
   <3문장. 이 문서 읽기 전에 알아야 할 것>
   
   ## 배경 (Context)
   <문제가 왜 지금 중요한가. 역사적 맥락>
   
   ## 문제 (Problem)
   <구체적으로 무엇이 안 되고 있는가. 증거·숫자>
   
   ## 비목표 (Non-goals)
   <이 스펙이 다루지 않는 것. 기대치 관리>
   
   ## 제안 (Proposal)
   <핵심 접근. 다이어그램·의사 코드. depth=deep이면 API 시그니처까지>
   
   ## 대안 (Alternatives)
   <최소 2개. 각각 장단점>
   
   ### 대안 A: <이름>
   - **장점**: ...
   - **단점**: ...
   - **기각 이유**: ...
   
   ## 트레이드오프
   <제안이 포기하는 것. 정직하게>
   
   ## 마이그레이션 (해당 시)
   <기존 시스템에서 어떻게 전환>
   
   ## 보안·프라이버시 고려
   <depth=deep에서만>
   
   ## 성능 고려
   <depth=deep에서만>
   
   ## 실행 계획 (Plan)
   - [ ] Phase 1: <...>
   - [ ] Phase 2: <...>
   
   ## 열린 질문 (Open Questions)
   <리뷰어가 답해야 할 것>
   ```

4. **depth별 차이**
   - `sketch`: 요약 + 문제 + 제안만. 1–2페이지.
   - `standard`: 전체 섹션, 대안 2개. 3–5페이지.
   - `deep`: 보안·성능 섹션 추가, 대안 3+, API 시그니처 포함.

5. **검증**
   - 각 섹션이 비어 있지 않은가
   - 대안 섹션이 "진짜 대안"인가 (strawman 금지)
   - Non-goals가 명시되어 있는가

## 실패 기준
- 문제 없이 해결책만 쓰지 않는다 (항상 Problem 섹션 먼저)
- 대안을 억지로 깎아내려서 제안을 정당화하지 않는다
- 추측에 "사실"이라고 적지 않는다 — "추정", "미확인" 명시
- 결론을 강요하지 않는다 — 결정은 리뷰어의 몫
````

---

## #6 readme-updater

코드 변경을 감지해 **README의 해당 섹션**을 갱신.

````markdown
---
name: readme-updater
version: 1.0.0
description: |
  최근 코드 변경을 분석해 README.md의 관련 섹션(Installation, Usage, Configuration, API)을
  일관되게 업데이트한다. 기존 구조를 유지하며 해당 부분만 정교하게 수정.

author: template
license: MIT
category: Software Dev
tags: [readme, documentation, maintenance]

triggers:
  keywords: [README 업데이트, readme update, 리드미 갱신]

requires:
  tools: [file-read, file-edit, file-write, shell-execute]
  binaries: [git]

parameters:
  - name: readme_path
    type: path
    default: "./README.md"
  - name: since
    type: string
    default: "HEAD~10"
    description: "이 ref 이후 변경 분석"
  - name: sections
    type: string
    default: "auto"
    description: "갱신할 섹션 (쉼표 구분). 'auto'면 변경에서 자동 감지"

safety:
  approval: required           # 기존 문서 수정이므로 사전 승인
  side_effects: [local_write]
  reversible: true
---

# README Updater

## 목표
코드 변경 중 **공개 인터페이스 영향이 있는** 것만 README에 반영.

## 절차

1. **변경 분석**
   - `git diff {{since}}..HEAD --stat` 으로 변경 파일
   - `git log {{since}}..HEAD --format=...` 커밋 메시지
   - **무시 대상**: 테스트, lock 파일, .github/, docs/
   - **중요 대상**: CLI 엔트리(`bin/`, `cli.*`), 공개 API, config 스키마, 의존성

2. **README 구조 파싱**
   - `{{readme_path}}` 읽기
   - H2 섹션 목록 추출 (Installation, Usage, Configuration, API, ...)
   - 각 섹션 위치 기록 (라인 범위)

3. **섹션별 영향 매핑**
   
   | 변경 종류 | 업데이트할 섹션 |
   |-----------|-----------|
   | `package.json` dependencies | Installation (필수 의존성 언급 시) |
   | `bin/*.js`, `cli.*` | Usage, Quick Start |
   | `config.*.schema` | Configuration |
   | `src/api/*` | API Reference 링크 |
   | 환경 변수 추가 | Environment Variables |
   | 신규 명령/플래그 | CLI Reference |

4. **최소 침습적 수정**
   - 해당 섹션 **내부만** 수정
   - 다른 섹션·포맷·톤 **건드리지 않음**
   - `file-edit` (search/replace)로 부분 수정
   - 큰 재구성은 사용자에게 제안만, 자동 수행 금지

5. **변경 전 diff 미리보기** — 승인 후 적용
   ```
   📝 README.md 변경 제안:
   
   ## Installation 섹션
   + npm install <새 의존성>
   
   ## Usage 섹션  
   - foo --bar
   + foo --bar --new-flag    # v1.2.0 신규
   
   승인하시겠습니까?
   ```

6. **검증**
   - 마크다운 구조 깨짐 없음 (헤딩 레벨, 코드 블록 닫힘)
   - 내부 링크 유효 (`#section-name`)
   - 목차가 있다면 갱신

## 실패 기준
- **전체 재작성** 금지 — 지정된 섹션만
- 기존 예시를 삭제하지 않음 (추가만)
- 사용자 커스터마이징(뱃지, 로고, 개인 문구)을 건드리지 않음
- 확신이 없으면 주석으로 표시: `<!-- TODO: verify this -->`
````

---

## #7 incident-postmortem

인시던트 타임라인을 **포스트모템 문서**로. 5 Why 분석 포함.

````markdown
---
name: incident-postmortem
version: 1.0.0
description: |
  인시던트 데이터(타임라인, 로그, Slack 대화)를 받아 blameless 포스트모템 문서를 한국어로 작성한다.
  요약 / 타임라인 / 영향 / 근본 원인 (5 Why) / 재발 방지 구조.

author: template
license: MIT
category: Security
tags: [incident, postmortem, blameless, korean]

triggers:
  keywords: [포스트모템, postmortem, 인시던트 리포트, 장애 보고서]

requires:
  tools: [file-read, file-write]

parameters:
  - name: incident_id
    type: string
    required: true
  - name: timeline_path
    type: path
    required: true
    description: "타임라인/로그가 있는 파일. Slack export, JSON 로그, 텍스트 OK"
  - name: impact_summary
    type: string
    required: true
    description: "영향 요약 한 문장"
  - name: severity
    type: enum
    values: [SEV1, SEV2, SEV3, SEV4]
    required: true
  - name: output_path
    type: path
    default: "./postmortems/{{incident_id}}.md"

safety:
  approval: auto
  side_effects: [local_write]
  reversible: true
---

# Incident Postmortem (Blameless)

## 목표
인시던트 `{{incident_id}}`에 대한 **책임 추궁 없는** 포스트모템을 작성한다.
목적은 학습이지 처벌이 아니다.

## 절차

1. **타임라인 파싱**
   - `timeline_path` 읽기
   - 타임스탬프 있는 이벤트 추출
   - UTC/로컬 시간 정규화 (KST로 통일)
   - 핵심 순간 식별:
     - 📡 감지 (Detection)
     - 🔍 초기 대응 (Response)
     - 🔧 완화 (Mitigation)
     - ✅ 복구 (Recovery)
     - 📝 사후 (Postmortem begin)

2. **영향 정량화**
   - 다운타임 지속 시간
   - 영향받은 사용자 수 (추정)
   - 실패한 요청 수
   - 금전적·평판적 영향 (알 수 있으면)

3. **근본 원인 분석 — 5 Why**
   
   표면 현상에서 시작해 5번 "왜"를 물음:
   ```
   1. 왜 서비스가 다운되었나?
      → 데이터베이스 연결 풀이 고갈됨
   
   2. 왜 고갈되었나?
      → 한 쿼리가 타임아웃 없이 매달려 풀을 점유
   
   3. 왜 타임아웃이 없었나?
      → DB 클라이언트 기본값 변경을 알아채지 못함
   
   4. 왜 알아채지 못했나?
      → 의존성 업그레이드 CHANGELOG를 확인하지 않음
   
   5. 왜 확인하지 않았나?
      → 메이저 버전이 아닌 마이너 업그레이드는 검토 생략 관행
   ```
   
   이 5단계가 **구조적 원인**을 드러냄.

4. **Contributing Factors**
   - 주 원인 외에도 사건을 악화시킨 요인
   - 모니터링 공백, 알림 지연, 롤백 절차 부재 등

5. **What Went Well**
   - **반드시 포함**. 좋았던 점을 인정하지 않으면 사기 저하.
   - 빠른 감지, 명확한 커뮤니케이션, 협업 등

6. **Action Items**
   - 구체적·담당자 지정·기한 있는 것만
   - 제거(Eliminate) > 완화(Mitigate) > 감지(Detect) 순 우선
   - "더 주의하기" 같은 **사람 책임** 액션 금지 — 시스템·프로세스로

7. **문서 구성**
   
   ```
   # Postmortem: {{incident_id}}
   
   **심각도**: {{severity}} | **상태**: Resolved
   **발생**: YYYY-MM-DD HH:MM KST
   **지속**: N분
   **작성자**: <이름>, <이름>
   
   ## 요약 (TL;DR)
   <3문장. 무엇이 / 얼마나 오래 / 근본 원인>
   
   ## 영향
   - **사용자**: {{impact_summary}}
   - **다운타임**: <기간>
   - **영향 범위**: <지역/서비스/기능>
   
   ## 타임라인 (KST)
   
   | 시간 | 이벤트 |
   |------|--------|
   | HH:MM | 📡 감지: <누가/어떻게> |
   | HH:MM | 🔍 대응 시작: <첫 액션> |
   | HH:MM | 🔧 완화: <무엇을 했는지> |
   | HH:MM | ✅ 복구: <확인 방법> |
   
   ## 근본 원인 (5 Why)
   <5단계 분석>
   
   **구조적 원인**: <마지막 "왜"가 가리키는 것>
   
   ## 기여 요인 (Contributing Factors)
   - <요인 1>
   - <요인 2>
   
   ## 잘 된 점 (What Went Well)
   - <긍정적 관찰>
   
   ## 개선할 점 (What Could Be Improved)
   - <프로세스 개선 여지>
   
   ## 액션 아이템
   
   | # | 내용 | 우선순위 | 담당 | 기한 |
   |---|------|---------|------|------|
   | 1 | <구체적 액션> | P0 | <이름> | YYYY-MM-DD |
   
   ## 교훈 (Lessons Learned)
   <조직·시스템 차원의 교훈 2–3개>
   
   ---
   
   *이 문서는 blameless 원칙을 따릅니다. 개인 과실이 아니라 시스템·프로세스의 문제로 다룹니다.*
   ```

## 실패 기준 · blameless 원칙
- **개인 이름으로 비난하지 않는다** — "X가 실수했다" ✗, "이 단계에서 실수가 발생하기 쉬운 구조" ✓
- "더 주의해야 했다" 같은 **인간 탓** 액션 금지
- 추측·정황을 "사실"로 쓰지 않는다 — "추정", "확인 필요" 명시
- 영향 과장·축소 금지 — 숫자는 측정값만
- 공개 게시 전 관련자 리뷰 필수 (문서에 체크리스트로)
````

---

## #8 blog-post-drafter

노트 조각·아이디어를 **블로그 포스트 초안**으로.

````markdown
---
name: blog-post-drafter
version: 1.0.0
description: |
  흩어진 노트, 아이디어, 코드 스니펫을 모아 기술 블로그 포스트 초안을 한국어 Markdown으로 작성한다.
  후킹 → 문제 제기 → 본문 → 실전 예시 → 마무리 구조.

author: template
license: MIT
category: Creative
tags: [blog, writing, korean, markdown]

triggers:
  keywords: [블로그 초안, 블로그 포스트, blog draft, 글 초안]

requires:
  tools: [file-read, file-write]

parameters:
  - name: notes_path
    type: path
    required: true
    description: "아이디어·노트가 있는 파일 또는 디렉토리"
  - name: topic
    type: string
    required: true
    description: "포스트 주제 한 문장"
  - name: target_audience
    type: enum
    values: [beginner, intermediate, senior, general]
    default: intermediate
  - name: length
    type: enum
    values: [short, medium, long]
    default: medium
    description: "short(~800단어), medium(~1500), long(~3000)"
  - name: style
    type: enum
    values: [explanatory, opinion, tutorial, story]
    default: explanatory
  - name: output_path
    type: path
    default: "./drafts/{{slug}}.md"

safety:
  approval: auto
  side_effects: [local_write]
  reversible: true
---

# Blog Post Drafter

## 목표
흩어진 노트를 구조화된 블로그 초안으로. **초안**일 뿐이며 사용자가 다듬는다는 전제.

## 절차

1. **노트 수집**
   - `notes_path`가 파일이면 직접 읽기
   - 디렉토리면 모든 .md/.txt 파일 병합
   - 코드 블록·이미지 레퍼런스 보존

2. **원재료 분류**
   - 🎯 **핵심 주장** — 이 글이 말하려는 것
   - 📊 **증거·데이터** — 숫자, 실험 결과, 인용
   - 💡 **통찰** — 저자의 관점·의견
   - 🔧 **실전 예시** — 코드, 스크린샷
   - ❓ **질문** — 남은 의문

3. **독자 수준 맞추기**
   - `beginner`: 전제 지식 최소, 용어 정의, 친숙한 비유
   - `intermediate`: 핵심 용어는 전제, 세부 설명
   - `senior`: 배경 간략, 트레이드오프 중심
   - `general`: 기술 세부 최소, 큰 그림·영향

4. **스타일별 구조**
   
   **explanatory** (설명형):
   ```
   1. 후킹: 독자가 공감할 만한 상황
   2. 문제 제기: 왜 이게 어려운가
   3. 핵심 아이디어
   4. 단계별 설명 + 예시
   5. 주의할 점
   6. 정리
   ```
   
   **opinion** (주장형):
   ```
   1. 강한 주장: "X는 Y다"
   2. 이유 1 + 증거
   3. 이유 2 + 증거
   4. 반론 예상 + 대응
   5. 결론: 독자가 해야 할 것
   ```
   
   **tutorial** (튜토리얼):
   ```
   1. 무엇을 만들 것인가 (최종 결과물 미리 보여주기)
   2. 사전 요구사항
   3. Step 1–N (각 단계별 코드 + 설명)
   4. 문제 해결
   5. 다음 단계
   ```
   
   **story** (스토리):
   ```
   1. 시작: 상황 설정
   2. 갈등: 마주친 문제
   3. 탐색: 시도한 것들
   4. 전환: 깨달음
   5. 결말: 교훈
   ```

5. **후킹 작성** — 가장 중요한 첫 문장
   - 통계 (예: "이 버그는 50만 사용자에게 영향을 줬다")
   - 반직관 (예: "더 많은 인덱스가 쿼리를 느리게 만든다")
   - 개인 경험 (예: "어제 3시간 동안 이 에러를 쫓았다")
   - 질문 (예: "왜 Docker 빌드가 느려질까?")

6. **길이 조절**
   - short: 1 핵심 아이디어, 1–2 예시
   - medium: 1–2 핵심, 3–4 예시, 깊이
   - long: 여러 관점, 광범위한 예시, 역사적 맥락

7. **마무리 섹션**
   - 📝 요약 (3문장)
   - 🔗 관련 리소스
   - 💬 독자 질문 유도 (opinion/explanatory인 경우)
   - 🏷 태그 제안

## 실패 기준
- 원본 노트에 없는 내용을 **지어내지 않는다** — 초안에서는 "[확인 필요]" 플레이스홀더
- 클릭베이트 제목 금지 — 내용과 일치해야 함
- "모두가 알다시피" 같은 게으른 전제 금지
- 초안임을 명시하는 주석 상단에: `<!-- DRAFT - review before publish -->`
- 개인 식별 정보, 내부 코드, 확인되지 않은 인용 금지
````

---

## #9 docs-consistency-check

문서 세트의 **용어·스타일 일관성**을 검증합니다.

````markdown
---
name: docs-consistency-check
version: 1.0.0
description: |
  문서 디렉토리를 스캔해 용어·스타일·포맷 일관성 이슈를 찾아 리포트로 생성한다.
  읽기 전용 검증 스킬 — 파일을 수정하지 않음.

author: template
license: MIT
category: Software Dev
tags: [docs, consistency, quality, validation]

triggers:
  keywords: [문서 일관성, docs check, 문서 검증, 용어 일관성]

requires:
  tools: [file-read, file-search, file-write]

parameters:
  - name: docs_path
    type: path
    default: "./docs"
  - name: glossary_path
    type: path
    required: false
    description: "용어 사전 파일 (없으면 본문에서 자동 추론)"
  - name: output_path
    type: path
    default: "./docs-consistency-report.md"
  - name: severity_threshold
    type: enum
    values: [info, warning, error]
    default: warning

safety:
  approval: auto
  side_effects: [local_write]
  reversible: true
---

# Docs Consistency Check

## 목표
`{{docs_path}}`의 모든 .md 파일을 읽기 전용으로 검사하여 일관성 이슈 리포트 생성.

## 절차

1. **파일 수집**
   - `file-search`로 .md 파일 목록
   - 빌드 산출물·캐시(`.vitepress/dist`) 제외

2. **용어 추출**
   - `glossary_path` 있으면 로드
   - 없으면: 각 파일에서 굵은체·대문자 시작 용어·반복 등장 용어 집계
   - 표기 변형 탐지: `Hermes`, `hermes`, `HERMES`, `허머스` 등

3. **이슈 카테고리별 검사**
   
   **용어 일관성**
   - 같은 개념을 서로 다른 이름으로 (예: `skill` vs `Skill` vs `스킬`)
   - 영어·한국어 혼용 (예: 한 섹션은 `learning loop`, 다른 섹션은 `학습 루프`)
   - 약어 vs 전체 표기 (예: `PR` vs `Pull Request`)
   
   **스타일**
   - 제목 케이스 불일치 (Title Case vs Sentence case)
   - 리스트 표기 혼용 (`-` vs `*` vs `+`)
   - 따옴표 혼용 (`"` vs `"..."`)
   - 들여쓰기 불일치
   - 빈 줄 사용 패턴
   
   **구조**
   - H1이 파일당 2개 이상
   - 헤딩 레벨 건너뜀 (H2 → H4)
   - 목차와 실제 헤딩 불일치
   - 내부 링크(`#anchor`) 깨짐
   - 상대 경로 링크(`./other.md`) 존재 여부 확인
   
   **코드 블록**
   - 언어 태그 없음 (```` ```  ```` vs ```` ```python ````)
   - 짝이 안 맞는 fence
   - 언어 이름 불일치 (`js` vs `javascript`)
   
   **메타**
   - Frontmatter 필드 누락
   - date 포맷 불일치
   - 영문 큰따옴표 vs 한글 큰따옴표

4. **심각도 분류**
   - **error** — 빌드가 깨지거나 링크가 안 됨
   - **warning** — 읽는 데 지장은 없지만 일관성 해침
   - **info** — 취향의 문제

5. **리포트 생성**
   
   ```
   # Docs Consistency Report
   
   _생성: YYYY-MM-DD HH:MM_
   _검사 대상: N개 파일_
   _총 이슈: X (에러 N, 경고 N, 정보 N)_
   
   ## 요약
   | 카테고리 | 개수 |
   |---------|------|
   | 용어 불일치 | N |
   | 스타일 | N |
   | 구조 | N |
   | 코드 블록 | N |
   
   ## 용어 불일치
   
   ### 'skill' vs 'Skill' vs '스킬'
   - `docs/overview.md:45` — "skill 생태계"
   - `docs/features.md:12` — "Skill 시스템"
   - `docs/guide.md:8` — "스킬 만들기"
   
   **제안**: '스킬'(한글)로 통일. 이유: README·사이드바가 한글 표기.
   
   ## 깨진 링크
   - `docs/guide.md:30` — `./old-page.md` (파일 없음)
   - `docs/api.md:78` — `#section-name` (해당 헤딩 없음)
   
   ## 헤딩 구조
   - `docs/overview.md` — H1 2개 (L1, L67)
   - `docs/features.md:45` — H2 다음 바로 H4 (H3 건너뜀)
   
   ---
   
   ## 수정 제안 요약
   1. 용어 사전을 `docs/glossary.md`로 작성
   2. 전체 파일에 대해 `hermes → 스킬`, `skill → 스킬` 일괄 치환
   3. 깨진 링크 10건 수정
   ```

6. **저장** — `{{output_path}}`

## 실패 기준
- **수정하지 않는다** — 읽기 전용. 수정은 사람이 리포트 보고 직접 결정
- 용어 선호를 강요하지 않는다 — "제안"으로만 제시
- 프라이빗 파일(drafts/, .git/) 검사 금지
- `severity_threshold` 미만은 리포트에서 제외
````

---

## #10 slide-outline-generator

발표 주제를 **슬라이드 아웃라인**으로.

````markdown
---
name: slide-outline-generator
version: 1.0.0
description: |
  발표 주제와 대략적인 메시지를 받아 슬라이드 아웃라인을 한국어 Markdown으로 생성한다.
  각 슬라이드의 제목·내용·발표 노트를 구조화.

author: template
license: MIT
category: Creative
tags: [slides, presentation, outline, korean]

triggers:
  keywords: [슬라이드, 발표 아웃라인, presentation outline, 프레젠테이션 초안]

requires:
  tools: [file-read, file-write]

parameters:
  - name: topic
    type: string
    required: true
  - name: duration_minutes
    type: integer
    default: 20
    description: "발표 시간. 슬라이드 수 자동 계산"
  - name: audience
    type: string
    required: true
    description: "청중 설명 한 문장 (예: '시니어 백엔드 개발자 30명')"
  - name: key_message
    type: string
    required: true
    description: "청중이 집에 가져갈 한 가지"
  - name: context_path
    type: path
    required: false
  - name: output_path
    type: path
    default: "./slides/{{slug}}-outline.md"

safety:
  approval: auto
  side_effects: [local_write]
  reversible: true
---

# Slide Outline Generator

## 목표
`{{duration_minutes}}`분짜리 발표의 슬라이드 아웃라인 생성.

## 절차

1. **슬라이드 수 추정**
   - 원칙: 분당 1–1.5 슬라이드
   - 20분 → 15–20 슬라이드
   - 60분 → 40–50 슬라이드
   - 첫 슬라이드 + 목차 + 마지막 슬라이드 + Q&A 고정

2. **발표 구조 (3막)**
   
   **1막: 후킹 (전체의 15%)**
   - 제목 슬라이드
   - "왜 이 이야기를 듣고 있는가" — 청중의 문제·관심
   - 목차 (선택)
   
   **2막: 본론 (전체의 70%)**
   - 핵심 메시지 1 (3–4 슬라이드)
   - 핵심 메시지 2 (3–4 슬라이드)
   - 핵심 메시지 3 (3–4 슬라이드)
   - 각 메시지 = 개념 + 예시 + 실천
   
   **3막: 마무리 (전체의 15%)**
   - 요약 슬라이드
   - `{{key_message}}` 강조 슬라이드
   - Call to Action (청중이 할 것)
   - Q&A / Thanks

3. **슬라이드 설계 원칙**
   - 한 슬라이드 = 한 메시지
   - 텍스트 6 x 6 규칙 (6줄 × 6단어)
   - 발표 노트에 상세 설명
   - 인용·숫자는 큰 글씨로

4. **각 슬라이드 포맷**
   
   ```
   ---
   ## Slide N: <제목>
   
   **내용** (슬라이드에 표시)
   - 불릿 1 (6단어 이내)
   - 불릿 2
   - 불릿 3
   
   **발표 노트** (말로 하는 것)
   이 슬라이드에서 전달할 핵심 이야기. 실제 말할 것처럼 1인칭으로.
   약 45초 분량. 구체적 예시나 통계를 언급.
   
   **시각 자료 제안**
   - 필요한 이미지/다이어그램/차트
   
   **타이밍**: 0:45 예상
   ---
   ```

5. **청중 맞춤**
   - 시니어: 트레이드오프·뉘앙스·반론 대비
   - 주니어: 배경 설명·기본 용어·친숙한 비유
   - 일반인: 기술 세부 최소·큰 그림
   - 임원: 비즈니스 임팩트·결정 요구·5분 핵심 요약 버전

6. **최종 산출물 상단**
   
   ```
   # 발표 아웃라인: {{topic}}
   
   **청중**: {{audience}}
   **시간**: {{duration_minutes}}분
   **핵심 메시지**: {{key_message}}
   **슬라이드 수**: N
   
   ## 발표 흐름
   1. 후킹 (M분) — <...>
   2. 본론 (M분) — <핵심 3가지>
   3. 마무리 (M분) — <call to action>
   
   ## 슬라이드 상세
   <각 슬라이드>
   
   ## 예상 질문 (Q&A 준비)
   - <청중이 물을 법한 것 5개>
   
   ## 시각 자료 목록
   - <필요한 이미지/다이어그램 요약>
   ```

## 실패 기준
- 슬라이드에 문장 단위 텍스트 덤핑 금지 (요약·불릿만)
- 내용 없는 "감사합니다" 슬라이드를 마지막에 자동 추가하지 않음
- 발표 노트를 슬라이드 내용으로 복붙하지 않음
- `key_message`가 최소 3번 반복되도록 (처음, 중간, 끝)
````

---

## #11 docs-translator-ko-en

한↔영 기술 문서 번역. **용어 사전**을 유지해 일관성 확보.

````markdown
---
name: docs-translator-ko-en
version: 1.0.0
description: |
  한국어 ↔ 영어 기술 문서 번역. 용어 사전(glossary)을 사용해 일관된 번역을 보장하고,
  코드 블록·URL·고유명사는 보존한다.

author: template
license: MIT
category: Translation
tags: [translation, korean, english, docs]

triggers:
  keywords: [문서 번역, 한영 번역, 영한 번역, doc translate]

requires:
  tools: [file-read, file-write]

parameters:
  - name: input_path
    type: path
    required: true
  - name: direction
    type: enum
    values: [ko-en, en-ko]
    required: true
  - name: glossary_path
    type: path
    default: "./.hermes/translation-glossary.yaml"
  - name: output_path
    type: path
    default: "{{input_path}}.translated.md"
  - name: tone
    type: enum
    values: [formal, casual, technical]
    default: technical

safety:
  approval: auto
  side_effects: [local_write]
  reversible: true
---

# Docs Translator (한↔영)

## 목표
`{{input_path}}`를 `{{direction}}` 방향으로 번역해 `{{output_path}}`에 저장.

## 절차

1. **용어 사전 로드**
   - `glossary_path`가 있으면 YAML 읽기:
     ```yaml
     ko_en:
       학습 루프: Learning Loop
       스킬: Skill
       에이전트: Agent
       프로바이더: Provider
     en_ko:
       Learning Loop: 학습 루프
       Skill: 스킬
     ```
   - 없으면 빈 사전으로 시작

2. **보존 대상 식별** — 번역하지 않을 것
   - 코드 블록 전체 (` ``` ` 사이)
   - 인라인 코드 (`` ` `` 사이)
   - URL·이메일
   - 제품명·회사명·사람 이름
   - frontmatter의 키 (값은 번역 대상일 수 있음)
   - 파일 경로·명령어·환경 변수

3. **번역 수행** — 단락 단위
   - 용어 사전에 있는 항목은 **정확히** 그대로 치환
   - 사전에 없는 새 용어 등장 시 제안 목록에 기록
   - 기술 문서 톤 유지 — 친근한 말체 금지, 명확·정확 우선

4. **특수 처리**
   
   **한→영 (ko-en)**:
   - 한글 괄호 `（）` → 영문 `()`
   - 「」→ `"..."`
   - 높임말 → 중립적 명령문/설명문
   - "~입니다" → 현재형
   - "해주세요" → imperative
   
   **영→한 (en-ko)**:
   - 수동태 → 능동태 우선
   - I/you 표현 → 한국어에서는 주어 생략
   - 관사(a, the) 제거
   - 복수형 → 단수로 (맥락에 따라)
   - `e.g.`, `i.e.` → `예:`, `즉:`

5. **마크다운 구조 보존**
   - 헤딩 레벨·리스트·테이블 구조 그대로
   - 내부 링크의 앵커(`#section-name`) 그대로 (링크는 번역해도 앵커는 원본)
   - 강조(`**`, `*`) 의미론적 위치 유지

6. **새 용어 제안**
   
   번역 후 용어 사전에 추가할 후보를 리포트:
   ```
   ## 번역 중 발견된 신규 용어 (사전 추가 후보)
   
   | ko | 제안 번역 | 위치 |
   |----|---------|------|
   | 프롬프트 캐싱 | Prompt Caching | section 3 |
   | 자격 증명 풀 | Credential Pool | section 5 |
   
   `glossary.yaml`에 추가하시겠습니까?
   ```

7. **검증**
   - 코드 블록 짝 맞음
   - 링크 깨지지 않음
   - 마크다운 구조 무결

## 실패 기준
- 용어 사전에 있는 번역을 **임의로 바꾸지 않는다**
- 코드·URL·명령어를 **절대 번역하지 않는다**
- 의미 불명한 부분은 "[원문: ...]"으로 표시하고 사람 검토 요청
- 줄 수가 크게 달라지면 (±30% 이상) 경고
````

---

## #12 user-story-writer

요구사항을 **유저 스토리 + 인수 기준(AC)**으로.

````markdown
---
name: user-story-writer
version: 1.0.0
description: |
  비즈니스 요구사항이나 기능 아이디어를 받아 Agile 유저 스토리 형식 (As-a/I-want/So-that)과
  인수 기준(Acceptance Criteria, Given-When-Then)으로 변환한다.

author: template
license: MIT
category: Productivity
tags: [agile, user-story, requirements, korean]

triggers:
  keywords: [유저 스토리, user story, 요구사항 정리, 인수 기준, AC 작성]

requires:
  tools: [file-read, file-write]

parameters:
  - name: input
    type: string
    required: true
    description: "요구사항 설명 (한 문장 또는 단락)"
  - name: input_path
    type: path
    required: false
    description: "장문의 요구사항이 있는 파일"
  - name: persona
    type: string
    required: false
    description: "사용자 역할 (지정 안 하면 본문에서 추론)"
  - name: output_path
    type: path
    default: "./user-stories/{{slug}}.md"

safety:
  approval: auto
  side_effects: [local_write]
  reversible: true
---

# User Story Writer

## 목표
비정형 요구사항을 Agile 유저 스토리 + Acceptance Criteria로 구조화.

## 절차

1. **요구사항 파싱**
   - `input` 또는 `input_path`에서 원본 로드
   - 핵심 요소 식별:
     - **Who**: 누가 쓰는가 (persona)
     - **What**: 무엇을 하고 싶은가 (행동)
     - **Why**: 왜 필요한가 (가치)

2. **persona 결정**
   - 파라미터로 받았으면 그대로
   - 아니면 본문에서 추론: "사용자", "관리자", "개발자" 등
   - 불명확하면 "end user"로 플레이스홀더

3. **스토리 작성** — INVEST 원칙 준수
   
   ```
   **유저 스토리**:
   
   As a <persona>,
   I want to <action/goal>,
   so that <benefit/value>.
   ```
   
   한국어 템플릿:
   ```
   **<persona>로서**,
   **<무엇을>** 할 수 있어야 한다,
   **<왜냐하면>** <가치>.
   ```

4. **스토리 분할** — 하나의 요구사항이 너무 크면 쪼갬
   - 1 스토리 = 1 팀이 1 스프린트에 완료 가능
   - "이 기능 전부"가 아니라 "첫 단계 / 완성 / 개선" 식으로
   - 최대 5개까지 자동 분할, 그 이상은 "Epic"으로 표시

5. **Acceptance Criteria (Given-When-Then)**
   
   각 스토리당 3–7개:
   ```
   **AC 1**: <시나리오 이름>
   - Given <전제 상태>
   - When <행동>
   - Then <기대 결과>
   
   **AC 2**: 엣지 케이스
   - Given ...
   - When ...
   - Then ...
   ```

6. **필수 엣지 케이스 카테고리**
   - 비어있는/누락된 입력
   - 권한 없는 접근
   - 네트워크 실패
   - 동시성 (여러 사용자 동시)
   - 경계값 (0, 1, 최대)

7. **기술 노트** (선택)
   - 성능 기준 (응답 시간, 처리량)
   - 보안 고려사항
   - 접근성 요구 (WCAG)
   - 국제화 필요 여부

8. **최종 문서 구성**
   
   ```
   # 유저 스토리: <제목>
   
   **작성일**: YYYY-MM-DD
   **persona**: <role>
   **우선순위**: P0 | P1 | P2
   **예상 스토리 포인트**: N
   
   ## 스토리
   <persona>로서, <what>할 수 있어야 한다, <why>.
   
   ## 배경 (Context)
   <이 스토리가 왜 지금 중요한가>
   
   ## Acceptance Criteria
   <AC 1–N, Given-When-Then>
   
   ## Out of Scope (비목표)
   <이 스토리에서 다루지 않는 것>
   
   ## 기술 노트
   - 성능: <기준>
   - 보안: <고려사항>
   - 접근성: <요구>
   
   ## 의존성
   - <다른 스토리/컴포넌트>
   
   ## 디자인·참고
   - <Figma 링크, 관련 문서>
   ```

## 실패 기준
- 모호한 persona ("사용자") 대신 **구체적 역할** 사용 ("결제 팀 운영자")
- "잘 작동해야 한다" 같은 측정 불가 AC 금지
- Given-When-Then을 뒤섞지 않음
- Out of Scope를 **반드시** 작성 — 범위 관리
- 추측한 수치는 "TBD"로 표시
````

---

## 한 번에 여러 스킬 설치

위 스킬들을 한 번에 가져다 쓰려면:

```bash
# 디렉토리 생성
mkdir -p ~/.hermes/skills

# 각 스킬별로 SKILL.md 생성
cd ~/.hermes/skills

for skill in pr-description-ko release-notes-ko meeting-notes-formatter \
             api-docs-from-code tech-spec-writer readme-updater \
             incident-postmortem blog-post-drafter docs-consistency-check \
             slide-outline-generator docs-translator-ko-en user-story-writer; do
  mkdir -p "$skill"
  echo "# $skill placeholder — 위 페이지에서 해당 SKILL.md 본문을 복사해 넣으세요" > "$skill/SKILL.md"
done

# 일괄 검증
hermes skills validate --all
```

## 조합 패턴

여러 스킬을 묶어 쓰는 **상위 스킬** 예시:

````markdown
---
name: release-documentation-flow
version: 1.0.0
description: "릴리스용 문서 세트 생성 — PR 설명 + 릴리스 노트 + README 업데이트 + 블로그 포스트"
category: Software Dev
parameters:
  - { name: version_label, type: string, required: true }
  - { name: from_tag, type: string, default: auto }
---

# Release Documentation Flow

1. `{{> release-notes-ko version_label=$version_label from_tag=$from_tag}}`
2. `{{> readme-updater since=$from_tag}}`
3. `{{> blog-post-drafter topic="{{version_label}} 릴리스 하이라이트" notes_path=./CHANGELOG.md style=explanatory}}`
4. 모든 결과물을 `./release-package/{{version_label}}/`로 모음
5. 요약 리포트 생성
````

---

## 다음 단계

이 12종을 개인 환경에 설치하고 2–3주 사용하세요. 본인 맥락에 맞게 다음과 같이 수정하면 됩니다:

- **톤·길이 기본값** 조정
- **용어 사전·템플릿**을 팀 규약으로
- **진행 단계**에 조직 고유의 체크리스트 추가
- 자주 쓰는 것부터 프로젝트 레포로 이동

---

::: tip 공유의 가치
이 예시집의 목적은 **여러분의 것으로 만들어 쓰는 것**입니다. 수정·개선한 버전을 팀에 공유하고, 나아가 agentskills.io에 게시하세요. Hermes 생태계의 첫 번째 한국어 스킬 번들의 주인이 될 수 있습니다.
:::

::: info 더 필요한 주제가 있다면
문서 작성 외에도 DevOps·코드 리뷰·리서치·디자인 등 분야별 예시집을 만들 계획입니다. 이 페이지의 피드백은 프로젝트 레포의 이슈로 남겨주세요.
:::
