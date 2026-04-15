# 메모리 관리

<div class="badge-box">
  <span class="badge-red">Persistent</span>
  <span class="badge-teal">Cross-Session</span>
  <span class="badge-gold">Honcho Integration</span>
  <span class="badge-green">Dialectic Modeling</span>
</div>

> 메모리는 에이전트가 **대화를 넘어 지속되는 사실과 사용자 모델**을 저장하는 곳입니다. 스킬이 *방법*을, 프롬프트가 *원칙*을 다룬다면, 메모리는 *맥락과 사실*을 다룹니다.

## 메모리 vs 스킬 vs 프롬프트

세 가지가 자주 혼동되므로 경계를 먼저 긋고 갑니다.

| 자산 | 저장하는 것 | 전형적 내용 | 수명 |
|------|-----------|-----------|------|
| **프롬프트** | 원칙·성격·규약 | "코드는 실행 가능하게, 추측은 표시해서" | 긴 — 분기~년 |
| **스킬** | 절차적 지식 | "Docker 빌드 → ECR 로그인 → 푸시 → 검증" | 긴 — 분기~년 |
| **메모리** | 사실·맥락·선호 | "이 프로젝트는 eu-west-2 리전, 배포는 금요일 금지" | 중간 — 일~월 |
| **세션 히스토리** | 현재 대화 | "방금 로그인 버그를 고쳤다" | 짧음 — 턴 |

## 플러거블 메모리 프로바이더 (v0.7.0+)

v0.7.0("resilience release")에서 메모리 시스템이 **플러거블 인터페이스**로 재설계되었습니다. 기본 Honcho 외에 벡터 스토어, 커스텀 백엔드로 교체할 수 있습니다.

```yaml
memory:
  provider: honcho              # honcho | vector | custom | hybrid | local
```

### 공식 프로바이더

| 프로바이더 | 특성 | 적합한 경우 |
|----------|------|------------|
| `honcho` | 변증법적 사용자 모델링 | 개인화가 중요한 대화 |
| `hybrid` | 로컬 파일 + Honcho 병행 | 대부분의 사용자 (기본값) |
| `local` | 파일 기반만 | 오프라인, 엄격한 프라이버시 |
| `vector` | 벡터 스토어 (ChromaDB, Qdrant, Weaviate) | 대규모 FAQ, 의미 검색 중심 |
| `postgres` | Postgres + pgvector | 수평 확장, 팀 공유 |
| `custom` | 사용자 구현 | 고유 요구사항 |

### 벡터 프로바이더 예시

```yaml
memory:
  provider: vector
  vector:
    backend: chromadb
    path: ~/.hermes/chroma
    collection: hermes-main
    embedding:
      model: text-embedding-3-small
      dimensions: 1536
    top_k: 8
    score_threshold: 0.75
```

### 커스텀 프로바이더 구현

```python
# ~/.hermes/plugins/my_memory.py
from hermes.memory import MemoryProvider, MemoryRecord

class MyCustomMemory(MemoryProvider):
    name = "custom"
    
    async def write(self, record: MemoryRecord):
        # 커스텀 저장 로직
        ...
    
    async def search(self, query: str, limit: int = 10) -> list[MemoryRecord]:
        # 커스텀 검색 로직
        ...
    
    async def snapshot(self, scope: str) -> str:
        # 시스템 프롬프트 주입용 요약
        ...
```

## 세 가지 메모리 모드

```yaml
memory:
  mode: hybrid    # hybrid | honcho | local
```

### Hybrid 모드 (권장 기본값)

로컬 파일과 Honcho 서비스를 병행합니다. 대부분의 사용자에게 적합합니다.

```
[로컬 파일]            [Honcho 서비스]
 MEMORY.md   ◀───동기화───▶ Agent Peer DB
 USER.md     ◀───동기화───▶ User Peer DB
  │                         │
  ▼                         ▼
즉각 접근, 오프라인        고급 사용자 모델링,
감사/버전 관리 용이       비동기 프리페치
```

