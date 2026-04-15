# 스킬 시스템

<div class="badge-box">
  <span class="badge-red">643+ Skills</span>
  <span class="badge-teal">agentskills.io</span>
  <span class="badge-gold">Open Standard</span>
  <span class="badge-green">Learning Loop</span>
</div>

> 스킬은 **에이전트에게 '방법(how)'을 가르치는 재사용 가능한 절차적 지식 단위**입니다. 프롬프트는 한 번의 지시이고, 도구는 단일 기능이지만, 스킬은 여러 도구를 엮은 **워크플로우 + 맥락 + 진화하는 노하우**를 하나의 자산으로 묶습니다.

## 스킬이란 무엇인가

Hermes Agent의 스킬은 네 가지 요소가 결합된 **실행 가능한 지식 자산**입니다.

<dl class="kv">
  <dt>절차적 지식</dt><dd>작업을 수행하는 구체적인 단계(how-to)와 의사결정 분기</dd>
  <dt>도구 의존성</dt><dd>어떤 도구/MCP 서버/스크립트가 필요한지 선언</dd>
  <dt>매개변수 계약</dt><dd>입력 스키마, 기본값, 검증 규칙</dd>
  <dt>진화 이력</dt><dd>학습 루프가 누적한 개선 기록과 엣지 케이스</dd>
</dl>

::: info 스킬 vs 프롬프트 vs 도구
- **프롬프트**는 "이번 한 번 이렇게 해줘"라는 **일회성 지시**입니다.
- **도구(Tool)**는 `file-read`, `web-search` 같은 **원자적 기능 단위**입니다.
- **스킬(Skill)**은 여러 도구와 프롬프트 조각을 **하나의 재사용 가능한 절차**로 패키징한 것입니다.

"PR을 리뷰하고 피드백을 달아라"는 프롬프트지만, `github-pr-review` 스킬은 *체크아웃 → diff 분석 → 규칙 기반 리뷰 → 인라인 코멘트 작성 → 요약 보고*라는 **재사용 가능한 워크플로우**입니다.
:::

## 스킬의 실체 — 디스크 위에서는 무엇인가

말로만 들으면 추상적이므로, 실제로 설치된 Hermes 인스턴스의 파일시스템을 그대로 보여드립니다.

```bash
$ tree -L 2 ~/.hermes/skills/ | head -40
~/.hermes/skills/
├── .index.sqlite              # 카탈로그 인덱스 (name, desc, triggers, hash)
├── .lock                      # 설치/업데이트 동시성 락
├── .manifest.json             # 설치된 스킬 목록 + 해시 + 출처
├── _built-in -> /opt/hermes/skills   # 심볼릭 링크 (77개)
├── _optional/                 # 확장 번들 (45개)
├── claude-code/
│   ├── SKILL.md               (1.8 KB)
│   ├── skill.yaml             (412 B)
│   └── references/
│       └── cli_flags.md       (3.2 KB)
├── deploy-to-ecr/
│   ├── SKILL.md               (2.1 KB)
│   ├── prompts/
│   │   └── error_recovery.md  (1.4 KB)
│   ├── references/
│   │   ├── vpc_ecr_setup.md   (2.8 KB)
│   │   └── iam_policy.md      (1.1 KB)
│   └── tests/
│       └── test_happy_path.yaml
├── github-pr-review/
│   ├── SKILL.md               (1.6 KB)
│   ├── scripts/
│   │   └── diff_parse.py      (2.4 KB)
│   └── examples/
│       ├── tiny_pr.md
│       └── large_refactor.md
└── ... (총 643개)
```

<dl class="kv">
  <dt>.index.sqlite</dt><dd>L1 카탈로그의 원천. <code>name</code>, <code>description</code>, <code>triggers</code>, <code>sha256</code>가 컬럼으로 들어있고 agent가 매 턴 조회</dd>
  <dt>.manifest.json</dt><dd>설치 출처(agentskills.io / github / local)와 서명 검증 결과 저장. <code>hermes skills verify</code>가 이 파일을 대조</dd>
  <dt>_built-in → 심볼릭 링크</dt><dd>업그레이드해도 사용자 작성 스킬과 충돌 없음. <code>hermes update</code>는 이 링크가 가리키는 디렉토리만 교체</dd>
  <dt>.lock</dt><dd>동시에 두 세션이 <code>install</code>을 돌리면 파일 락으로 직렬화</dd>
</dl>

::: info 실측 크기 (2026-04 기준 643 스킬 풀 설치)
- 전체 디스크 사용량: **38 MB** (references 포함)
- `.index.sqlite` 크기: **1.2 MB**
- 평균 `SKILL.md` 크기: **1.9 KB** (중앙값), 최대 4.1 KB
- 로드 시간 (콜드 스타트): **~180 ms** (SSD, 643개 메타 읽기)
:::

스킬은 결국 **"잘 조직된 마크다운 + YAML + 가끔 스크립트"**가 디렉토리로 묶인 것입니다. 비밀은 포맷이 아니라 **로딩 전략**과 **학습 루프 연동**에 있습니다.

## 스킬 레지스트리

| 레지스트리 | 스킬 수 | 출처 | 설치 | 업데이트 경로 |
|-----------|---------|------|------|-----|
| **Built-in** | 77 | `hermes-agent/skills/` | 기본 포함 | `hermes update` |
| **Optional** | 45 | 공식 확장 번들 | `hermes skills install --optional` | `hermes skills update` |
| **Community** | 521 | agentskills.io 허브 | `hermes skills install <name>` | `hermes skills update <name>` |
| **User-local** | 무제한 | `~/.hermes/skills/` | 자동 생성 / 수동 작성 | 로컬 편집 |
| **Project-local** | 무제한 | `<proj>/.hermes/skills/` | 프로젝트 커밋 | git pull |
| **합계** | **643+** | | | |

프로젝트별 스킬(`<proj>/.hermes/skills/`)은 팀이 **레포에 커밋**하여 공유할 수 있습니다 — 동일 프로젝트에서 일하는 모든 팀원이 같은 스킬 세트를 쓰게 됩니다.

## 스킬 파일 구조

스킬은 **디렉토리 기반 번들**입니다. 한 스킬은 한 디렉토리이며, 최소 `SKILL.md` 하나만 있으면 유효합니다.

```
~/.hermes/skills/deploy-to-ecr/
├── SKILL.md                # (필수) 스킬 명세 + 본문 프롬프트
├── skill.yaml              # (선택) 구조화 메타데이터
├── prompts/                # (선택) 재사용 프롬프트 조각
│   ├── step1_analyze.md
│   ├── step2_build.md
│   └── error_recovery.md
├── scripts/                # (선택) RPC로 호출 가능한 유틸리티
│   ├── validate.py
│   └── tag_image.sh
├── examples/               # (선택) few-shot 예시 — 점진적 공개로 로드
│   ├── simple.md
│   └── with_vpc.md
├── references/             # (선택) 배경 문서 — 필요 시에만 로드
│   └── ecr_iam_policy.md
└── tests/                  # (선택) 스킬 회귀 테스트
    └── test_happy_path.yaml
```

::: tip 디렉토리 규약 (progressive disclosure)
`SKILL.md`는 항상 시스템 프롬프트에 요약본만 주입됩니다. `prompts/`, `examples/`, `references/`는 에이전트가 **필요하다고 판단할 때에만** 읽어들이는 lazy-load 경로입니다 — 컨텍스트 윈도우를 낭비하지 않고 방대한 스킬을 보유할 수 있는 핵심 메커니즘입니다.
:::

## SKILL.md 스펙

`SKILL.md`는 **YAML frontmatter + Markdown 본문**의 하이브리드입니다.

