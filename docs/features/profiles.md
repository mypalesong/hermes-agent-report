# 프로파일 시스템

<div class="badge-box">
  <span class="badge-red">v0.6.0+</span>
  <span class="badge-teal">Multi-Instance</span>
  <span class="badge-gold">Full Isolation</span>
</div>

> v0.6.0("multi-instance release")에서 도입된 프로파일 시스템은 **하나의 호스트에서 여러 완전히 독립된 Hermes 인스턴스**를 운영하는 방법입니다. 업무용·개인용, 클라이언트 A·B, 로컬·프로덕션을 동일 머신에서 분리해 쓰는 실무 요구에 대한 답입니다.

## 왜 프로파일인가

단일 `~/.hermes/`를 공유하면 불가피한 충돌이 생깁니다:

<dl class="kv">
  <dt>메모리 누출</dt><dd>업무 메모가 개인 대화에, 클라이언트 A의 맥락이 B에 섞임</dd>
  <dt>자격 증명 혼선</dt><dd>여러 API 키를 한 프로파일에 몰아넣다가 잘못된 청구</dd>
  <dt>스킬 충돌</dt><dd>프로젝트별 규약이 다른데 같은 스킬 이름으로 덮어씀</dd>
  <dt>보안 정책 차이</dt><dd>로컬은 관대, 프로덕션은 엄격 — 한 파일로 관리 불가</dd>
  <dt>모델 예산</dt><dd>개인은 저렴한 모델, 업무는 고급 모델 — 설정 토글 번거로움</dd>
</dl>

프로파일은 각 맥락에 **완전히 독립된 `~/.hermes/profiles/<name>/`** 디렉토리를 부여합니다.

## 디렉토리 구조

```
~/.hermes/
├── profiles/
│   ├── work/
│   │   ├── .env
│   │   ├── config.yaml
│   │   ├── SOUL.md
│   │   ├── USER.md
│   │   ├── MEMORY.md
│   │   ├── state.db
│   │   ├── skills/
│   │   ├── commands/
│   │   ├── plugins/
│   │   └── logs/
│   ├── personal/
│   │   └── ... (동일 구조, 완전 분리)
│   ├── client-acme/
│   │   └── ...
│   └── research/
│       └── ...
├── active-profile                # 현재 활성 프로파일 이름
└── shared/                       # 프로파일 간 공유 (명시적)
    └── trajectories/
```

각 프로파일은 **자체 메모리·세션·스킬·자격 증명**을 가지며, Hermes가 한 번에 한 프로파일로만 동작합니다.

## 프로파일 CLI

```bash
# 생성
hermes profile create work
hermes profile create personal
hermes profile create client-acme --from work    # work 설정을 복사

# 목록
hermes profile list
# NAME           ACTIVE   CREATED       SESSIONS  SKILLS  SIZE
# work           ✓        2026-03-30    142       18      340MB
# personal                2026-03-30     23        4       45MB
# client-acme             2026-04-02     67       12      180MB
# research                2026-04-05     12        2       80MB

# 전환
hermes profile switch personal
hermes profile current
# → personal

# 일회성 실행 (전환 없이)
hermes --profile research "최신 RAG 논문 요약해줘"

# 삭제
hermes profile delete old-client --confirm

# 내보내기 / 가져오기
hermes profile export work > work-backup.tar.gz
hermes profile import work-backup.tar.gz --as work-restored

# 이름 변경
hermes profile rename client-acme acme-retained
```

## 프로파일별 설정

각 프로파일의 `config.yaml`은 **완전히 독립**이므로 서로 다른 모델·도구셋·보안 정책을 가질 수 있습니다.

### work 프로파일

```yaml
# ~/.hermes/profiles/work/config.yaml
model: openrouter/anthropic/claude-3-5-sonnet
model_chain:
  - openrouter/anthropic/claude-3-5-sonnet
  - openai/gpt-4o
  - nous/hermes-3-llama-3.1-70b           # 폴백

security:
  approval_required: true
  dm_pairing: true
  sanitize:
    enabled: true

memory:
  mode: hybrid
  honcho:
    workspace: work-enterprise

tools:
  enabled: [file-*, code-execution, git-*, shell-execute, web-search]
  disabled: [image-generation, tts]

execution:
  backend: docker
```

### personal 프로파일