### Honcho 전용

모든 메모리를 Honcho에 위임. 파일은 읽기 전용 캐시로만 사용.

```yaml
memory:
  mode: honcho
  honcho:
    endpoint: https://honcho.dev
    workspace: my-workspace
```

멀티 디바이스에서 같은 메모리를 공유하려면 적합합니다.

### Local 전용

파일 기반만. 네트워크 불가 환경, 엄격한 프라이버시 요구, 감사 용이성.

```yaml
memory:
  mode: local
```

## 메모리의 물리적 저장 구조

```
~/.hermes/
├── SOUL.md              # 에이전트 페르소나 (프롬프트 레이어)
├── USER.md              # 사용자 프로필 (학습됨)
├── MEMORY.md            # 에이전트 큐레이션 메모
├── memory/              # 토픽별 상세 메모 (큰 것은 분리)
│   ├── aws_setup.md
│   ├── team_conventions.md
│   └── incidents/
│       └── 2026-03-outage.md
├── state.db             # 세션 히스토리 (SQLite)
└── honcho_cache/        # Honcho 캐시 (hybrid/honcho 모드)
```

프로젝트 스코프로 메모리를 분리할 수도 있습니다.

```
<proj>/.hermes/
├── AGENTS.md            # 프롬프트 레이어
└── memory/
    └── project_specific.md   # 이 프로젝트에서만 유효한 사실
```

## MEMORY.md 예시

에이전트가 자율적으로 큐레이션하는 메모의 실제 모습:

```markdown
---
last_curated: 2026-04-09T18:30:00Z
nudge_count: 47
scope: global
---

# Agent Memory

## 사용자 작업 환경
- 주 IDE: VS Code, 터미널: zsh + starship
- 로컬: macOS 14, 배포: Linux (Ubuntu 22.04)
- Node는 pnpm, Python은 uv

## 최근 자주 다룬 프로젝트
- `acme-web` — Next.js 14, Prisma, staging-first 워크플로
- `acme-api` — FastAPI + SQLAlchemy, 비동기 전역 규칙
- `acme-ml` — vLLM 서빙, H100 2대

## 자주 사용하는 명령
- `pnpm test:unit -- --watch`
- `kubectl -n prod logs -l app=api --tail=200`
- `uv run pytest -x --lf`

## 주의 사항 (에이전트에게)
- main 직접 푸시 금지, 항상 PR
- `.env.local` 커밋 방지, `.env.example`과 diff로 유지
- 금요일 오후 4시 이후 프로덕션 배포 금지 (팀 규칙)

## 최근 결정·변경
- [2026-04-05] Redis 캐시 TTL을 24h → 6h로 (hit rate 이슈)
- [2026-04-07] GPT-4o → Claude 3.5 Sonnet로 주 모델 전환 (코드 품질)

## 사용자가 반복 지적한 것
- "코드 주석 너무 많이 달지 말 것, 네이밍으로 설명"
- "요약에 '성공적으로' 같은 수식어 쓰지 말 것"
```

::: info 왜 Markdown인가
JSON이나 DB 대신 Markdown을 쓰는 이유:
1. **사람이 직접 읽고 수정**할 수 있음 — 잘못된 메모를 지우기 쉬움
2. **git 친화적** — diff가 읽히고 rollback 가능
3. **LLM 친화적** — 구조화된 파싱 없이 그대로 프롬프트에 주입
4. **이식성** — 다른 도구로 이동해도 내용이 살아남음
:::

## 메모리 넛지 (Memory Nudge)

에이전트는 매 턴 자동으로 메모리를 업데이트하지 않습니다 — 토큰이 비싸기 때문입니다. 대신 **주기적 넛지(nudge)**를 받습니다.

```yaml
memory:
  nudge_interval: 10      # 10턴마다 큐레이터 실행
  nudge_on_session_end: true
  nudge_threshold:
    min_novelty: 0.4      # 새 정보가 이 수준 이상일 때만
```