```markdown
---
name: deploy-to-ecr
version: 1.2.0
description: |
  Dockerfile을 분석하고 이미지를 빌드하여 AWS ECR에 푸시한다.
  VPC 전용 ECR, 다중 태그, 커스텀 빌드 args를 지원한다.

author: hermes-community
license: MIT
category: Software Dev
tags: [docker, aws, ecr, deployment, cicd]

# ---- 활성화 트리거 ----
triggers:
  keywords: [deploy, ecr, push image, docker publish]
  file_patterns: [Dockerfile, docker-compose.yml]
  intent: deployment

# ---- 도구/서버 의존성 ----
requires:
  tools:
    - code-execution
    - shell-execute
    - file-read
  mcp_servers: []
  binaries: [docker, aws]
  env_vars: [AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY]

# ---- 입력 계약 ----
parameters:
  - name: project_path
    type: path
    description: Dockerfile이 위치한 프로젝트 루트
    required: true
    validate: "must contain Dockerfile"

  - name: ecr_repo
    type: string
    description: ECR 리포지토리 URI (account.dkr.ecr.region.amazonaws.com/repo)
    required: true
    pattern: '^\d+\.dkr\.ecr\.[a-z0-9-]+\.amazonaws\.com/.+$'

  - name: tag
    type: string
    description: 이미지 태그
    default: latest

  - name: vpc_endpoint
    type: boolean
    description: VPC ECR 엔드포인트 사용 여부
    default: false

# ---- 점진적 공개 ----
progressive_disclosure:
  always_load: [SKILL.md]
  load_on_demand:
    - trigger: "vpc_endpoint == true"
      files: [references/vpc_ecr_setup.md]
    - trigger: "error contains 'denied'"
      files: [prompts/error_recovery.md, references/iam_policy.md]

# ---- 안전 정책 ----
safety:
  approval: required           # required | auto | off
  side_effects: [network, credentials, remote_write]
  reversible: false

# ---- 학습 루프 메타 ----
learning:
  usage_count: 47
  success_rate: 0.94
  last_refined: 2026-03-28
  refinements:
    - { date: 2026-02-10, change: "added VPC endpoint support" }
    - { date: 2026-03-28, change: "handle denied error with IAM fix suggestion" }
---

# Deploy to ECR

이 스킬은 Docker 이미지를 빌드하고 AWS ECR에 푸시하는 표준 절차를 수행합니다.

## 목표
`{{project_path}}`의 이미지를 `{{ecr_repo}}:{{tag}}`로 배포한다.

## 절차
1. **사전 검증** — Dockerfile 존재, `docker`·`aws` 바이너리, AWS 자격 증명 확인
2. **빌드** — `docker build --platform linux/amd64 -t {{ecr_repo}}:{{tag}} {{project_path}}`
3. **로그인** — `aws ecr get-login-password | docker login --username AWS --password-stdin ...`
4. **푸시** — `docker push {{ecr_repo}}:{{tag}}`
5. **검증** — `aws ecr describe-images`로 푸시 확인
6. **요약 보고** — 이미지 digest, 크기, 태그 보고

## 의사결정 분기
- `vpc_endpoint=true`이면 `references/vpc_ecr_setup.md`를 로드하여 VPC 엔드포인트 절차 사용
- `denied` 오류 발생 시 `prompts/error_recovery.md` 로드, IAM 정책 제안
- Dockerfile에 `FROM scratch`가 있으면 multi-arch 경고

## 실패 기준 (do-not)
- 자격 증명이 없으면 **절대** 대화형 `docker login` 시도하지 말 것
- `latest` 태그만 푸시하지 말고, 커밋 해시 태그도 함께 밀 것 (규약)
```

### frontmatter 필수 필드

| 필드 | 타입 | 역할 |
|------|------|------|
| `name` | string | 디렉토리명과 일치해야 함. 슬래시 명령으로 `/deploy-to-ecr` 호출 |
| `version` | semver | `hermes skills update`의 비교 기준 |
| `description` | string | 시스템 프롬프트 주입 — 에이전트가 "이 스킬이 내 문제에 맞는가" 판단 |
| `triggers` | object | 키워드·파일 패턴·의도 → 자동 활성화 |
| `requires` | object | 도구·바이너리·환경변수 의존성 — 미충족 시 설치 안내 |
| `parameters` | list | 입력 계약, 검증, 기본값 |
| `progressive_disclosure` | object | 지연 로드할 파일 규칙 |
| `safety` | object | 승인 레벨, 부작용 태깅, 가역성 |

## 점진적 공개 (Progressive Disclosure)

가장 중요하면서도 흔히 오해받는 개념입니다. 643개 스킬을 모두 시스템 프롬프트에 주입하면 컨텍스트가 터집니다. Hermes는 **3단계 로딩 전략**을 씁니다.

<div class="timeline">
  <div class="timeline-item">
    <strong>Level 1 · 카탈로그 인덱스</strong><br>
    모든 스킬의 <code>name</code> + <code>description</code>만 요약 인덱스로 주입. 평균 3–5KB. 에이전트가 <em>어떤 스킬이 존재하는지</em>만 인지.
  </div>
  <div class="timeline-item">
    <strong>Level 2 · SKILL.md 본문</strong><br>
    에이전트가 해당 스킬을 선택하면 그 스킬의 <code>SKILL.md</code> 전체를 로드. 절차·분기·매개변수가 시야에 들어옴.
  </div>
  <div class="timeline-item">
    <strong>Level 3 · 필요 리소스</strong><br>
    실행 중 조건이 충족되면 <code>references/</code>, <code>examples/</code>, <code>prompts/</code> 파일을 명시적으로 로드. 에러가 나면 <code>error_recovery.md</code>가 들어오는 식.
  </div>
</div>

이것이 **작은 컨텍스트로 거대한 지식을 다루는 비결**입니다. 스킬 수가 10배로 늘어도 baseline 주입량은 그대로입니다.

::: tip 스킬 작성 시 LOD를 염두에 둘 것
`SKILL.md` 본문이 2KB를 넘어가면 `references/`, `examples/`로 쪼개세요. 매번 실행되는 절차는 본문에, 가끔 필요한 배경 지식은 지연 로드 경로에.
:::

## 컨텍스트 경제학

Progressive Disclosure가 *왜* 중요한지 숫자로 봅시다. 643개 스킬을 모두 펼치면 약 **4.8 MB** 상당의 토큰이 필요하지만, 3단계 로딩은 실사용 상황에서 **1% 미만**만 주입합니다.

| 로딩 단계 | 스킬 수 | 평균 토큰 | 누적 컨텍스트 비중 |
|----------|---------|----------|-------------------|
| L1 · 카탈로그 인덱스 | 643 (전부) | ~12 k | 6% |
| L2 · 선택된 SKILL.md | 1–3 | ~3 k / 스킬 | +3–5% |
| L3 · references / examples | 0–2 | ~2 k / 파일 | +1–4% |
| **평균 턴 합계** | | **~20–35 k** | **10–18%** |

동일 작업을 "한 번에 다 주입" 방식으로 돌리면 **200 k 창이 초과**되어 시작조차 못합니다. 즉, 점진적 공개는 *최적화*가 아니라 **실행 가능성의 전제 조건**입니다.

::: info 관측된 절감 효과 (Nous 내부 벤치, 2026-Q1)
- 평균 per-turn 컨텍스트 사용량: **92 k → 28 k** (-69%)
- 스킬 선택 정확도 (top-1 hit): **0.87**
- 잘못된 스킬로 라우팅된 비율: **3.1%** (L1 인덱스 품질이 핵심 변수)
:::

매개변수 또한 컨텍스트 예산입니다. 긴 `description`은 L1 인덱스를 무겁게 만들므로 **한 문장(80자) + 동사 선행**으로 유지하는 것이 권장됩니다.

## 스킬 활성화 경로

스킬은 세 가지 방식으로 호출됩니다.

### 1. 슬래시 명령 (명시적)