```yaml
# ~/.hermes/profiles/personal/config.yaml
model: nous/hermes-3-llama-3.1-8b           # 저렴
model:
  auxiliary:
    vision: nous/mimo-v2-pro                # 무료

security:
  approval_required: false                  # 개인 머신, 편의 우선

memory:
  mode: local

tools:
  enabled: [*]                              # 모두 허용

execution:
  backend: local
```

### client-acme 프로파일

```yaml
# ~/.hermes/profiles/client-acme/config.yaml
model: openrouter/anthropic/claude-3-5-sonnet

security:
  approval_required: true
  network:
    mode: strict                            # 화이트리스트만
    allowlist:
      - "api.acme.com"
      - "github.com/acme-inc/*"

skills:
  scope: profile                            # 이 프로파일만
  path: ~/.hermes/profiles/client-acme/skills

# 클라이언트 워크스페이스에 고정
default_cwd: ~/work/clients/acme
```

## 프로파일 vs 컨텍스트 파일

`<proj>/.hermes/context.yaml`과 헷갈릴 수 있으므로 경계를 명확히 합니다.

| 항목 | 프로파일 | 프로젝트 컨텍스트 |
|------|---------|----------------|
| **범위** | 사용자 전역 | 특정 프로젝트 디렉토리 |
| **전환** | 명시적 (`hermes profile switch`) | 디렉토리 이동으로 자동 |
| **저장소 분리** | 완전 (메모리·세션·스킬 모두) | 설정만 오버라이드 |
| **사용 사례** | 인격·조직·고객 분리 | 같은 프로파일 내 프로젝트 규약 |

**조합해서 쓰는 것이 일반적**입니다:

```
[프로파일: work] 이 활성화됨
    ↓
~/work/projects/acme-web로 cd
    ↓
프로파일 = work, 추가로 acme-web/.hermes/AGENTS.md·context.yaml 주입
    ↓
두 레이어가 합쳐져 최종 동작 결정
```

## 환경별 프로파일 패턴

### 패턴 1 · local / ci / prod-debug

개발 단계별 분리.

```bash
hermes profile create local
hermes profile create ci
hermes profile create prod-debug
```

```yaml
# profiles/local/config.yaml
security: { approval_required: false }
execution: { backend: local }

# profiles/ci/config.yaml  
security: { approval_required: true }
tools: { disabled: [shell-execute, file-write] }
execution: { backend: docker }

# profiles/prod-debug/config.yaml
security:
  approval_required: true
  dm_pairing: true
  network: { mode: strict, allowlist: [...] }
execution: { backend: ssh, ssh: { host: prod-jumpbox } }
model: openrouter/anthropic/claude-3-5-sonnet
```

```bash
# CI 파이프라인에서
hermes --profile ci "lint 이슈 전체 수정"

# 프로덕션 디버깅 세션
hermes --profile prod-debug
```

### 패턴 2 · 다중 클라이언트 (컨설팅)

클라이언트마다 격리된 맥락과 자격 증명.

```bash
for client in acme globex initech; do
    hermes profile create "client-$client"
done
```

각 클라이언트의 자격 증명과 스킬이 완벽히 분리됩니다. 실수로 다른 클라이언트의 API 키가 새어 나갈 수 없습니다.

### 패턴 3 · 모델 실험

같은 작업을 여러 모델로 비교.

```bash
hermes profile create test-claude --model openrouter/anthropic/claude-3-5-sonnet
hermes profile create test-gpt --model openai/gpt-4o
hermes profile create test-gemini --model google/gemini-2.0-flash

# 같은 작업을 세 번
for p in test-claude test-gpt test-gemini; do
    hermes --profile "$p" --non-interactive < task.md > "output-$p.md"
done
```

## 공유 리소스 (`shared/`)

특정 자원은 프로파일 간 공유가 편리할 수 있습니다.

```yaml
# ~/.hermes/profiles/work/config.yaml
shared:
  trajectories: true          # 학습 데이터 공유
  plugins: [metrics, audit]    # 공통 관측성
```

`~/.hermes/shared/` 디렉토리에 두고 각 프로파일이 심볼릭 링크 또는 명시적 선언으로 접근합니다. 기본값은 **완전 격리** — 공유는 옵트인.

## 동시 실행

여러 프로파일을 **동시에** 실행할 수 있습니다(예: CLI와 API 서버를 다른 프로파일로).

