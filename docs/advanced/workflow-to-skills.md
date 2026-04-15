# Workflow → Skills 전환 전략

<div class="badge-box">
  <span class="badge-red">Architecture</span>
  <span class="badge-teal">Migration Playbook</span>
  <span class="badge-gold">Strategic</span>
</div>

> 기존 코드베이스의 **CI 파이프라인·크론·런북·사내 스크립트**가 Hermes Agent의 **스킬(Skill)**로 얼마나, 어떤 방식으로 대체될 수 있는가. 그리고 이를 실용적으로 뒷받침하려면 **시스템 아키텍처는 어떻게 바뀌어야 하는가**를 정리합니다.

## TL;DR

- **대체는 전면 교체가 아니라 "상층부 흡수"** — 결정 로직·오케스트레이션 계층만 스킬로 흡수하고, 원자적 액션(바이너리·API 호출)은 도구(tool)로 남깁니다.
- **ROI가 가장 큰 대상** — 문맥 의존적 판단이 들어가는 워크플로(리뷰, 분류, 트리아지, 릴리스 게이트, 리포트 작성).
- **대체가 부적합한 대상** — 고빈도 저지연 결정론적 작업(TPS 높은 API, 실시간 스트림, 하드 리얼타임).
- **아키텍처 전환의 핵심 5축** — ① 실행 엔진 교체 ② 도구 추상화 ③ 상태/메모리 이원화 ④ 관찰성 통합 ⑤ 정책·승인 레이어 삽입.

## 왜 스킬로 대체하는가 — 세 가지 압력

<dl class="kv">
  <dt>유지보수 부담</dt><dd>수백 개의 bash·Python 글루 스크립트가 레포 곳곳에 산재. 담당자가 바뀌면 작동 원리가 유실됨</dd>
  <dt>비결정성의 증가</dt><dd>LLM 기반 판단이 요구되는 단계(코드 리뷰, 이슈 분류)가 늘어나며, 기존 스크립트는 "분기 증식"으로 대응 한계</dd>
  <dt>재사용성 부재</dt><dd>팀 A의 release.sh는 팀 B가 쓰지 못함. 스킬은 매개변수화된 <em>자산</em>이라 이식·공유가 가능</dd>
</dl>

스킬이 해결하는 것은 "자동화를 더 많이"가 아니라 **"자동화를 유지 가능하게, 전이 가능하게, 감사 가능하게"** 만드는 일입니다.

## 대체 가능성 매트릭스

워크플로를 4개 원형으로 분류하고, 각각의 스킬 전환 난이도를 표시합니다.

| 워크플로 원형 | 전형 예시 | 스킬 전환 ROI | 권장 방식 |
|--------------|-----------|--------------|----------|
| **결정적 단선 작업** | 빌드, 단위 테스트 실행, tar 묶기 | 🟡 낮음 | 스킬 대신 **도구(tool)**로 노출 |
| **조건부 분기 파이프라인** | CI의 PR gate, 릴리스 승인, 배포 전 체크 | 🟢 **높음** | **오케스트레이터 스킬** + 하위 도구 |
| **문맥 의존적 판단** | PR 리뷰, 이슈 트리아지, 인시던트 요약 | 🟢 **매우 높음** | **판단형 스킬** (LLM-native) |
| **대량 배치·스트림** | 로그 실시간 처리, 높은 TPS 웹훅 | 🔴 부적합 | 기존 시스템 유지, 메타 데이터만 스킬화 |

::: info 경험칙
"사람이 개입하던 판단"을 "사람의 승인을 받는 LLM 판단"으로 바꾸는 모든 곳이 스킬의 1차 타깃입니다. 순수 기계적 작업은 그대로 두세요.
:::

## 전환 방법론 — 6단계 플레이북

### Phase 0 — 인벤토리

모든 자동화 스크립트를 한 테이블로 뽑습니다.

| 스크립트 | 트리거 | 도구 의존 | 판단 지점 | 실행 빈도 | 비결정성 | 전환 우선순위 |
|---------|--------|----------|----------|----------|----------|-------------|
| `release.sh` | 수동 | docker, aws, git | 1곳 (승인) | 주 2회 | 중 | ⭐⭐⭐ |
| `log_rotate.py` | cron | fs | 없음 | 시간당 | 없음 | — (도구화) |
| `triage_issues.rb` | webhook | gh, slack | 3곳 (분류·라벨·담당자) | 하루 20회 | 고 | ⭐⭐⭐⭐ |