넛지 시 에이전트가 수행하는 작업:

1. **최근 N턴 스캔** — 사실·결정·사용자 교정을 찾음
2. **기존 MEMORY.md와 대조** — 중복 제거, 모순 해결
3. **새 정보 추가** — 섹션별로 분류 저장
4. **오래된 정보 정리** — 더 이상 유효하지 않은 사실 제거
5. **USER.md 업데이트 제안** — 선호도·습관 변화가 감지되면

넛지는 **비동기**이므로 대화 지연 없이 백그라운드에서 실행됩니다.

## 메모리 vs 학습 루프

둘은 자주 헷갈리지만 다른 것을 다룹니다.

```
┌────────────────────────────────────┐
│     같은 트라젝토리 데이터          │
└────────────────────────────────────┘
          │                │
          ▼                ▼
  ┌────────────┐    ┌────────────┐
  │ 학습 루프  │    │  메모리    │
  │ 큐레이터   │    │  큐레이터  │
  └────────────┘    └────────────┘
          │                │
          ▼                ▼
    "방법"을 추출      "사실"을 추출
          │                │
          ▼                ▼
    SKILL.md 파일     MEMORY.md 파일
```

<dl class="kv">
  <dt>학습 루프가 잡는 것</dt><dd>"ECR 배포는 이렇게 한다" — 재현 가능한 절차</dd>
  <dt>메모리가 잡는 것</dt><dd>"이 팀의 ECR 레지스트리는 123.dkr... 이다" — 맥락 사실</dd>
</dl>

스킬이 "함수"라면 메모리는 "함수에 넘길 기본값"에 가깝습니다.

## Honcho 변증법적 사용자 모델링

Honcho는 이 프로젝트의 가장 독특한 컴포넌트입니다. 단순한 "사용자 선호 저장소"가 아니라, **변증법적(dialectic) 추론**으로 사용자 모델을 만듭니다.

### 변증법 3단계

```
[테제 Thesis]
명시적 선언
"나는 간결한 답을 선호한다"

       ▼

[안티테제 Antithesis]
관찰된 행동
"하지만 복잡한 주제에서는 3번 되물어본다"

       ▼

[진테제 Synthesis]
통합된 이해
"짧은 답을 기본으로 하되, 복잡한 주제는 처음부터
 간결하지만 전제를 명시해 되물음을 줄여라"
```

단순한 key-value 선호 저장보다 **상황 적응적**입니다.

### 구현 특징

<dl class="kv">
  <dt>비동기 프리페치</dt><dd>턴 종료 시 다음 턴 예측 컨텍스트를 백그라운드 로드 → 체감 지연 0</dd>
  <dt>동적 추론 레벨</dt><dd>입력 길이·복잡도에 따라 Honcho 추론 깊이 자동 조절</dd>
  <dt>피어별 메모리</dt><dd>에이전트 피어 / 사용자 피어 각각 독립 DB</dd>
  <dt>AI 피어 identity</dt><dd>에이전트 자신도 Honcho의 피어. SOUL.md를 seed로 사용</dd>
</dl>

### Honcho 설정

```yaml
memory:
  mode: hybrid
  honcho:
    endpoint: https://honcho.dev
    workspace: ${HONCHO_WORKSPACE}
    prefetch: true
    reasoning_level: auto       # auto | minimal | standard | deep
    agent_peer:
      observe_me: true
      identity_seed: ~/.hermes/SOUL.md
    user_peer:
      dialectic: true
      decay_days: 90            # 90일 이상 미관찰 사실은 신뢰도 감소
```

## 세션 네이밍 전략

Honcho 통합 시 **어떤 대화를 하나의 세션으로 묶을 것인가**가 중요합니다.

