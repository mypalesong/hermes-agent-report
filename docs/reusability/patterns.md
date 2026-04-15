# 재사용성 패턴

<div class="badge-box">
  <span class="badge-red">Patterns</span>
  <span class="badge-teal">Composition</span>
  <span class="badge-gold">Team Workflows</span>
</div>

> 스킬·프롬프트·슬래시 명령·메모리·MCP 서버 — Hermes Agent의 재사용 가능한 자산은 많지만, 이들을 **어떻게 조합**해야 실질적 생산성으로 이어지는지는 또 다른 주제입니다. 이 페이지는 실전에서 검증된 9가지 패턴을 소개합니다.

## 재사용 가능한 자산 지도

먼저 전체 그림을 잡으세요. 각 자산은 **재사용 범위**와 **결정론 수준**에서 다른 자리를 차지합니다.

```
     결정론적 ◀────────────────────────────────▶ 비결정론적
               │
      넓은     │   스킬 (tests)        슬래시 명령
      재사용   │       ●                   ●
      범위     │
               │   MCP 서버            프롬프트 조각
               │       ●                   ●
  ─────────────┼─────────────────────────────────────
               │
      좁은     │   프로젝트 스킬       AGENTS.md
      재사용   │       ●                   ●
      범위     │
               │                       대화 내 프롬프트
               │                           ●
```

재사용 전략의 본질은: **반복되는 결정론적 작업**은 스킬로, **반복되지만 맥락에 맞춰 조정되는 작업**은 슬래시 명령으로, **상황마다 다르지만 원칙이 있는 작업**은 프롬프트 레이어로 다룬다는 것입니다.

## 패턴 1 · 계층적 컨텍스트 (Layered Context)

**문제**: 팀마다 코딩 규약이 다르고, 프로젝트마다 예외가 있고, 개인마다 취향이 다름.

**해결**: 세 레이어를 나누고 **각자의 수명 주기**에 맞게 관리.

```
~/.hermes/SOUL.md           ← 개인, 1년에 1–2번 수정
~/.hermes/USER.md           ← 개인, 에이전트가 자동 업데이트
<org>/.hermes/AGENTS.md     ← 팀, PR로 관리
<proj>/.hermes/AGENTS.md    ← 프로젝트, 레포와 함께 진화
```

<dl class="kv">
  <dt>신호</dt><dd>같은 규약을 여러 곳에 복붙하고 있다면 상위 레이어로 올릴 때</dd>
  <dt>함정</dt><dd>개인 취향이 AGENTS.md에 들어가면 팀 갈등. SOUL.md로 분리</dd>
  <dt>검증</dt><dd><code>/context</code>로 어느 레이어가 주입되었는지 주기적 확인</dd>
</dl>

## 패턴 2 · 스킬 체이닝 (Composition)

**문제**: 큰 워크플로우를 하나의 거대한 스킬로 만들면 재사용성이 죽음.

**해결**: 작은 스킬로 쪼개고 상위 스킬이 조립.

```markdown
<!-- skills/release-flow/SKILL.md -->
# Release Flow
1. {{> run-tests}}                                # 테스트
2. {{> bump-version type=$release_type}}          # 버전 증가
3. {{> build-docker tag=$version}}                # 이미지
4. {{> deploy-to-ecr tag=$version}}               # 배포
5. {{> release-notes-gen from_ref=$prev to_ref=$version}}
6. {{> notify-slack channel=#releases template=release}}
```

각 하위 스킬은 **독립적으로도 쓸 수 있어야** 합니다. `deploy-to-ecr`은 release-flow 없이도 단독 호출 가능.

::: tip 체이닝의 3계명
1. **단방향**만: 순환 의존 금지
2. **출력 형식 고정**: 다음 스킬이 파싱할 수 있게
3. **실패 지점 명시**: 중간 실패 시 어디서 재개할지 기술
:::

## 패턴 3 · 매개변수 계약 (Parameter Contract)

**문제**: 스킬을 만들어 두고 며칠 뒤에 쓰려니 인자 순서/이름이 기억나지 않음.