**판단 지점 수 × 비결정성**이 우선순위 함수입니다.

### Phase 1 — 경계 긋기 (Tools vs Skills)

```
┌──────────────────────────────────────────────┐
│   SKILL (결정·오케스트레이션·커뮤니케이션)   │
│                    ↓                         │
│   TOOL / MCP / BINARY (원자적 부작용)        │
└──────────────────────────────────────────────┘
```

원칙:
- **부작용이 있는 한 동작**은 도구로, **이 동작들을 언제·어떻게 엮을지**는 스킬로.
- 도구의 표면은 **좁고 예측 가능**해야 합니다. 스킬이 분기를 흡수할수록 도구는 평평해집니다.

### Phase 2 — Shim 작성

기존 스크립트를 **그대로 부르는** 1:1 shim 스킬로 먼저 감싸세요. 리스크 없이 관찰성만 확보합니다.

```yaml
---
name: legacy-release-shim
description: 기존 release.sh를 스킬 인터페이스로 호출한다. 행동 변화 없음.
metadata:
  hermes:
    category: devops
    tags: [migration, shim, release]
---

# Legacy Release Shim

## Procedure
1. `bash scripts/release.sh {{env}} {{version}}`
2. 종료 코드와 stdout 요약을 반환

## When to Use
- 신규 `release-flow` 스킬 롤아웃 전 **감사 로그 수집** 목적
- 비상 시 옛 동작으로 **즉시 롤백** 가능
```

Shim 단계에서 `hermes skills metrics`로 **실제 실행 빈도·실패율·지연**을 수집해야 다음 단계 설계가 근거를 갖습니다.

### Phase 3 — 판단 지점 추출

스크립트 내부의 `if/else`, 문자열 파싱, "작성자에게 멘션" 같은 **인간 판단 포인트**를 뽑아 스킬 본문의 *의사결정 분기*로 옮깁니다.

```diff
- # triage_issues.rb
- if title =~ /crash|error|NPE/ then label = "bug"
- elsif title =~ /support|help/ then label = "question"
- else label = "triage"
+ # triage-issues SKILL.md 본문
+ ## 의사결정
+ - 제목·본문에 스택트레이스나 재현 절차 → label=bug
+ - 질문형·도움 요청 → label=question
+ - 모호 → CODEOWNERS에서 도메인 담당자에게 라우팅
```

규칙이 아니라 **판단 기준(criteria)**을 기술합니다. 엣지 케이스가 늘어나도 스킬 본문은 폭발하지 않고, 학습 루프가 `refinements`에 이력을 쌓습니다.

### Phase 4 — 오케스트레이션 재조립

여러 shim을 **상위 스킬**로 합성합니다 (Saga / Fan-out / Guard 패턴).

```markdown
## release-flow 절차
1. {{> guard-ensure-clean-git}}        # Guard
2. {{> run-tests strict=true}}          # 실패 시 중단
3. {{> bump-version scheme=calver}}
4. {{> deploy-to-ecr}}                  # 실패 시 → rollback-version (Saga)
5. {{> release-notes-ko}}
6. {{> notify-slack channel=#releases}}
```

이 시점에 원본 `release.sh`는 **읽기 전용 참고자료**로 격하됩니다.

### Phase 5 — 샌드박스·정책 적용

- `safety.approval`을 단계별로 설정 (prod 배포는 `required-2fa`)
- OPA/Rego로 **"어떤 계정·어떤 리전·어떤 시간대에만 허용"** 규칙을 코드화
- `tests/` 디렉토리에 happy/sad path 회귀 테스트

### Phase 6 — 폐기 (Sunset)

```bash
hermes skills deprecate legacy-release-shim \
  --replace-with release-flow --sunset 2026-Q3
```

옛 스크립트 호출 경로에 **경고·대체 안내**를 주입하고, 관찰성 지표로 잔존 호출을 추적해 완전히 끊어냅니다.

## 시스템 아키텍처 변경 요건

스킬을 *운영 가능하게* 받치려면 아래 5축이 필요합니다.

### ① 실행 엔진 / 오케스트레이터 교체