| 전략 | 동작 | 적합한 경우 |
|------|------|------------|
| **per-directory** | 현재 디렉토리 → 세션 ID | 프로젝트별 맥락 분리 |
| **global** | 단일 세션 | 어시스턴트가 일상 대화 대부분 |
| **manual** | 사용자 지정 | 특정 주제 집중 |
| **title-based** | 대화 주제 → 세션 ID | 토픽별 분류 |
| **per-project-hash** | git remote URL 해시 | 팀 공유 프로젝트 |

```yaml
memory:
  session:
    strategy: per-directory
    fallback: global           # 프로젝트 밖일 때
```

per-directory가 가장 일반적으로 유용합니다 — 같은 프로젝트에서는 맥락이 이어지고, 다른 프로젝트로 가면 자동으로 분리됩니다.

## 세션 스토어 내부 (hermes_state.py)

공식 아키텍처 문서에서 확인된 세션 저장소의 **실제 구현 특징**.

### SQLite + FTS5

```
agent/hermes_state.py
    │
    ├─ SQLite 단일 파일
    ├─ FTS5 가상 테이블 (전문 검색 엔진)
    ├─ 대화 계보 추적 (parent/child 포인터)
    ├─ 압축 이벤트 전후 보존
    ├─ 플랫폼별 네임스페이스 격리
    └─ 원자적 쓰기 + 경합 처리
```

### 대화 계보(Lineage) 추적

Hermes는 `/compress` 같은 컨텍스트 압축 이벤트가 있어도 **원본 턴을 완전히 지우지 않습니다**. 각 턴이 parent/child 포인터를 가져 "압축 전의 원본 대화"를 추적할 수 있습니다.

```
Turn 1 ← Turn 2 ← Turn 3 ← [/compress] ← Turn 4 ← Turn 5
                                │
                                ▼
                     Compressed Summary (Turn 3.5)
                                │
                                ▼
                     Turn 4 sees "Turn 3.5 + Turn 4"
                     but Turn 1-3 are still queryable
```

이 구조 덕분에 과거 대화의 **정확한 원본**을 검색할 수 있고, 압축된 요약만 남아있는 다른 에이전트 시스템과 차별화됩니다.

### 플랫폼별 격리

하나의 `state.db` 파일에 CLI, Telegram, Discord, Slack 세션이 공존해도 각각 독립 네임스페이스로 관리됩니다. 동시에 여러 게이트웨이가 같은 DB를 읽고 쓰므로 원자적 쓰기가 필수이며, 이것도 구현되어 있습니다.

### 개념 테이블

공식 DDL은 공개되지 않았으나 문서 언급에서 파악되는 주요 테이블:

- `sessions` — 세션 메타
- `turns` — 턴 내용·도구 호출·비용·시간
- `turns_fts` (가상) — FTS5 인덱스
- `skill_usage` — 학습 루프 통계
- `trajectories` — 참조 포인터 (파일 기반 저장 추정)

## 전문 검색 (Full-Text Search)

과거 대화 전체에 대한 키워드·의미 검색.

```
> /memory search "redis timeout 문제"

📄 관련 세션 3건:
  1. [2026-03-15] production redis 연결 타임아웃 조사
     "timeout을 1s → 3s로 올리고 재시도 2회로 변경"
  
  2. [2026-03-22] redis cluster 모드 전환 논의
     "sentinel 대신 cluster로 전환 결정"
  
  3. [2026-04-02] redis 캐시 적중률 저하
     "TTL 24h → 6h, hot key 분산"

💡 종합 요약:
이 프로젝트는 최근 한 달간 Redis 관련 이슈 3건이 있었습니다.
핵심 변경: 타임아웃 상향, cluster 모드 전환, TTL 조정.
```

검색 엔진:

<dl class="kv">
  <dt>기본</dt><dd>SQLite FTS5 — 키워드 매칭, 빠름</dd>
  <dt>확장</dt><dd>로컬 임베딩 (sentence-transformers) — 의미 검색</dd>
  <dt>LLM 요약</dt><dd>결과를 맥락에 맞게 합성 — 리포트 생성</dd>
</dl>

## 메모리 감사 · 편집

메모리는 투명하게 관리되어야 합니다.

