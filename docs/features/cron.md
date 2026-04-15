# 크론 스케줄러

<div class="badge-box">
  <span class="badge-red">Automation</span>
  <span class="badge-teal">Natural Language</span>
  <span class="badge-gold">Cross-Platform</span>
</div>

> 크론 스케줄러는 에이전트를 **무인 실행 모드**로 전환하는 레이어입니다. 자연어로 스케줄을 정의하고, 트리거 시점에 에이전트가 지정된 작업을 수행하고, 결과를 임의의 플랫폼으로 라우팅합니다.

## 개요

전통적 cron이 "N분마다 쉘 스크립트 실행"이라면, Hermes 크론은 "N분마다 에이전트에게 작업 지시"입니다. 차이는 결정적입니다.

```
전통 cron:          Hermes cron:
─────────            ──────────
스크립트 작성        자연어로 지시
cron 표현식         자연어 또는 cron 표현식
실패 시 침묵        실패 시 에이전트가 진단·보고
결과는 로그 파일     결과는 원하는 채널로
```

자연어 예시:

```
"매일 오전 9시에 acme-api의 최근 1시간 에러 로그를 분석하고,
 critical 수준 이상이면 Slack #oncall 채널에 알림"
```

이 한 문장이 다음을 모두 포함합니다:

1. **스케줄** — 매일 9시
2. **작업** — 로그 분석
3. **대상** — acme-api, 최근 1시간
4. **필터** — critical 이상
5. **결과 라우팅** — Slack #oncall

## 자연어 스케줄링

### 시간 표현

| 한국어 | 영어 | 해석 |
|--------|------|------|
| "매일 오전 9시" | "every day at 9am" | `0 9 * * *` |
| "평일 오전 8시" | "every weekday at 8am" | `0 8 * * 1-5` |
| "30분마다" | "every 30 minutes" | `*/30 * * * *` |
| "매시 정각" | "every hour" | `0 * * * *` |
| "매주 금요일 오후 5시" | "every Friday at 5pm" | `0 17 * * 5` |
| "매월 1일 자정" | "first day of month at midnight" | `0 0 1 * *` |
| "매 2시간" | "every 2 hours" | `0 */2 * * *` |

### 지시 예시

```
"매일 오전 9시에 서버 상태 확인하고 결과 Slack에"
"30분마다 API 헬스체크, 이상 있으면 Telegram 알림"
"매주 월요일 10시에 'AI agent' 키워드로 arXiv 최신 논문 5개 요약하여 이메일"
"매월 1일에 지난 달 사용량 리포트 생성하여 PDF로 저장"
"평일 오후 6시에 미답변 GitHub 이슈 목록 Discord에 포스트"
```

에이전트는 이 지시를 다음으로 분해합니다:

```yaml
# 자동 생성된 크론 작업 명세
name: morning-server-check
schedule:
  cron: "0 9 * * *"
  timezone: Asia/Seoul
task:
  intent: "check server status"
  steps:
    - ssh-execute("systemctl status api-service")
    - ssh-execute("df -h")
    - ssh-execute("free -m")
    - analyze_output()
route:
  platform: slack
  channel: "#ops"
  template: "daily-health-report"
fail_policy:
  retry: 3
  backoff: exponential
  on_failure: notify-admin
```

## 직접 cron 표현식

자연어 대신 전통적 형식도 가능합니다.

```
사용자: "0 9 * * 1-5에 주간 리포트 생성"
에이전트: [cron 표현식 그대로 등록]
```

복잡한 스케줄이나 CI에서 정의할 때 유용합니다.

## 작업 관리

### 등록

자연어 또는 명시적 명령으로:

```
# 대화형
"매일 아침 9시에 배포 상태 점검해줘"

# CLI
hermes cron add \
  --name morning-deploy-check \
  --schedule "0 9 * * *" \
  --task "acme-web의 프로덕션 배포 상태를 확인하고 이상 있으면 Slack에"
```

### 목록 조회