```bash
# 터미널 1: 업무 CLI
hermes --profile work

# 터미널 2: 개인 API 서버 (다른 포트)
hermes --profile personal serve --port 8081

# 터미널 3: 클라이언트 게이트웨이
hermes --profile client-acme gateway slack
```

각각 독립 프로세스, 독립 state.db, 독립 세션.

## 프로파일 간 이동 (Migration)

```bash
# 스킬 이동
hermes skills move release-flow \
  --from work \
  --to client-acme

# 메모리 섹션 복사
hermes memory copy "AWS 배포 설정" \
  --from work \
  --to client-acme

# 전체 내보내기 후 가져오기
hermes profile export work --exclude state.db > work-base.tar.gz
hermes profile import work-base.tar.gz --as new-client
```

`--exclude state.db`로 대화 히스토리는 빼고 **설정과 스킬만** 복제하는 것이 일반적 패턴.

## 자격 증명 격리

프로파일별 `.env`는 **절대 섞이지 않습니다**.

```bash
~/.hermes/profiles/work/.env
# ANTHROPIC_API_KEY=sk-ant-work-...
# GITHUB_TOKEN=ghp_work-...
# SLACK_BOT_TOKEN=xoxb-work-...

~/.hermes/profiles/personal/.env
# ANTHROPIC_API_KEY=sk-ant-personal-...
# TELEGRAM_BOT_TOKEN=personal-bot-...
```

```bash
# 파일 권한 설정 (각 프로파일마다)
chmod 600 ~/.hermes/profiles/*/.env
```

## 프로파일 + 게이트웨이

한 사용자가 **여러 프로파일을 동시에 게이트웨이로** 노출할 수 있습니다.

```bash
# work 프로파일 → 회사 Slack
hermes --profile work gateway slack --detach

# personal 프로파일 → 개인 Telegram
hermes --profile personal gateway telegram --detach

# client-acme → 클라이언트 전용 Signal 봇
hermes --profile client-acme gateway signal --detach
```

각 게이트웨이는 해당 프로파일의 메모리·스킬·권한을 사용하므로 **완전 분리된 봇 세 개가 같은 호스트에서** 동작하는 셈입니다.

## 프로파일 + API 서버

OpenAI 호환 API 서버를 프로파일별로 포트 분리.

```bash
hermes --profile work serve --port 8080
hermes --profile personal serve --port 8081
hermes --profile client-acme serve --port 8082
```

각 포트가 독립된 에이전트 컨텍스트를 서빙합니다. nginx/traefik 앞단에서 라우팅.

## 백업 & 복구

```bash
# 개별 프로파일 백업
hermes profile export work > ~/backup/hermes-work-2026-04-11.tar.gz

# 전체 프로파일 백업 (모두)
tar czf ~/backup/hermes-all-$(date +%Y%m%d).tar.gz ~/.hermes/

# 복구
hermes profile import ~/backup/hermes-work-2026-04-11.tar.gz
```

주기적 백업을 크론 작업으로:

```
"매일 자정에 모든 Hermes 프로파일을 백업하여 S3로 업로드"
```

## 설계 원칙

::: tip 프로파일 잘 쓰기
- **맥락이 진짜로 섞이면 곤란할 때만** 프로파일을 만드세요. 과도한 분리는 관리 부담
- **자격 증명 분리**가 가장 강력한 이유. 특히 여러 조직·클라이언트 다룰 때
- **프로파일 이름 규칙** 정하기 — `work`, `personal`, `client-<name>`, `env-<name>`
- **공유 리소스는 명시적으로** — 기본 완전 격리, 필요할 때만 opt-in
- **git 관리** — 각 프로파일의 `config.yaml`, `SOUL.md`, `commands/`, `skills/`를 dotfiles 레포로
:::

::: warning 주의
- 프로파일을 **너무 많이** 만들면 오히려 혼란. 5개 이하 권장
- 삭제는 비가역 — `hermes profile export`로 백업 후 삭제
- 프로파일 간 **수동 파일 복사**는 피할 것. `hermes profile` 명령을 사용
:::

---

::: tip 연결 문서
- 단일 프로파일 내 프로젝트 분리 → [프롬프트 관리](/reusability/prompts)
- 환경별 설정 패턴 → [재사용성 패턴](/reusability/patterns#패턴-7-환경별-프로파일-profiles)
- API 서버와의 조합 → [API 서버](/features/api-server)
- 게이트웨이와의 조합 → [멀티 플랫폼 게이트웨이](/features/gateway)
:::