```bash
# 현재 메모리 스냅샷
cat ~/.hermes/MEMORY.md

# 특정 섹션 검색
hermes memory search "aws"

# 직접 편집
hermes memory edit                 # $EDITOR로 열기

# 특정 메모 제거
hermes memory remove --section "최근 결정·변경"

# 전체 리셋 (주의)
hermes memory reset --confirm

# 내보내기 / 가져오기
hermes memory export > backup.json
hermes memory import < backup.json

# 넛지 강제 실행
hermes memory curate

# 히스토리 (git)
cd ~/.hermes && git log --oneline MEMORY.md
```

## 프라이버시 · 보안

::: danger 메모리는 민감 정보를 흡수하기 쉽습니다
다음 항목을 정기적으로 확인하세요.

- **파일 권한** — `chmod 600 ~/.hermes/MEMORY.md`
- **시크릿 누수** — API 키·토큰이 본문에 들어가지 않았는지
- **민감 사실** — 내부 URL, 고객명, 개인정보
- **공유 금지 항목** — 팀 공유 시 `<proj>/.hermes/memory/` 별도 관리
- **Honcho 전송 내용** — hybrid/honcho 모드면 네트워크로 나감
:::

익명화 필터:

```yaml
memory:
  sanitize:
    enabled: true
    rules:
      - pattern: 'sk-[a-zA-Z0-9]{32,}'
        replace: '[REDACTED_API_KEY]'
      - pattern: 'Bearer [a-zA-Z0-9._-]+'
        replace: 'Bearer [REDACTED]'
      - pattern: '\d{3}-\d{2}-\d{4}'     # SSN 패턴
        replace: '[REDACTED]'
```

## 메모리 용량 관리

메모리가 무한정 커지면 주입 비용이 문제됩니다.

```yaml
memory:
  limits:
    max_markdown_size_kb: 50       # 이 이상이면 압축 유도
    max_topic_files: 100           # memory/ 하위 파일 수
    archive_after_days: 180        # 6개월 미변경 섹션 → archive/
```

자동 관리 외에도:

```bash
hermes memory compact              # LLM으로 중복·진부 정보 압축
hermes memory archive --older-than 90
hermes memory stats
```

출력 예:

```
📊 메모리 통계
  MEMORY.md:           12.4 KB
  memory/ 파일:        14개
  총 토큰 (주입 시):   3,840
  최근 90일 변경:      42 회
  압축 추천:           ❌ (아직 여유)
```

## 메모리를 잘 쓰는 10가지 원칙

1. **사실만 저장, 의견은 프롬프트로** — "이 라이브러리는 좋다" ✗, "버전 2.x는 CVE-xxx 영향" ✓
2. **출처와 날짜를 적을 것** — 미래의 당신이 "언제부터 맞는 말인가" 묻게 됨
3. **중복을 두려워 말 것** — 다른 섹션의 동일 사실은 컨텍스트로 인정
4. **리뷰 주기 정할 것** — 최소 한 달에 한 번 `hermes memory edit`
5. **프로젝트와 글로벌을 구분** — 한 레포에만 유효한 사실은 `<proj>/.hermes/`
6. **메모리에서 파생된 행동 지침은 프롬프트로 승격** — 반복 적용이 필요하면
7. **시크릿을 절대 쓰지 말 것** — 아무리 편해도
8. **넛지를 신뢰하되 검증** — 자동 큐레이션도 실수함
9. **아카이브를 활용** — 지운 것이 아니라 옮긴 것
10. **팀과 개인 메모리를 섞지 말 것** — AGENTS.md로 이동

---

::: tip 연결 문서
- 프롬프트 레이어와의 관계 → [프롬프트 관리](/reusability/prompts)
- 학습 루프에서 트라젝토리와 메모리가 어떻게 만나는지 → [학습 루프](/features/learning-loop)
- 스킬이 메모리를 참조하는 패턴 → [재사용성 패턴](/reusability/patterns) 패턴 5
:::