**해결**: `parameters`를 코드 함수 시그니처처럼 엄격하게 관리.

```yaml
parameters:
  - name: source                       # 이름은 명확한 명사
    type: path                         # 타입 있음
    description: "원본 CSV 경로"        # 설명 있음
    required: true
    validate: "file exists, ext=.csv"  # 검증 있음
  - name: target
    type: path
    description: "출력 Parquet 경로"
    required: true
  - name: compression
    type: enum                         # 허용값 열거
    values: [snappy, gzip, none]
    default: snappy
    description: "Parquet 압축 코덱"
  - name: batch_size
    type: int
    default: 10000
    range: [1, 1000000]               # 범위 검증
```

**타입 + 검증 + 기본값 + 설명 4종 세트**를 빠뜨리지 마세요. 이것이 1년 뒤 여러분(과 팀원)을 구원합니다.

## 패턴 4 · 점진적 공개 라이브러리 (Progressive Disclosure)

**문제**: 스킬 본문이 길어질수록 시스템 프롬프트가 비대해짐.

**해결**: `references/`로 분리하고 조건부 로드.

```
skills/aws-debug/
├── SKILL.md                      # 3KB — 항상 로드
├── references/
│   ├── iam_common_errors.md      # 1.5KB — denied 오류 시만
│   ├── vpc_networking.md         # 2KB — 네트워크 오류 시만
│   ├── cost_explorer_queries.md  # 1.8KB — 비용 질문 시만
│   └── service_quotas.md         # 1.2KB — limit 오류 시만
```

```yaml
progressive_disclosure:
  load_on_demand:
    - trigger: "error contains 'AccessDenied'"
      files: [references/iam_common_errors.md]
    - trigger: "error contains 'Network' or 'timeout'"
      files: [references/vpc_networking.md]
    - trigger: "query mentions cost or billing"
      files: [references/cost_explorer_queries.md]
    - trigger: "error contains 'LimitExceeded'"
      files: [references/service_quotas.md]
```

**효과**: 베이스 주입량은 3KB 그대로, 필요할 때만 총 9.5KB의 전문 지식에 접근.

## 패턴 5 · 메모리 + 스킬 페어링

**문제**: 스킬은 일반적이어야 하는데, 프로젝트마다 필요한 상세 설정이 다름.

**해결**: 스킬은 **일반 절차**만, 프로젝트별 설정은 **MEMORY.md**에 기록하고 스킬이 참조.

```markdown
<!-- MEMORY.md (프로젝트 스코프) -->
## AWS 배포 설정
- region: ap-northeast-2
- ECR: 123456789.dkr.ecr.ap-northeast-2.amazonaws.com
- 기본 태그 전략: calver (YY.MM.patch)
- VPC 엔드포인트 사용 여부: true
- IAM role ARN: arn:aws:iam::123456789:role/hermes-deploy
```

스킬 `deploy-to-ecr`은 매개변수를 요구하지만, 에이전트는 MEMORY.md에서 기본값을 끌어와 자동 완성합니다. 사용자는:

```
> "이 이미지 배포해줘"
```

라고만 해도 지난 배포의 설정이 적용됩니다. **일반성 + 개인화**의 조합.

## 패턴 6 · 테스트 주도 스킬 개발 (TDD for Skills)

**문제**: 스킬을 수정할 때마다 기존 사용 사례가 깨지는지 불안.

**해결**: `tests/`를 먼저 쓰고 본문을 수정.

```yaml
# tests/regression_vpc.yaml
name: VPC endpoint path regression
given:
  params: { project_path: ./fixtures/vpc-app, ecr_repo: "...", vpc_endpoint: true }
  mocks:
    - { cmd: "aws ec2 describe-vpc-endpoints*", exit: 0, stdout_fixture: vpc_ok }
expect:
  used_path: vpc                        # VPC 경로로 갔는지
  not_calls: ["docker login *public*"]  # 퍼블릭 엔드포인트 접근 없음
```