**Before** — Jenkins/GitHub Actions가 최상위 오케스트레이터.
**After** — Hermes 에이전트 런타임이 **상위 의사결정자**, CI는 **실행 러너**로 역할이 바뀝니다.

```
[Before]                          [After]
Jenkins ──▶ script1 ──▶ script2   Hermes Agent
   │        │            │           │
   ▼        ▼            ▼           ▼  (skill selection)
   log    log         log          skill A
                                      │  (calls)
                                      ▼
                                   CI runner ──▶ tool/binary
                                      │
                                      ▼
                                   audit log
```

- CI는 "스킬이 요청한 실행 환경"을 제공하는 **백엔드**로 추상화 (`execution-backends`: local, docker, ssh, modal, daytona).
- 트리거(웹훅, 크론)는 **에이전트 진입점**을 호출하고, 실제 분기는 스킬 내부에서 결정.

### ② 도구 추상화 레이어

기존 `aws s3 cp`, `kubectl apply`, `slack-cli` 같은 수백 개 바이너리 호출을 **통일된 도구 프로토콜**(MCP / 네이티브 도구)로 모아야 합니다.

| 변경 | 전 | 후 |
|------|-----|-----|
| 호출 표면 | 스크립트별로 제각각 argv | **JSON-schema 계약** |
| 에러 채널 | stderr 텍스트 | **구조화 이벤트**(code, hint, retryable) |
| 인증 | 환경변수 제각각 | **시크릿 볼트 + 런타임 주입** |
| 버전 | 호스트 PATH | **도구 이미지 다이제스트 고정** |

**핵심**: 도구는 *얇고, 서명되고, 버전 고정*. 스킬 재현성은 도구 결정성에 전적으로 의존합니다.

### ③ 상태 & 메모리 모델 이원화

```
┌─────────────────────────┐     ┌─────────────────────────┐
│  시스템 상태 (Facts)     │     │  에이전트 기억 (Memory)  │
│  DB, 큐, k8s, 레지스트리│     │  스킬 리파인먼트·선호도  │
│  권위 있음, 외부 도구로  │ ≠   │  사용자 문맥·실패 이력    │
│  변경                   │     │                         │
└─────────────────────────┘     └─────────────────────────┘
```

- 시스템 상태는 **여전히 DB/k8s가 진실의 원천**. 스킬이 이를 캐시하거나 역전시키지 못하게 막아야 합니다.
- 에이전트 메모리(학습 루프 산출물)는 별도 저장소(`~/.hermes/memory/`)에 격리. **도메인 데이터와 뒤섞지 않습니다.**

::: warning 안티패턴
"빠르니까" 상품 정보를 스킬 본문에 하드코딩하는 사례가 흔합니다. 6개월 뒤 가격이 바뀌면 스킬이 거짓말을 시작합니다. **가변 사실은 도구로 조회, 불변 지식만 스킬 본문**.
:::

### ④ 관찰성 & 감사 통합

레거시 스크립트 로그와 스킬 실행 트레이스를 **한 뷰로 병합**할 수 있어야 운영이 가능합니다.

- **OpenTelemetry**로 스킬 실행 span + 도구 호출 span 표준화
- Loki/ClickHouse에 `skill_run_id` 태그로 조인
- `hermes skills trace --format otlp` 를 CI 워커/배포 파이프라인에 사이드카로 붙임
- 감사 로그(append-only)는 SIEM으로 forward, **SBOM 다이제스트**와 **승인자**가 동봉되어야 컴플라이언스 통과

### ⑤ 정책·승인 레이어 (Policy-as-Code)

사람 승인을 "스킬의 `safety.approval`" 하나로 통일할 수 없는 조직이 많습니다. OPA/Rego를 **중간 게이트**로 넣어 기존 거버넌스(ServiceNow, 변경 자문위원회)와 물립니다.

```rego
package hermes.skills

# 프로덕션 Kubernetes 변경은 CAB 티켓이 필수
deny[msg] {
  input.skill.name == "k8s-apply"
  input.params.cluster == "prod"
  not input.context.cab_ticket
  msg := "CAB 티켓 없이 prod 클러스터 변경 불가"
}
```

정책은 **스킬 외부**에 살아야 합니다. 스킬 저자가 바꿀 수 없고, 보안팀이 코드로 관리.

## Before / After 참조 아키텍처