```
사용자: "등록된 크론 작업을 보여줘"

에이전트:
📋 활성 크론 작업 (4개):

  1. morning-deploy-check       매일 09:00    배포 상태 점검
     마지막 실행: 2026-04-10 09:00:02 ✅
     다음 실행:   2026-04-11 09:00:00
     평균 소요:   4.2초  ·  성공률 98%

  2. api-healthcheck            30분마다      API 헬스체크  
     마지막 실행: 2026-04-10 12:00:00 ✅
     다음 실행:   2026-04-10 12:30:00

  3. weekly-backup              금 17:00      백업 실행
     마지막 실행: 2026-04-04 17:00:14 ✅
     다음 실행:   2026-04-11 17:00:00

  4. monthly-usage-report       매월 1일      사용량 리포트
     마지막 실행: 2026-04-01 00:00:23 ✅
     다음 실행:   2026-05-01 00:00:00
```

### 수정·삭제

```
# 대화로
"서버 체크를 오전 8시로 변경"
"api-healthcheck를 1시간마다로"
"monthly-report 작업 삭제"

# CLI
hermes cron update morning-deploy-check --schedule "0 8 * * *"
hermes cron pause api-healthcheck
hermes cron resume api-healthcheck
hermes cron delete monthly-report
```

## 백그라운드 작업 자동 알림 (v0.8.0+)

v0.8.0("intelligence release")의 **킬러 피처**. 크론처럼 스케줄된 작업뿐 아니라, 대화 중 시작한 **장시간 백그라운드 작업**이 끝나면 에이전트에게 자동으로 알립니다.

### 기본 사용

```
사용자: "pnpm test:e2e 실행해줘, 오래 걸리니까 백그라운드로"

에이전트: [테스트 스위트 시작, 백그라운드]
        "e2e 테스트를 백그라운드에서 시작했습니다 (PID 45678).
         완료되면 알려드릴게요. 다른 일 먼저 할까요?"

사용자: "그럼 login.ts 리팩터링 계속해줘"

에이전트: [리팩터링 작업 진행 중]
        ...
        [8분 후, 자동 알림 트리거]
        "리팩터링 중인데 잠시 중단할게요 — e2e 테스트가 방금 완료되었습니다.
         2개 실패: auth.spec.ts:42, checkout.spec.ts:88.
         원인을 먼저 봐야 할 것 같은데, 리팩터링 잠시 멈출까요?"
```

에이전트가 **폴링 없이** 결과를 이어받아 **능동적으로** 대화를 이어가는 것이 핵심입니다.

### 설정

```yaml
background:
  notify_on_complete:
    enabled: true                # 기본 true
    delivery:
      - in_session                # 현재 대화에 주입
      - gateway                   # 게이트웨이로 푸시 (오프라인일 때)
    channels:
      fallback: telegram:${ADMIN_TG_ID}
    notify_on:
      - completed
      - failed
      - timeout
    suppress_if_idle_longer_than_seconds: 0   # 0이면 항상 알림
    preserve_context: true         # 결과와 함께 원래 컨텍스트 복원
```

### 슬래시 명령으로 수동 제어

```
> /bg pnpm test:e2e --notify-on-complete
✓ Background task bg_01H... started
  PID: 45678
  Notify: in_session

> /bg list
ID        COMMAND                   STATUS    ELAPSED
bg_01H... pnpm test:e2e             running   4:23
bg_02H... docker build .            completed 1:42 ago

> /bg attach bg_01H...
[백그라운드 작업 출력을 실시간 탭]

> /bg cancel bg_01H...
```

### 크론 작업과의 통합

크론 작업도 완료 시 에이전트 세션에 자동 주입될 수 있습니다.

```yaml
cron:
  jobs:
    - name: nightly-model-training
      schedule: "0 2 * * *"
      task: "모델 학습 파이프라인 실행"
      notify_on_complete:
        target_session: per-user:${OWNER_TG_ID}
        message_template: |
          🧠 야간 모델 학습이 완료되었습니다.
          결과: {{result.summary}}
          loss: {{result.metrics.loss}}
          다음 단계를 추천해주세요.
```