```bash
# 수정 전 테스트 통과 확인
hermes skills test deploy-to-ecr --only regression_vpc

# 수정
vim skills/deploy-to-ecr/SKILL.md

# 수정 후 다시 테스트
hermes skills test deploy-to-ecr
```

스킬은 사람이 보기엔 자연어지만 **결정론적 계약**입니다. 테스트 없이 수정하면 침묵의 회귀가 생깁니다.

## 패턴 7 · 환경별 프로파일 (Profiles)

**문제**: 같은 레포에서 로컬 개발·CI·프로덕션 디버깅이 각각 다른 제약 필요.

**해결**: `profiles/`로 컨텍스트 전환.

```yaml
# .hermes/context.yaml
profiles:
  local:
    security: { approval_required: false }
    tools: { enabled: ['*'] }
  ci:
    security:
      approval_required: true
      allowlist: { commands: ['pnpm test:*', 'pnpm typecheck'] }
    tools: { disabled: [shell-execute, file-write, message-send] }
  prod-debug:
    security: { approval_required: true, dm_pairing: true }
    tools: { enabled: [file-read, web-search, ssh-execute] }
    prompts: [prompts/incident_playbook.md]
    model: openrouter/anthropic/claude-3.5-sonnet  # 최고 모델
```

```bash
hermes --profile ci
hermes --profile prod-debug
```

프로파일은 **작업 모드**를 명시적으로 바꾸는 장치입니다. CI 환경에서 `file-write`가 되면 안 된다면, 프로파일로 차단하세요 — 사람 기억에 의존하지 않습니다.

## 패턴 8 · MCP 서버 조합 (Tool Extension)

**문제**: 내장 도구로는 부족한 외부 시스템 접근이 필요.

**해결**: MCP 서버 여러 개를 **목적별로 묶어** 스킬의 `requires`에 명시.

```yaml
# skills/oncall-triage/SKILL.md frontmatter
requires:
  tools: [file-read, web-search]
  mcp_servers:
    - pagerduty                # 알람 조회
    - grafana                  # 메트릭 조회
    - slack                    # 인시던트 채널
    - github                   # 최근 배포 커밋
```

```yaml
# ~/.hermes/config.yaml
mcp:
  servers:
    - { name: pagerduty, command: "npx @pd/mcp-server", env: { PD_TOKEN: ${PD_TOKEN} } }
    - { name: grafana,   url: "https://grafana.internal/mcp/sse", headers: { ... } }
    - { name: slack,     command: "npx @mcp/server-slack", env: { SLACK_TOKEN: ${SLACK_TOKEN} } }
    - { name: github,    command: "npx @mcp/server-github", env: { GITHUB_TOKEN: ${GITHUB_TOKEN} } }
```

스킬은 MCP 서버가 어떻게 구현되었는지 몰라도 됩니다. **인터페이스(도구 이름)만** 의존.

## 패턴 9 · 메모리로 학습된 관용구 (Learned Idioms)

**문제**: 매번 "우리 팀은 ~라고 부르는데..."를 설명해야 함.

**해결**: 에이전트가 **반복 교정을 기억**하게 함.

```
> "service_manager를 수정해줘"
에이전트: src/service_manager.ts를 열었습니다...
사용자: "아니 우리는 그걸 SM이라고 부르는데 파일은 sm-core.ts야"

[메모리 넛지가 자동 발동]
→ MEMORY.md에 추가:
  ## 프로젝트 용어
  - "SM" = ServiceManager = src/sm-core.ts
```

다음 대화부터:

```
> "SM에 새 훅 추가해줘"
에이전트: src/sm-core.ts에 훅을 추가합니다 [바로 이해]
```

**학습 루프 + 메모리**의 본질은 이것입니다 — 같은 설명을 두 번 하지 않는 것.

## 전체 의사결정 트리

무엇을 만들어야 할지 망설여질 때:

```
이 작업을 앞으로 반복할 것인가?
├── 아니오 → 그냥 대화로
└── 예
    │
    결과가 결정론적인가?
    ├── 아니오
    │   │
    │   맥락에 따라 조정이 필요한가?
    │   ├── 예 → 슬래시 명령
    │   └── 아니오 → 프롬프트 조각 (prompts/)
    │
    └── 예
        │
        매개변수가 있는가?
        ├── 아니오 → 슬래시 명령 (parameters 없이)
        └── 예
            │
            팀과 공유할 것인가?
            ├── 예 → <proj>/.hermes/skills/ (레포 커밋)
            └── 아니오 → ~/.hermes/skills/
                │
                버전 관리 & 테스트가 필요한가?
                ├── 예 → 정식 스킬 (tests/ 포함, publish 가능)
                └── 아니오 → 경량 스킬 (SKILL.md만)
```

## 체크리스트: 건강한 재사용 생태계

팀 또는 개인 사용 기준, 분기별 점검 항목:

### 자산 건강도

- [ ] 사용 빈도가 낮은 스킬(`usage_count < 3`) 정리
- [ ] 실패율 높은 스킬(`success_rate < 0.7`) 리팩터 또는 deprecate
- [ ] 6개월 동안 변경 없는 AGENTS.md — 여전히 유효한가
- [ ] 슬래시 명령 중복 (두 명령이 비슷한 일을 하지 않나)

### 레이어 위생

- [ ] SOUL.md에 프로젝트 규약이 섞여 있지 않나
- [ ] AGENTS.md가 README 복제가 되어 있지 않나
- [ ] USER.md가 개인정보 수준으로 길어지지 않았나
- [ ] `/context`로 주입량 확인 — 5KB 이상이면 축약 검토

### 팀 동기화

- [ ] 새 팀원이 레포 clone만으로 작동하는가
- [ ] 프롬프트 변경에 PR 리뷰가 있는가
- [ ] 스킬 테스트가 CI에 포함되어 있는가
- [ ] 메모리 덤프를 공유하지 않고도 온보딩이 가능한가

## 요약 · 한 페이지 치트시트

<div class="two-col">
  <div class="col-card">
    <h4>레이어 선택</h4>
    <ul>
      <li><strong>개인 성격</strong> → SOUL.md</li>
      <li><strong>내 습관</strong> → USER.md</li>
      <li><strong>팀 규약</strong> → AGENTS.md</li>
      <li><strong>프로젝트 설정</strong> → context.yaml</li>
      <li><strong>환경별 차이</strong> → profiles</li>
    </ul>
  </div>
  <div class="col-card">
    <h4>자동화 선택</h4>
    <ul>
      <li><strong>한 번</strong> → 대화</li>
      <li><strong>반복, 가변</strong> → 슬래시 명령</li>
      <li><strong>반복, 결정론</strong> → 스킬</li>
      <li><strong>조합 필요</strong> → 스킬 체이닝</li>
      <li><strong>외부 시스템</strong> → MCP 서버</li>
    </ul>
  </div>
</div>

<div class="two-col">
  <div class="col-card">
    <h4>절대 하지 말 것</h4>
    <ul>
      <li>시크릿을 파일 본문에 하드코딩</li>
      <li>테스트 없이 스킬 publish</li>
      <li>거대한 메가 스킬 작성</li>
      <li>프롬프트에 반복문·함수 흉내</li>
      <li>회귀 테스트 없이 스킬 수정</li>
    </ul>
  </div>
  <div class="col-card">
    <h4>의심 신호</h4>
    <ul>
      <li>같은 문단을 여러 파일에 복붙</li>
      <li>3단계 이상의 조건 분기</li>
      <li>매번 인자를 기억해내려 애씀</li>
      <li>스킬이 10초 이상 사고하는 경우</li>
      <li>실패 로그가 어디에도 없음</li>
    </ul>
  </div>
</div>

---

::: tip 끝맺음
재사용성은 **당장의 시간 절약**이 아니라, **미래의 자신(과 팀원)에게 보내는 선물**입니다. 오늘 프롬프트를 AGENTS.md로 옮기고, 슬래시 명령을 하나 저장하고, 스킬 하나를 테스트와 함께 커밋하는 것이 6개월 뒤의 생산성을 결정합니다.
:::