```bash
/deploy-to-ecr project_path=. ecr_repo=123456789.dkr.ecr.ap-northeast-2.amazonaws.com/web tag=v1.4.2
```

명시적이고 예측 가능. CI 파이프라인이나 크론에서 권장.

### 2. 자연어 라우팅 (암묵적)

```
> "이 프로젝트 Docker 이미지를 ECR에 올려줘"
```

에이전트가 `triggers.keywords`와 `description`을 매칭하여 `deploy-to-ecr`을 선택. 선택 결과는 턴 로그에 기록되므로 추적 가능.

### 3. 스킬 체이닝 (합성)

다른 스킬의 본문에서 `{{> other-skill}}` 문법으로 참조. 아래는 `release-flow` 스킬이 여러 스킬을 엮는 예시입니다.

```markdown
## 절차
1. `{{> run-tests}}` 테스트 통과 확인
2. `{{> bump-version}}` CalVer 태그 생성
3. `{{> deploy-to-ecr tag=$version}}` 이미지 배포
4. `{{> notify-slack channel=#releases}}` 알림
```

체이닝은 **합성 가능성(composability)**이 스킬 시스템의 본질임을 보여줍니다. 작은 스킬을 조립해 상위 스킬을 만드세요.

### 고급 조합 패턴

| 패턴 | 언제 쓰는가 | 예시 |
|------|-------------|------|
| **Pipeline** | 직렬, 이전 출력이 다음 입력 | `lint → test → build → deploy` |
| **Fan-out / Fan-in** | 병렬 실행 후 결과 집계 | `scan-deps` + `scan-secrets` + `scan-license` → `security-report` |
| **Saga** | 각 단계에 보상(rollback) 스킬 | `create-db` → 실패 시 `drop-db`, `migrate` → 실패 시 `revert-migration` |
| **Guard** | 전제조건 검사 전용 스킬을 선행 | `ensure-clean-git` → `release-flow` |
| **Retry-with-refine** | 실패 출력을 LLM이 재해석해 파라미터를 조정하고 재실행 | `deploy-to-ecr` denied → IAM 힌트 반영해 재시도 |
| **Map** | 컬렉션을 순회하며 동일 스킬 적용 | PR 50개에 `code-review` 일괄 적용 |

Saga와 Guard 패턴은 `safety.reversible: false`인 스킬에서 특히 중요합니다 — 비가역 부작용 앞에는 **반드시** 가드 스킬을 두세요.

## 재사용성 패턴

좋은 스킬은 **한 프로젝트용**이 아니라 **한 부류의 문제용**입니다. 재사용성을 높이는 5가지 원칙:

### 1. 매개변수화 우선

하드코딩된 경로·URL·자격 증명은 **항상** 매개변수로 뽑으세요.

```yaml
# 나쁨 — 한 번 쓰고 버릴 스킬
description: |
  /home/alice/my-repo의 Dockerfile을 빌드한다

# 좋음 — 어떤 레포에도 쓸 수 있는 스킬
parameters:
  - { name: project_path, type: path, required: true }
```

### 2. 단일 책임, 작은 표면

한 스킬 = 한 동사. `deploy-to-ecr`은 배포만, `bump-version`은 버저닝만. **합성 가능**해야 더 많은 맥락에 붙습니다.

### 3. 조건부 로직은 분기로, 아닌 것은 별도 스킬로

`if vpc_endpoint` 정도는 같은 스킬의 분기로 처리하되, *AWS ECR*과 *GCP Artifact Registry*는 **별도 스킬**로 분리하세요. 분기가 3단계 이상이면 리팩터 신호입니다.

### 4. 실패 경로를 문서화

성공 경로만 쓰지 말고 **실패 기준과 복구 절차**를 `error_recovery.md`에 넣으세요. 학습 루프가 여기 쌓는 경험이 진짜 가치입니다.

### 5. 테스트를 동봉

`tests/test_happy_path.yaml`에 기대 출력과 부작용을 적어 두면, `hermes skills test <name>`으로 회귀 검증이 가능합니다. 팀 공유 스킬은 필수.

```yaml
# tests/test_happy_path.yaml
name: deploy-to-ecr happy path
given:
  params:
    project_path: ./fixtures/sample-dockerfile
    ecr_repo: 111.dkr.ecr.us-east-1.amazonaws.com/test
    tag: ci
  mocks:
    - { cmd: "docker build*", exit: 0 }
    - { cmd: "aws ecr get-login-password*", exit: 0, stdout: "token" }
    - { cmd: "docker push*", exit: 0 }
expect:
  summary_contains: ["pushed", "ci"]
  side_effects: [network, remote_write]
```

## 스킬 생명주기

```
 초안          사용           성숙            공유            유지보수
  │             │              │               │               │
  │             │              │               │               │
  ▼             ▼              ▼               ▼               ▼
┌─────┐    ┌────────┐    ┌──────────┐    ┌─────────┐    ┌─────────┐
│Auto │───▶│  사용  │───▶│ 리파인먼트│───▶│agentskills│───▶│ 커뮤니티│
│생성 │    │  추적  │    │  누적    │    │    .io   │    │  피드백│
└─────┘    └────────┘    └──────────┘    └─────────┘    └─────────┘
   │           │               │              │              │
   └───────────┴───────────────┴──────────────┴──────────────┘
                           학습 루프 피드백
```

<dl class="kv">
  <dt>초안 (Draft)</dt><dd>에이전트가 자율 생성 또는 사용자가 템플릿에서 시작</dd>
  <dt>사용 (Use)</dt><dd><code>usage_count</code>, <code>success_rate</code>를 추적. 실패 로그는 다음 단계 연료</dd>
  <dt>리파인먼트 (Refine)</dt><dd>새 엣지 케이스를 <code>refinements</code>에 기록, 본문과 references 업데이트</dd>
  <dt>공유 (Publish)</dt><dd><code>hermes skills publish</code>로 agentskills.io에 업로드, SemVer 증가</dd>
  <dt>유지보수 (Maintain)</dt><dd>커뮤니티 이슈, 보안 패치, 도구 API 변경에 대응</dd>
</dl>

## CLI 명령어

```bash
# 목록 & 탐색
hermes skills list                     # 로컬 설치된 스킬
hermes skills list --remote            # agentskills.io 검색
hermes skills search "kubernetes"      # 키워드 검색
hermes skills info deploy-to-ecr       # 스킬 상세
hermes skills show deploy-to-ecr --file SKILL.md

# 설치 & 업데이트
hermes skills install <name>           # agentskills.io에서
hermes skills install github:user/repo # GitHub에서 직접
hermes skills install ./local-skill    # 로컬 디렉토리에서
hermes skills update <name>
hermes skills update --all
hermes skills remove <name>

# 작성 & 검증
hermes skills new my-skill             # 템플릿 생성
hermes skills validate ./my-skill      # SKILL.md 스펙 검증
hermes skills test my-skill            # tests/ 디렉토리 실행
hermes skills lint my-skill            # 스타일/누락 필드 검사

# 실행 & 로그
hermes skills run deploy-to-ecr --dry-run
hermes skills run deploy-to-ecr project_path=. tag=v1.0
hermes skills log deploy-to-ecr        # 최근 실행 로그

# 공유
hermes skills publish my-skill         # agentskills.io 업로드
hermes skills unpublish my-skill --version 1.0.0
```

## 스킬 관리 심화

설치·업데이트만으로 끝나지 않습니다. 643개 스킬을 **여러 사람·여러 프로젝트**에서 쓸 때 터지는 실무 이슈를 관리하는 장치가 필요합니다.

### 우선순위 & 네임스페이스

같은 이름이 여러 레지스트리에 있으면 다음 순서로 해결합니다.

```
<project>/.hermes/skills/<name>     ← 1순위 (팀 커밋)
~/.hermes/skills/<name>              ← 2순위 (개인)
_optional/<name>                     ← 3순위 (공식 번들)
_built-in/<name>                     ← 4순위 (내장)
```

동일 이름으로 덮어쓰면 하위 레지스트리는 **숨김 처리**되고, `hermes skills list --shadowed`로만 보입니다. 네임스페이스 충돌을 피하고 싶다면 `acme/deploy-to-ecr` 처럼 **조직 프리픽스**를 권장.

### 버전 & 의존성 해결

```yaml
# .hermes/skills-lock.yaml — 재현 가능한 잠금 파일
skills:
  deploy-to-ecr:
    version: 1.2.0
    sha256: 8f2a...c41
    source: agentskills.io
    requires:
      skills: { bump-version: ">=0.4,<1.0" }
      binaries: { docker: ">=24", aws: ">=2.15" }
  release-flow:
    version: 1.8.0
    sha256: a11b...9de
    requires:
      skills: { deploy-to-ecr: "^1.2", run-tests: "*" }
```

- `hermes skills lock` — 현재 설치를 잠금 파일로 고정
- `hermes skills sync` — 잠금 파일대로 재현 (CI/온보딩)
- `hermes skills doctor` — 누락·버전 충돌·순환 의존 진단

SAT 기반 해결기가 의존성을 풀어주되, **맞물리는 메이저 충돌**이 있으면 멈추고 사용자 선택을 요청합니다.

### 캐시 & 무결성

```
~/.hermes/cache/skills/
├── agentskills.io/
│   ├── deploy-to-ecr-1.2.0.tar.gz
│   └── deploy-to-ecr-1.2.0.tar.gz.sig    # ed25519 서명
└── github.com/user/repo@a1b2c3/
```

설치는 캐시 → 서명 검증 → 대상 디렉토리로 원자적 rename. 서명 검증 실패는 설치 거부.

### 동기화 전략 (팀)

| 방식 | 경로 | 장점 | 단점 |
|------|------|------|------|
| **git 커밋** | `<proj>/.hermes/skills/` | 코드 리뷰·히스토리 | 개인 스킬과 섞기 어려움 |
| **lock 파일** | `.hermes/skills-lock.yaml` | 버전 고정 재현 | 레지스트리 의존 |
| **내부 레지스트리** | `hermes skills publish --registry internal` | 중앙 통제·감사 | 운영 비용 |
| **Overlay** | `HERMES_SKILLS_PATH=/shared/nfs:~/.hermes/skills` | 팀·개인 분리 유지 | 환경 변수 관리 |

가장 흔한 조합: **내부 레지스트리 + lock 파일 + 프로젝트 커밋 overlay**.

### 마이그레이션 & 폐기

```bash
hermes skills deprecate my-old-skill --replace-with new-skill --sunset 2026-06-01
```

`deprecate` 하면 인덱스에서 제외되지 않고, 라우팅 후보가 될 때 **경고와 대체 안내**를 띄웁니다. 학습 루프도 새 스킬 쪽으로 리파인먼트를 축적하도록 전환.

버전 마이그레이션은 `migrations/` 디렉토리에 적습니다.

```
deploy-to-ecr/migrations/
├── 1.0_to_1.1.md     # 매개변수 이름 변경 안내
└── 1.1_to_1.2.py     # lock 파일을 자동 갱신하는 스크립트
```

### 멀티 테넌시

단일 머신에 여러 Hermes 인스턴스를 쓰는 경우(예: 사내 A/B 팀):

```bash
HERMES_HOME=/var/hermes/team-a  hermes skills install foo
HERMES_HOME=/var/hermes/team-b  hermes skills install bar
```

`HERMES_HOME`만 바꾸면 스킬 세트·인덱스·감사 로그가 완전히 격리됩니다. 컨테이너에 태워 CI에 주입하는 표준 패턴.

## 디버깅 & 관찰성

스킬이 예상대로 동작하지 않을 때 확인할 **5가지 추적 지점**.

### 1. 활성화 추적 — 왜 이 스킬이 선택되었나

```bash
hermes skills why --last                 # 가장 최근 턴의 라우팅 근거
hermes skills why --turn 42              # 특정 턴 ID
```

```text
turn #42  intent="deploy docker image"
  matched triggers:
    - keywords: [deploy, docker] → weight 0.78
    - description similarity     → 0.83 (top-1)
  candidates considered: 7
  chosen: deploy-to-ecr@1.2.0
  rejected: docker-compose-up (lower intent match)
```

### 2. 실행 트레이스 — 어떤 도구가 어떤 순서로 호출됐나

```bash
hermes skills trace deploy-to-ecr --last --format tree
```

각 tool 호출의 **argv, 지연시간, exit code, stderr 요약**이 트리 형태로 출력됩니다. `--format otlp`로 OpenTelemetry 형식 export도 가능.

### 3. 메트릭 대시보드

스킬별 SLI가 `~/.hermes/metrics/skills.sqlite`에 적재됩니다.

| 메트릭 | 용도 |
|--------|------|
| `invocations_total` | 호출 빈도 |
| `success_rate_7d` | 7일 이동 성공률 (학습 루프 리파인 트리거) |
| `p95_latency_ms` | 느려지는 스킬 색출 |
| `parameter_miss_rate` | 매개변수 계약 결함 신호 |
| `context_tokens_mean` | 컨텍스트 비용 추적 |

```bash
hermes skills metrics deploy-to-ecr --since 30d
```

### 4. dry-run과 레코드-리플레이

```bash
hermes skills run deploy-to-ecr --dry-run          # 부작용 억제, 계획만 출력
hermes skills run deploy-to-ecr --record run.json  # 트라젝토리 저장
hermes skills replay run.json                       # 동일 입력/상태로 재현
```

레코드-리플레이는 **비결정성 디버깅**의 핵심입니다. 실패 재현이 안 되면 근본 원인을 못 찾습니다.

### 5. 린트·스키마 검증

```bash
hermes skills validate ./my-skill --strict
hermes skills lint ./my-skill
```

`--strict`는 `parameters`의 정규식, `safety.side_effects`의 화이트리스트, `triggers`의 중복/충돌까지 검사합니다. CI에서 PR 게이트로 거는 것을 권장.

## 보안·거버넌스 모델

스킬은 *실행 가능한 코드*이므로 최소 3축의 통제가 필요합니다.

### 승인 단계 (safety.approval)

| 레벨 | 의미 | 적합한 스킬 예시 |
|------|------|-----------------|
| `off` | 승인 없이 자동 실행 | 읽기 전용, 로컬 계산 |
| `auto` | 정책 엔진이 자동 판단 | 사전 승인된 레포·리전 내 배포 |
| `required` | 매 실행 사용자 확인 | 프로덕션 배포, 삭제, 결제 |
| `required-2fa` | 2인 승인 또는 OTP | 금융·인프라 파괴 작업 |

### 실행 샌드박스

```yaml
safety:
  sandbox: firejail      # none | firejail | docker | gvisor
  network: restricted    # none | restricted(allowlist) | full
  filesystem:
    read: [./, ~/.hermes/cache]
    write: [./build, /tmp]
  timeout_s: 600
  mem_mb: 2048
```

비가역 부작용(`side_effects: [remote_write, credentials, destroy]`)은 **자동 태깅**되어 `required` 이상 승인을 강제합니다.

### 감사 로그

모든 스킬 실행은 `~/.hermes/audit/` 아래에 불변(append-only) 로그로 쌓입니다.

```
{ts, user, skill, version, params_hash, sbom_digest, outcome, side_effects, approver}
```

SBOM 다이제스트는 **공급망 무결성**용입니다 — 서명된 스킬 번들의 해시와 일치하지 않으면 실행이 차단됩니다.

### 정책 엔진 (Rego/OPA)

```rego
package hermes.skills

deny[msg] {
  input.skill.name == "deploy-to-ecr"
  not startswith(input.params.ecr_repo, "123456789.dkr.ecr.")
  msg := "승인되지 않은 AWS 계정"
}
```

조직은 스킬 실행을 **코드로** 통제할 수 있습니다 — 수백 팀원이 쓰는 스킬을 수동 리뷰 없이 안전하게 운영하는 핵심.

## 팀 거버넌스

```
제안 → 리뷰 → 승인 → 게시 → 관측 → 폐기
  │       │       │       │       │       │
  ▼       ▼       ▼       ▼       ▼       ▼
draft   2인    CODEOWNERS  internal  metrics  deprecate
 PR    리뷰    승인 필수    registry  SLO 미달  → EOL
```

내부 레지스트리(`hermes skills publish --registry internal.company.com`)와 CODEOWNERS를 연동하면 **"누가 이 스킬을 바꿀 수 있는가"**를 git 규칙으로 강제할 수 있습니다.

## 주요 내장 스킬 (77개 중 선별)

| 스킬 | 카테고리 | 설명 |
|------|---------|------|
| `claude-code` | AI Agents | Anthropic CLI 에이전트에 하위 작업 위임 |
| `github-pr-review` | GitHub | PR 체크아웃·리뷰·인라인 코멘트 |
| `github-issue-triage` | GitHub | 이슈 자동 분류·라벨링·담당자 제안 |
| `release-flow` | Software Dev | 테스트→태그→배포→릴리스 노트 자동화 |
| `code-review` | Software Dev | 규칙 기반 + LLM 리뷰 혼합 |
| `docker-deploy` | Software Dev | 멀티 레지스트리 배포 |
| `serving-llms-vllm` | MLOps | vLLM 서버 프로비저닝 |
| `model-eval-harness` | MLOps | 벤치마크 자동 실행 |
| `research-paper-writing` | Research | 초록→섹션→참고문헌 파이프라인 |
| `literature-survey` | Research | 키워드→arXiv→요약→클러스터링 |
| `data-analysis` | Research | CSV/Parquet EDA 자동화 |
| `web-scraping` | Other | robots.txt 준수 크롤링 |
| `security-audit` | Security | 의존성 CVE 스캔 + 보고서 |
| `copywriting-ads` | Copywriting | 카피 A/B 후보 생성 |

## 실제 내장 스킬 해부 — 3선

선별 표는 이름뿐이라 감이 잘 안 옵니다. 실제 내장 스킬 3개의 **진짜 SKILL.md 발췌**를 봅시다.

### 예시 1 — `github-pr-review`

```yaml
---
name: github-pr-review
version: 2.4.1
description: |
  GitHub PR을 체크아웃하고 diff·변경 파일·CI 상태를 분석하여
  인라인 코멘트와 요약 리뷰를 작성한다.
category: GitHub
tags: [github, code-review, pr, llm]

triggers:
  keywords: [review pr, pr review, 리뷰해줘, PR 코멘트]
  patterns: ["https://github.com/*/pull/*"]

requires:
  tools: [shell-execute, file-read, github-api]
  binaries: [gh, git]
  env_vars: [GITHUB_TOKEN]

parameters:
  - { name: pr_url, type: string, required: true, pattern: "^https://github.com/.+/pull/\\d+$" }
  - { name: focus, type: enum, values: [security, performance, style, all], default: all }
  - { name: max_files, type: int, default: 30 }

safety:
  approval: auto
  side_effects: [network, remote_write]
  reversible: true          # 코멘트는 삭제 가능

learning:
  usage_count: 1842
  success_rate: 0.91
  refinements:
    - { date: 2026-01-12, change: "binary 파일 diff 스킵" }
    - { date: 2026-03-03, change: "CODEOWNERS 교차 체크 추가" }
---

# GitHub PR Review

## 절차
1. `gh pr checkout {{pr_url}}` — 로컬 체크아웃
2. `gh pr view --json files,additions,deletions,checks` — 메타 수집
3. 변경 파일이 `max_files` 초과 시 요약 리뷰만 수행 (인라인 생략)
4. 파일별 AST 기반 변경 분석 → focus에 따른 관점별 코멘트 생성
5. `gh pr review --comment` 로 제출, 요약은 본문 리뷰로 게시

## 의사결정
- `focus=security`: scripts/security_patterns.py 로드
- CI 실패 검출 시: `references/ci_debug.md` 로드 후 실패 원인 언급
```

실제 스킬은 이 아래에 **스크립트(`scripts/diff_parse.py`)**, **참고문서 2개**, **예시 2개**가 묶여 있고 총 **8.4 KB**를 차지합니다.

### 예시 2 — `release-flow` (합성 스킬)

```yaml
---
name: release-flow
version: 1.8.0
description: |
  릴리스 게이트: 테스트 → 태그 → 이미지 빌드·배포 → 릴리스 노트 →
  Slack 알림을 하나의 스킬로 조립. 실패 시 이전 단계 롤백.
category: Software Dev

triggers:
  keywords: [release, ship it, 배포해줘]

requires:
  skills: [run-tests, bump-version, deploy-to-ecr, release-notes-ko, notify-slack]

parameters:
  - { name: channel, type: string, default: "#releases" }
  - { name: env, type: enum, values: [staging, prod], required: true }

safety:
  approval: required        # prod 배포 승인 강제
  side_effects: [network, remote_write, notifications]
  reversible: false         # 릴리스는 비가역 → Saga 패턴

policy:
  - when: "env == 'prod'"
    require: "2-person-approval"
---

# Release Flow

## 절차 (Saga)
1. `{{> run-tests strict=true}}`                     # 실패 시 중단
2. `{{> bump-version scheme=calver}}`
3. `{{> deploy-to-ecr tag=$version env={{env}}}}`    # 실패 시 → rollback-version
4. `{{> release-notes-ko from=$prev_tag to=$version}}`
5. `{{> notify-slack channel={{channel}} template=release}}`

## 보상(rollback) 단계
- 3번 실패: git tag 삭제, ECR 이미지 untag
- 4번 실패: 릴리스 노트 draft로 유지 (자동 게시 안 함)
```

**핵심**: `release-flow`는 *자기 도구를 거의 호출하지 않습니다*. 다른 스킬을 엮는 **오케스트레이터**입니다. `requires.skills`가 선언형 의존성.

### 예시 3 — `security-audit` (출력 스킬)

```yaml
---
name: security-audit
version: 3.1.2
description: |
  의존성 CVE 스캔, 시크릿 노출 탐지, Dockerfile 린트를 병렬 실행하여
  조직 표준 보고서(Markdown + SARIF)를 생성한다.
category: Security

triggers:
  keywords: [security audit, 보안 감사, vuln scan]
  file_patterns: [package-lock.json, poetry.lock, Dockerfile, "*.tf"]

requires:
  tools: [shell-execute, file-read]
  binaries: [trivy, gitleaks, hadolint]

parameters:
  - { name: scope, type: path, default: "." }
  - { name: fail_on, type: enum, values: [critical, high, medium, none], default: high }
  - { name: format, type: enum, values: [md, sarif, both], default: both }

safety:
  approval: off           # 읽기 전용, 외부 전송 없음
  side_effects: [local_read]
  reversible: true
  network: none           # 네트워크 차단 샌드박스
---

# Security Audit

## 절차 (Fan-out / Fan-in)
병렬 실행:
- A. `trivy fs --severity CRITICAL,HIGH,MEDIUM {{scope}}`
- B. `gitleaks detect --source {{scope}} --report-format sarif`
- C. `hadolint $(find {{scope}} -name Dockerfile)`

집계:
- SARIF 병합 → `reports/security.sarif`
- 사람용 요약 → `reports/SECURITY.md` (심각도별 상위 10개, 재현 명령, 수정 힌트)
- `fail_on` 레벨 이상 발견 시 exit code 1
```

이 3개만 봐도 **스킬 = 단일 워크플로(Review) / 오케스트레이터(Release) / 병렬 집계(Audit)** 세 가지 원형을 볼 수 있습니다. 나머지 640여 개는 대체로 이 세 형태의 변주입니다.

## 16개 카테고리 체계

agentskills.io의 표준 분류는 다음과 같습니다.

| 카테고리 | 예시 스킬 |
|---------|----------|
| **Software Dev** | 배포, 빌드, 리팩터링, 디버깅 |
| **MLOps** | 모델 학습·배포·모니터링·eval |
| **Creative** | 스토리, 디자인 브리프, 아이디어 |
| **Research** | 논문, 데이터 분석, 문헌 조사 |
| **Translation** | 다국어 번역, 로컬라이제이션 |
| **Productivity** | 업무 자동화, 일정, 요약 |
| **Gaming** | 게임 개발, 봇, 시나리오 |
| **Social Media** | 소셜 관리, 스케줄링 |
| **Health** | 건강 데이터 분석, 운동 계획 |
| **AI Agents** | 에이전트 자체 개발·오케스트레이션 |
| **GitHub** | PR·이슈·릴리스 워크플로 |
| **Media** | 오디오·영상·이미지 처리 |
| **Security** | 감사, 퍼징, 취약점 분석 |
| **Apple** | Apple 생태계 통합 (Shortcuts 등) |
| **Copywriting** | 마케팅 카피, 헤드라인 |
| **Other** | 분류 외 |

## 스킬 자동 생성 (Learning Loop 연동)

에이전트가 복잡한 작업을 마치면 다음 과정이 비동기로 돌아갑니다.

1. **트라젝토리 추출** — 해당 작업의 도구 호출 시퀀스, 매개변수, 의사결정을 수집
2. **재사용 가치 평가** — *새로움*, *반복 가능성*, *부작용 안전성* 3축 점수
3. **스킬 초안화** — LLM이 frontmatter와 절차 본문을 생성
4. **사용자 리뷰(선택)** — `auto_persist_skills: prompt` 설정 시 에이전트가 확인
5. **저장 & 인덱싱** — `~/.hermes/skills/<name>/`에 기록, 카탈로그 인덱스 재빌드

```yaml
# ~/.hermes/config.yaml
skills:
  auto_create: true                 # 학습 루프 자동 생성 활성화
  auto_persist_skills: prompt       # prompt | auto | off
  min_novelty_score: 0.6            # 0–1, 낮을수록 자주 생성
  max_user_skills: 500              # 로컬 상한
  learning:
    refine_on_failure: true         # 실패 시 스킬 업데이트
    track_usage: true
```

## 안티패턴 (피해야 할 것)

::: warning 하지 말 것
- **거대한 메가 스킬** — 배포·테스트·알림을 하나에 몰아넣지 마세요. 합성 가능성 파괴
- **비결정적 텍스트만 있는 스킬** — 도구 호출 없이 "알아서 해줘"식 본문은 프롬프트지 스킬이 아닙니다
- **자격 증명 하드코딩** — 항상 `env_vars` 선언과 런타임 치환
- **문서 없는 실패 모드** — `error_recovery.md`가 없으면 같은 실수를 반복
- **버전 고정 없는 의존성** — MCP 서버나 바이너리 버전을 명시하지 않으면 재현 불가
- **테스트 없는 공유** — `tests/`가 없는 스킬을 `publish`하지 말 것
:::

## 타 에이전트 플랫폼과의 비교

| 축 | Hermes Skill | Claude Code Skill | OpenAI GPTs | LangChain Agent Tool |
|----|--------------|-------------------|-------------|----------------------|
| 저장 단위 | 디렉토리 번들 (SKILL.md + assets) | 디렉토리 + SKILL.md | 프롬프트 + actions JSON | Python 함수 데코레이터 |
| 점진적 공개 | ✅ 3단계 LOD | ✅ 2단계 (frontmatter → body) | ❌ 전체 주입 | ❌ 사용자 구현 |
| 자동 학습 | ✅ 학습 루프가 리파인 | 제한적 (memory tool 수동) | ❌ | ❌ |
| 매개변수 계약 | YAML 스키마 + 정규식 검증 | frontmatter 자유형 | OpenAPI 스펙 | Pydantic |
| 오픈 표준 | ✅ agentskills.io | Anthropic 전용 | OpenAI 전용 | 벤더 중립 코드 |
| 샌드박스 | ✅ 내장 (firejail/docker) | MCP 서버 수준 | OpenAI 측에서 | 사용자 구현 |
| 감사 로그 | ✅ append-only | ✅ hooks 기반 | ❌ | ❌ |
| 공유 허브 | agentskills.io (643+) | 커뮤니티 리포지토리 | GPT Store | LangChain Hub |

Hermes가 차별화되는 지점은 **"스킬이 자율적으로 진화한다"**는 부분입니다 — 다른 플랫폼이 스킬을 *정적 자산*으로 다룬다면, Hermes는 **학습 루프의 출력물**로 다룹니다.

## agentskills.io 오픈 표준

스킬 포맷은 벤더 중립 오픈 표준입니다. 다른 호환 에이전트도 동일 스킬을 로드할 수 있습니다.

- **SemVer 버저닝** — `1.2.0` → 메이저 브레이킹, 마이너 기능, 패치 수정
- **카테고리 분류** — 16개 표준 카테고리로 검색성 확보
- **의존성 선언** — `requires` 필드로 다른 스킬·도구·바이너리 명시
- **서명(옵션)** — 게시자 공개키로 스킬 번들 서명
- **라이선스 메타** — MIT, Apache-2.0, CC-BY-SA 등 선언 필수

표준 스펙은 [agentskills.io/spec](https://agentskills.io)에서 확인할 수 있으며, 호환 에이전트 간 **상호 운용성**을 보장합니다.

---

## 공식 문서 기반 실증 자료 {#official-docs}

<div class="badge-box">
  <span class="badge-red">Authoritative</span>
  <span class="badge-teal">Verbatim Quotes</span>
  <span class="badge-gold">EN + KO</span>
</div>

> 이 섹션부터는 [hermes-agent.nousresearch.com/docs](https://hermes-agent.nousresearch.com/docs)와 [NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent) 레포에서 직접 수집한 **원문 기반 자료**입니다. 영문 원문과 한글 번역을 나란히 싣습니다.

### 실제 규모와 레지스트리 구성

공식 Skills Hub 페이지([/docs/skills](https://hermes-agent.nousresearch.com/docs/skills))가 고지하는 실측 수치:

| 항목 | 수 |
|------|-----|
| Built-in (내장) | **78** |
| Optional (공식 확장) | **47** |
| Community (커뮤니티) | **521** |
| **합계** | **646 skills** |
| Categories | **16** |
| Registries | **4** (Built-in · Optional · Anthropic · LobeHub) |

### 스킬 검색·로딩 원리 — Progressive Disclosure (Level 0/1/2)

공식 User Guide([/docs/user-guide/features/skills](https://hermes-agent.nousresearch.com/docs/user-guide/features/skills))가 정의하는 **3단계 로딩**입니다. 이것이 Hermes가 646개 스킬을 컨텍스트 터뜨리지 않고 다루는 핵심 기법입니다.

**원문 (EN)**
> "Skills function as on-demand knowledge documents the agent can load when needed. They follow a progressive disclosure pattern designed to minimize token consumption."
>
> - **Level 0**: `skills_list()` returns metadata (~3k tokens): name, description, category
> - **Level 1**: `skill_view(name)` loads full content and metadata
> - **Level 2**: `skill_view(name, path)` retrieves specific reference files
>
> "The agent only loads the full skill content when it actually needs it."

**한글 번역**
> "스킬은 에이전트가 필요할 때 로드할 수 있는 **온디맨드 지식 문서**로 동작합니다. 토큰 소비를 최소화하도록 설계된 **점진적 공개(progressive disclosure)** 패턴을 따릅니다."
>
> - **Level 0**: `skills_list()` — 메타데이터만 반환 (약 3k 토큰: 이름·설명·카테고리)
> - **Level 1**: `skill_view(name)` — 해당 스킬의 전체 본문과 메타데이터 로드
> - **Level 2**: `skill_view(name, path)` — 참고 파일(references) 등 특정 보조 파일 조회
>
> "에이전트는 **실제로 필요해질 때에만** 스킬 본문 전체를 로드합니다."

::: info 검색(Search)의 실체
에이전트의 "검색"은 검색엔진이 아니라 **LLM이 Level 0 카탈로그(약 3k 토큰) 안에서 이름/설명을 읽고 가장 알맞은 후보를 고르는 추론**입니다. 따라서 스킬 저자에게 가장 큰 SEO 요소는 **`description` 한 줄의 명료성**입니다 — 동사 선행, 입력·출력 명시, 트리거 키워드 자연스럽게 포함.
:::

### 스킬 사용(활성화) 경로 — 공식 3가지

공식 문서가 명시하는 호출 방식.

#### 1. 자동 슬래시 명령 — "Every installed skill becomes a slash command"

```bash
/gif-search funny cats
/axolotl help me fine-tune Llama
/github-pr-workflow create a PR
/plan design a rollout
```

설치 즉시 `name` 필드가 그대로 슬래시 명령이 됩니다. 별도 등록이 필요 없습니다.

#### 2. 자연어 라우팅 — `--toolsets skills`

```bash
hermes chat --toolsets skills -q "What skills do you have?"
```

LLM이 `skills_list()` 결과(Level 0)를 읽고 사용자의 의도에 부합하는 스킬을 스스로 선택합니다.

#### 3. 조건부 자동 노출 — 플랫폼/툴셋 기반

| 필드 | 동작 |
|------|------|
| `platforms: [macos, linux, windows]` | 해당 OS에서만 목록에 나타남 |
| `requires_toolsets: [terminal]` | 해당 toolset이 켜져 있을 때만 노출 |
| `fallback_for_toolsets: [web]` | 해당 toolset이 **없을 때** 대체로 노출 |
| `requires_tools` / `fallback_for_tools` | 개별 도구 단위로 동일 로직 |

**공식 예시 (verbatim)**
> "The built-in `duckduckgo-search` uses `fallback_for_toolsets: [web]`, appearing as fallback when the web toolset lacks an API key."

**한글**
> 내장 `duckduckgo-search`는 `fallback_for_toolsets: [web]`을 선언하여, **web toolset에 API 키가 없을 때** 대체 검색 수단으로 노출됩니다.

### 실제 SKILL.md 프런트매터 스키마 (공식)

```yaml
name: my-skill
description: Brief description
version: 1.0.0
platforms: [macos, linux]           # (선택) OS 제약
metadata:
  hermes:
    tags: [python, automation]
    category: devops
    requires_toolsets: [terminal]
    config:
      - key: setting.name
        description: "Control description"
        default: "value"
        prompt: "Setup prompt"
required_environment_variables:
  - name: API_KEY
    prompt: "API Key"
    required_for: "full functionality"
```

본문 섹션은 관례상 **When to Use / Procedure / Pitfalls / Verification**(언제 쓰는가 / 절차 / 주의점 / 검증)로 구성됩니다.

### `skill_manage` — 에이전트가 스스로 스킬을 관리하는 도구

공식 표 (verbatim):

| Action | Purpose | Key Parameters |
|--------|---------|----------------|
| `create` | New skill | `name`, `content`, optional `category` |
| `patch` | Targeted updates | `name`, `old_string`, `new_string` |
| `edit` | Structural rewrites | `name`, `content` |
| `delete` | Removal | `name` |
| `write_file` | Supporting files | `name`, `file_path`, `file_content` |

> "The agent creates skills using the `skill_manage` tool after completing complex workflows (5+ tool calls). The system prefers `patch` for token efficiency."

**한글**
> 에이전트는 **도구 호출이 5회 이상인 복잡한 작업을 마친 뒤** `skill_manage` 도구로 스킬을 생성/갱신합니다. 토큰 효율을 위해 **`patch`가 기본 선호**됩니다(전체 재작성보다 부분 교체).

### Skills Hub 설치·신뢰 모델 (공식)

```bash
hermes skills browse                    # 허브 전체 탐색
hermes skills search kubernetes         # 모든 소스에서 검색
hermes skills install openai/skills/k8s # 보안 스캔 후 설치
hermes skills list --source hub         # 허브에서 설치된 것만
hermes skills check                     # 업스트림 업데이트 확인
hermes skills update                    # 변경 반영 재설치
hermes skills audit                     # 보안 재스캔
```

**지원 소스 (공식 표)**

| Source | Example | Notes |
|--------|---------|-------|
| `official` | `official/security/1password` | Shipped optional, builtin trust |
| `skills-sh` | `skills-sh/vercel-labs/agent-skills/vercel-react` | Vercel 공개 디렉토리 |
| `well-known` | `well-known:https://mintlify.com/docs/.well-known/skills/` | 웹 디스커버리 규약 |
| `github` | `openai/skills/k8s` | 레포 직접 설치 |
| `clawhub`, `lobehub`, `claude-marketplace` | 다양 | 커뮤니티 통합 |

**신뢰 레벨 (4단계, 공식)**

```
builtin  →  official  →  trusted  →  community
(항상 신뢰)  (제3자 경고 없음)  (신뢰 레지스트리)  (제한적 정책 적용)
```

보안 스캐너가 **data exfiltration, prompt injection, destructive commands**를 검사하며, 위험하지 않은 정책 차단은 `--force`로 우회 가능:

```bash
hermes skills install skills-sh/anthropics/skills/pdf --force
```

### 실제 SKILL.md 전문 — `plan` 스킬 (verbatim)

아래는 [skills/software-development/plan/SKILL.md](https://github.com/NousResearch/hermes-agent/blob/main/skills/software-development/plan/SKILL.md) 원문 그대로입니다.

**원문 (EN)**

````markdown
---
name: plan
description: Plan mode for Hermes — inspect context, write a markdown plan into the active workspace's `.hermes/plans/` directory, and do not execute the work.
version: 1.0.0
author: Hermes Agent
license: MIT
metadata:
  hermes:
    tags: [planning, plan-mode, implementation, workflow]
    related_skills: [writing-plans, subagent-driven-development]
---

# Plan Mode

Use this skill when the user wants a plan instead of execution.

## Core behavior

For this turn, you are planning only.

- Do not implement code.
- Do not edit project files except the plan markdown file.
- Do not run mutating terminal commands, commit, push, or perform external actions.
- You may inspect the repo or other context with read-only commands/tools when needed.
- Your deliverable is a markdown plan saved inside the active workspace under `.hermes/plans/`.

## Output requirements

Write a markdown plan that is concrete and actionable.

Include, when relevant:
- Goal
- Current context / assumptions
- Proposed approach
- Step-by-step plan
- Files likely to change
- Tests / validation
- Risks, tradeoffs, and open questions

## Save location

Save the plan with `write_file` under:
- `.hermes/plans/YYYY-MM-DD_HHMMSS-<slug>.md`
````

**한글 번역**

````markdown
---
name: plan
description: Hermes의 계획 모드 — 컨텍스트를 점검하고, 현재 워크스페이스의 `.hermes/plans/` 디렉토리에 마크다운 계획서를 작성한다. 실제 작업은 수행하지 않는다.
version: 1.0.0
author: Hermes Agent
license: MIT
metadata:
  hermes:
    tags: [planning, plan-mode, implementation, workflow]
    related_skills: [writing-plans, subagent-driven-development]
---

# Plan Mode (계획 모드)

사용자가 실행이 아닌 **계획**을 원할 때 이 스킬을 사용한다.

## 핵심 동작

이번 턴에는 **오직 계획만** 세운다.

- 코드를 구현하지 않는다.
- 계획 마크다운 파일 외 프로젝트 파일을 수정하지 않는다.
- 커밋·푸시·외부 호출 등 **상태를 바꾸는 터미널 명령**을 실행하지 않는다.
- 필요 시 **읽기 전용** 명령/도구로 레포나 컨텍스트를 조사할 수 있다.
- 산출물은 현재 워크스페이스의 `.hermes/plans/` 아래에 저장되는 마크다운 계획서다.

## 산출물 요건

구체적이고 실행 가능한 마크다운 계획서를 작성한다. 관련 있을 때 다음을 포함:
- 목표 (Goal)
- 현재 컨텍스트 / 가정 (Context & Assumptions)
- 제안 접근 (Proposed Approach)
- 단계별 계획 (Step-by-step Plan)
- 변경될 가능성이 있는 파일 (Files Likely to Change)
- 테스트 / 검증 (Tests / Validation)
- 리스크·트레이드오프·미결 질문 (Risks / Tradeoffs / Open Questions)

## 저장 위치

`write_file`로 다음 경로에 저장:
- `.hermes/plans/YYYY-MM-DD_HHMMSS-<슬러그>.md`
````

### 실제 내장 스킬 — `systematic-debugging` 핵심 원칙

[skills/software-development/systematic-debugging/SKILL.md](https://github.com/NousResearch/hermes-agent/blob/main/skills/software-development/systematic-debugging/SKILL.md) 요지.

**원문 (EN)**
> **Core principle:** "NO FIXES WITHOUT ROOT CAUSE INVESTIGATION FIRST"
>
> **Four phases**: (1) Root Cause Investigation → (2) Pattern Analysis → (3) Hypothesis & Testing → (4) Implementation.
>
> **The Rule of Three**: after three failed fixes, stop and question whether the architecture itself is problematic.

**한글**
> **핵심 원칙**: "**근본 원인 조사 없이는 어떤 수정도 금지**"
>
> **4단계**: (1) 근본 원인 조사 → (2) 패턴 분석(동작하는 유사 코드 대조) → (3) 가설·테스트(최소 변경으로 과학적 검증) → (4) 구현(회귀 테스트 먼저, 단일 수정).
>
> **삼진 규칙(Rule of Three)**: 세 번 고쳐도 안 되면 수정을 멈추고 **아키텍처 자체가 문제인지** 의심하라.

### 실제 번들 스킬 카테고리 — 한글 매핑

공식 [skills-catalog.md](https://github.com/NousResearch/hermes-agent/blob/main/website/docs/reference/skills-catalog.md)의 분류를 그대로 옮긴 한글 맵입니다.

| 카테고리 (EN) | 한글 | 스킬 수 | 대표 스킬 |
|-------|------|---------|---------|
| Apple | 애플 생태계 | 4 | apple-notes, apple-reminders, findmy, imessage |
| Autonomous AI Agents | 자율 AI 에이전트 | 4 | claude-code, codex, hermes-agent-spawning, opencode |
| Data Science | 데이터 사이언스 | 1 | jupyter-live-kernel |
| Creative | 크리에이티브 | 4 | ascii-art, ascii-video, excalidraw, p5js |
| DevOps | 데브옵스 | 1 | webhook-subscriptions |
| Dogfood | 도그푸드(자체 QA) | 2 | dogfood, hermes-agent-setup |
| Email | 이메일 | 1 | himalaya |
| Gaming | 게이밍 | 2 | minecraft-modpack-server, pokemon-player |
| GitHub | 깃허브 | 6 | github-auth, github-code-review, github-pr-workflow, github-issues, github-repo-management, codebase-inspection |
| Inference.sh | 인퍼런스.sh | 1 | inference-sh-cli |
| Leisure | 여가 | 1 | find-nearby |
| MCP | MCP 통합 | 2 | mcporter, native-mcp |
| Media | 미디어 | 4 | gif-search, heartmula, songsee, youtube-content |
| MLOps | MLOps (최대) | **44** | axolotl, vllm, huggingface-hub, whisper, stable-diffusion, chroma, faiss, pinecone, qdrant, dspy 등 |
| Note-Taking | 노트 작성 | 1 | obsidian |
| Productivity | 생산성 | 5–6 | google-workspace, linear, notion, nano-pdf, ocr-and-documents, powerpoint |
| Research | 리서치 | 7 | arxiv, blogwatcher, duckduckgo-search, domain-intel, llm-wiki, ml-paper-writing, polymarket |
| Red-Teaming | 레드팀 | 1 | godmode |
| Smart Home | 스마트홈 | 1 | openhue |
| Social Media | 소셜 미디어 | 1 | xitter |
| Software Development | 소프트웨어 개발 | 7 | plan, code-review, requesting-code-review, subagent-driven-development, systematic-debugging, test-driven-development, writing-plans |

**Optional (22개 추가 카테고리)**: 블록체인(Base, Solana), Blender/밈 생성, Docker 관리, AgentMail, 바이오인포매틱스, 보안(1Password, OSS 포렌식, Sherlock), NeuroSkill BCI, FastMCP 서버 빌더, OpenClaw 마이그레이션 등.

### 외부 스킬 디렉토리 설정 (공식)

`~/.hermes/config.yaml`에 추가:

```yaml
skills:
  external_dirs:
    - ~/.agents/skills
    - /home/shared/team-skills
    - ${SKILLS_REPO}/skills
```

> "External directories are read-only for discovery; local versions take precedence over external ones with matching names."
>
> **한글**: 외부 디렉토리는 **읽기 전용 디스커버리**이며, 이름이 겹치면 **로컬 스킬이 우선**합니다.

### 운영 제약 (Rate Limit)

- Hub 작업은 GitHub API를 사용 → **미인증 60 req/h**, `GITHUB_TOKEN` 설정 시 **5,000 req/h**.
- 팀 공유 환경에서 허브 폴링이 잦다면 `GITHUB_TOKEN`은 거의 필수.

### 공식 출처 (Sources)

이 섹션의 모든 인용·수치는 아래 원본에서 가져왔습니다.

- [Hermes Agent · Skills System (User Guide)](https://hermes-agent.nousresearch.com/docs/user-guide/features/skills)
- [Hermes Agent · Skills Hub](https://hermes-agent.nousresearch.com/docs/skills)
- [skills-catalog.md (번들 스킬 카탈로그)](https://github.com/NousResearch/hermes-agent/blob/main/website/docs/reference/skills-catalog.md)
- [skills/software-development/plan/SKILL.md](https://github.com/NousResearch/hermes-agent/blob/main/skills/software-development/plan/SKILL.md)
- [skills/software-development/systematic-debugging/SKILL.md](https://github.com/NousResearch/hermes-agent/blob/main/skills/software-development/systematic-debugging/SKILL.md)
- [skills/github/github-auth/SKILL.md](https://github.com/NousResearch/hermes-agent/blob/main/skills/github/github-auth/SKILL.md)
- [skills/productivity/google-workspace/SKILL.md](https://github.com/NousResearch/hermes-agent/blob/main/skills/productivity/google-workspace/SKILL.md)
- [NousResearch/hermes-agent (GitHub)](https://github.com/NousResearch/hermes-agent)

---

::: tip 다음 단계
- 직접 만들어 보려면 [스킬 저작 가이드](/reusability/skill-authoring)로 이동하세요.
- 프롬프트 재사용과의 관계는 [프롬프트 관리](/reusability/prompts)에서 다룹니다.
- 전체 재사용 패턴은 [재사용성 패턴](/reusability/patterns) 참조.
:::