사용자가 아침에 Telegram을 열면 에이전트가 이미 결과를 분석해 **다음 행동까지 제안**해 둔 상태입니다.

### 설계 철학

<div class="pull">
"폴링은 CPU를 먹고, 수동 확인은 주의를 먹는다" — 백그라운드 자동 알림은 <strong>작업의 자연스러운 경계에서 에이전트가 스스로 이어받는 것</strong>을 목표로 합니다. 사용자는 작업이 끝났는지 물을 필요가 없고, 에이전트는 polling 없이 대기합니다.
</div>

## 설정

```yaml
# ~/.hermes/config.yaml
cron:
  enabled: true
  timezone: Asia/Seoul           # 기본 타임존
  max_concurrent: 5              # 동시 실행 상한
  queue_mode: skip               # skip | queue — 겹칠 때 정책
  log_path: ~/.hermes/cron.log
  log_retention_days: 30
  
  retry:
    enabled: true
    max_attempts: 3
    backoff: exponential         # fixed | exponential
    initial_delay_seconds: 30
  
  failure_notification:
    enabled: true
    channel: telegram
    target: "${ADMIN_TELEGRAM_ID}"
  
  execution:
    backend: inherit             # 전역 execution 설정 사용
    # 또는 override
    # backend: modal
    # modal: { timeout: 600 }
```

## 무인 실행 모드

크론 작업은 사용자 입력 없이 실행됩니다 — 승인 요청을 할 대상이 없기 때문에 설정이 다릅니다.

```yaml
cron:
  headless:
    approval_policy: allowlist_only    # 명시적 허용만 실행
    allowed_tools:
      - web-search
      - file-read, file-write
      - shell-execute
      - ssh-execute
      - message-send
      - email-send
    blocked_tools:
      - file-delete
      - docker-manage             # 파괴적 가능성
    max_turns_per_task: 30        # 에이전트 루프 상한
    timeout_per_task_seconds: 600 # 10분
```

**원칙**: 크론에서 실행할 작업은 **결정론적이고 부작용이 제한된** 것이어야 합니다. 대화형 작업은 크론에 넣지 마세요.

## 크론 + 스킬 조합

가장 성숙한 패턴입니다. 크론은 **트리거**만, 실제 로직은 **스킬**에 위임.

```yaml
# .hermes/skills/oncall-triage/SKILL.md frontmatter
name: oncall-triage
description: |
  최근 N시간 동안의 에러 로그·메트릭·인시던트를 수집해
  critical 이슈를 요약하고 oncall 채널에 포스트
triggers:
  keywords: [oncall, triage, 인시던트]
  intent: ops-monitoring
parameters:
  - { name: window_hours, type: int, default: 1 }
  - { name: channel, type: string, default: "#oncall" }
```

크론 등록:

```
"매시간 oncall-triage 스킬을 window_hours=1로 실행"
```

이 패턴의 장점:

- 스킬은 **재사용 가능** (크론 외 수동 호출도 가능)
- 스킬의 `refinements`가 쌓여 **시간이 지나며 개선**
- 스킬에 `tests/`가 있으면 **무인 실행 전 회귀 검증 가능**
- 크론 작업은 한 줄 — 관리가 단순

## 크론 + 서브에이전트

병렬 점검 패턴.

```
"매일 오전 8시에 5개 마이크로서비스 헬스체크를 병렬로 실행하고,
 이상 있는 서비스만 Slack #ops에 알림"

크론 트리거 →
메인 에이전트 →
  spawn-subagent("auth-service 헬스체크") \
  spawn-subagent("api-service 헬스체크")   \
  spawn-subagent("worker-service 헬스체크") ─ 병렬
  spawn-subagent("gateway 헬스체크")        /
  spawn-subagent("cdn 헬스체크")           /
↓
이상 항목 필터링 →
message-send(slack, #ops, ...)
```

자세한 것은 [서브에이전트](/advanced/subagents) 참조.

## 실전 예시 모음

### DevOps 자동화

```
"매일 오전 8시에:
 1. 스테이징 서버 헬스체크
 2. 디스크 사용량 확인 (80% 초과 시 경고)
 3. 어제 배포된 서비스의 에러 로그 확인
 4. 결과를 Slack #devops에 보고"
```