```
┌─────────────────────────────────────────────────────────────┐
│  BEFORE — 스크립트 중심                                     │
│                                                             │
│  user/cron/webhook ──▶ orchestrator(Jenkins) ──▶ shell      │
│                              │                   scripts    │
│                              ▼                              │
│                         artifacts, logs (흩어짐)            │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  AFTER — 스킬 중심                                          │
│                                                             │
│  trigger ──▶ Hermes Runtime ──▶ Policy Engine (OPA)         │
│                   │                    │                    │
│                   ▼                    ▼ (allow/deny)       │
│           Skill selection ──▶ Skill body (decisions)        │
│                                    │                        │
│                                    ▼                        │
│                            Tool Layer (MCP / binaries)      │
│                                    │                        │
│                                    ▼                        │
│                     Execution Backend (local/docker/k8s)    │
│                                    │                        │
│                ┌───────────────────┼───────────────────┐    │
│                ▼                   ▼                   ▼    │
│          Audit Log          Metrics / OTLP      Memory Store│
└─────────────────────────────────────────────────────────────┘
```

## 조직 영향 — RACI 재정의

| 역할 | 전 | 후 |
|------|-----|-----|
| **플랫폼 팀** | CI/CD 파이프라인 유지 | 도구 레이어·정책 엔진·감사 인프라 소유 |
| **프로덕트 팀** | 자팀 스크립트 관리 | **스킬 저자**, 매개변수·테스트 책임 |
| **보안 팀** | 사후 감사 | 정책 코드 소유, 사전 Rego 규칙 |
| **SRE** | 런북 실행 | 런북 → 스킬화, 인시던트 시 스킬 호출 |
| **개발자** | bash를 씀 | **자연어로 스킬 호출** + 필요 시 스킬 저술 |

**가장 큰 변화**: 바이브가 "스크립트를 짠다"에서 "스킬과 도구의 경계를 설계한다"로 이동합니다.

## 리스크와 안티패턴

::: danger 하지 말 것
- **빅뱅 교체** — 반드시 shim → 판단 추출 → 오케스트레이션 순. 한 번에 갈아엎으면 롤백 불가
- **도구 없이 스킬만** — 스킬이 자연어로 부작용을 내지 못하게. 부작용은 **반드시** 도구로
- **정책을 스킬 안에 박기** — 거버넌스가 코드 리뷰 없이 바뀌면 사고의 씨앗
- **관찰성 미완비 상태의 폐기(sunset)** — 잔존 호출 지표 없이 삭제하면 깜깜 장애
- **가변 사실의 스킬화** — 가격·정책·사용자 데이터는 도구 조회로
:::

## 로드맵 템플릿 (분기 단위)

| 분기 | 목표 | 지표 |
|------|------|------|
| **Q1** | 인벤토리 + 상위 10개 shim화 | shim 커버리지, 실행 로그 수집률 |
| **Q2** | 도구 레이어 통합 (MCP화) + 정책 엔진 도입 | 도구 계약 표준화율, 정책 차단률 |
| **Q3** | 판단형 스킬 3종 프로덕션 | 판단 정확도, 인간 개입 감소율 |
| **Q4** | 레거시 스크립트 30% 폐기 | sunset 비율, 평균 복구 시간(MTTR) |

## 마이그레이션 체크리스트

- [ ] 스크립트 인벤토리 테이블 작성 (판단 지점 수 포함)
- [ ] Tool vs Skill 경계 문서화
- [ ] Shim 스킬로 감싸기 + 관찰성 수집
- [ ] `skills-lock.yaml` 커밋, CI에서 `hermes skills sync`
- [ ] OPA 정책 레포 분리, CODEOWNERS 보안팀
- [ ] OTLP export 구성, SIEM에 감사 로그 forward
- [ ] sunset 일정 + 잔존 호출 알람
- [ ] 팀별 스킬 저작 가이드 교육

---

::: tip 함께 보기
- [스킬 시스템](/features/skills) — 스킬 구조·로딩·관리 전반
- [학습 루프](/features/learning-loop) — 스킬이 자율 진화하는 원리
- [시스템 아키텍처](/advanced/architecture) — Hermes 런타임 내부
- [실행 환경](/advanced/execution-backends) — local/docker/ssh/modal/daytona
- [보안 체계](/advanced/security) — 샌드박스·승인·감사
:::