```
"30분마다 프로덕션 API의 p99 레이턴시를 측정하고,
 500ms 초과가 3회 연속되면 PagerDuty로 알림"
```

### 리서치 자동화

```
"매주 월요일 오전 10시에:
 1. 'AI agent framework' 키워드로 arXiv·Hacker News 검색
 2. 상위 10개 결과를 중요도 순 정렬
 3. 각 항목을 2–3문장 요약
 4. Markdown으로 정리하여 이메일 발송"
```

### 데이터 파이프라인

```
"매시간:
 1. S3 incoming 버킷에서 새 데이터 파일 확인
 2. 새 파일이 있으면 parquet 변환 스크립트 실행
 3. 결과를 warehouse DB에 적재
 4. 적재 행 수와 소요 시간을 Slack #data에 보고"
```

### 개인 생산성

```
"평일 오후 5시 50분에:
 - 내일 캘린더 일정 확인
 - 안 끝난 GitHub 이슈 조회
 - 오늘 커밋 수 요약
 - 하루 리뷰 텍스트로 정리하여 텔레그램 전송"
```

## 실패 처리

크론 작업이 실패했을 때의 흐름:

```
작업 실행
    ↓
실패 감지
    ↓
[retry 정책 확인]
    ↓
ok?─── yes ──▶ 결과 라우팅
 │
 no
    ↓
[재시도 N회]
    ↓
모두 실패
    ↓
[failure_notification]
    - 관리자에게 알림
    - 실패 원인 첨부 (에러, 마지막 도구 결과)
    - 트레이스 링크 포함
    ↓
작업 로그 저장 (cron.log)
```

에이전트 기반이므로 **"왜 실패했는지"**에 대한 자연어 설명이 포함됩니다.

```
❌ daily-healthcheck 실패 (2026-04-10 09:00)

원인: ssh-execute 타임아웃
  명령: "ssh prod1 'systemctl status'"
  타임아웃: 30초 경과

추측: prod1 서버 응답 지연 또는 네트워크 문제
제안: 
  1. prod1 상태 확인
  2. SSH keepalive 설정 증가
  3. 필요 시 백업 서버로 전환

트레이스: hermes trajectory show tr_01H...
```

## 감사 & 히스토리

```bash
# 실행 이력
hermes cron history --last 7d

# 특정 작업의 이력
hermes cron history morning-deploy-check --last 30d

# 통계
hermes cron stats
# → 총 작업 수, 성공률, 평균 소요, 실패 원인 분포

# 실패만 필터
hermes cron history --status failed
```

## 설계 원칙

::: tip 크론 작업의 체크리스트
- [ ] **결정론적** — 같은 입력에 같은 출력
- [ ] **부작용 제한** — 무인 환경에서 가역 가능한 작업
- [ ] **실패 가시성** — 실패 알림이 실제 사람에게 도달
- [ ] **타임아웃** — 무한 대기 방지
- [ ] **매개변수화** — 하드코딩 대신 프로파일·환경변수
- [ ] **idempotent** — 두 번 실행해도 문제 없음
- [ ] **비용 인지** — 30분마다 GPT-4 호출하면 월 비용 계산
:::

::: warning 하지 말 것
- 파괴적 작업 무인 실행 (`rm`, `DROP`, 프로덕션 배포)
- 대화가 필요한 작업 (사용자 확인이 필요한 것)
- 너무 짧은 주기 (10초마다 같은 것은 애플리케이션 로직)
- 과도한 동시성 (max_concurrent 넘기면 큐가 쌓임)
:::

---

::: tip 연결 문서
- 서브에이전트와 병렬 처리 → [서브에이전트](/advanced/subagents)
- 결과 라우팅을 위한 게이트웨이 → [멀티 플랫폼 게이트웨이](/features/gateway)
- 스킬로 작업 재사용 → [스킬 시스템](/features/skills)
- 무인 실행 보안 → [보안 체계](/advanced/security)
:::
