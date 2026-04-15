# 기술 레퍼런스

<div class="badge-box">
  <span class="badge-red">Verified</span>
  <span class="badge-teal">v0.8.0 기준</span>
  <span class="badge-gold">Authoritative</span>
</div>

> 이 섹션은 GitHub 저장소(`NousResearch/hermes-agent`)와 공식 문서(`hermes-agent.nousresearch.com/docs`)를 직접 파싱하여 정리한 **검증된 레퍼런스**입니다. 다른 섹션은 개념·패턴·분석을 다루고, 여기서는 **"실제로 존재하는 것"**만 다룹니다.

## 이 섹션이 존재하는 이유

Hermes는 6주 동안 7번 릴리스했고, 기능 면적이 매우 넓습니다. 다른 섹션에서 개념을 배운 뒤 **"정확한 명령 이름·정확한 설정 키·정확한 기본값"**이 필요할 때 여기로 돌아오세요.

<dl class="kv">
  <dt>출처 원칙</dt><dd>README + 공식 docs + 저장소 파일 트리에서 직접 확인된 항목만 기재</dd>
  <dt>날짜</dt><dd>v0.8.0 (2026-04-08) 기준. 이후 변경은 <a href="/whats-new/">릴리스 타임라인</a>에서 확인</dd>
  <dt>불일치 처리</dt><dd>공식 문서 간 수치가 다르면 <strong>가장 구체적인 카운트</strong>를 채택하고 주석</dd>
  <dt>검증 안 된 것</dt><dd>"not found" 또는 "문서 미공개" 표기</dd>
</dl>

## 구성

- [**CLI 명령 전체 레퍼런스**](/reference/cli) — 모든 `hermes <sub>` 명령, 플래그, 슬래시 명령, 글로벌 옵션
- [**설정 및 환경 변수 레퍼런스**](/reference/config) — `~/.hermes/config.yaml`의 모든 키, 기본값, 환경 변수 전수
- [**아키텍처 내부 동작**](/reference/internals) — 엔트리 포인트, 레지스트리, SQLite 스키마, Tirith 스캐너, 플러그인 디스커버리

## 검증된 "진짜" 수치

널리 인용되는 수치들 중 **공식 문서에서 실제로 확인된** 값들:

| 항목 | 공식 값 | 출처 |
|------|--------|------|
| **내장 도구** | 47개 across 20 toolsets | `tools/registry.py` / 공식 아키텍처 문서 |
| **실행 백엔드** | 6종 (local, Docker, SSH, Daytona, Singularity, Modal) | README |
| **메시징 플랫폼** | 17개 (README는 "15+", 문서 index는 "15+", 실제 열거 17개) | 공식 messaging 문서 |
| **LLM 프로바이더** | ~8 명시 + "18+ services" 주장 | README + 아키텍처 문서 |
| **Web 백엔드** | 4개 (firecrawl, parallel, tavily, exa) | 공식 configuration 문서 |
| **TTS 엔진** | 4개 (edge, elevenlabs, openai, neutts) | 공식 configuration |
| **STT 엔진** | 3개 (local, groq, openai) | 공식 configuration |
| **플러그인 디스커버리 경로** | 3곳 | 공식 개발자 가이드 |

## 공식 문서에서 누락된 것

공식 문서가 **아직 커버하지 못한** 영역들 — 이 보고서의 개념 페이지들이 일부 보강합니다.

::: warning 문서 공백
- **스킬 작성 스펙** — `/docs/user-guide/skills`가 404. Skills Hub 카탈로그만 공개, 프론트매터 스키마·훅 이름 미공개
- **메모리 내부 형식** — `MEMORY.md`, `USER.md`, `SOUL.md` 파일 언급만 있고 스키마·수명 주기 문서 없음
- **MCP 통합 가이드** — CLI 서피스(`hermes mcp`)는 있으나 `/docs/user-guide/mcp/` 404
- **도구 전체 카탈로그** — "47 tools across 20 toolsets" 수치만 공개, 각 도구의 정확한 이름·인자·제약은 문서 부재
- **트라젝토리 형식** — README에 언급만, 필드 스펙 없음
- **Atropos 환경 매뉴얼** — tinker-atropos 서브모듈 존재, 실사용 문서 미완성
:::

이 공백들은 **커뮤니티가 다음 3–6개월 안에 채워야 할 것들**로 보입니다. 프로덕션 도입 전에 확인해 두세요.

## 공식 문서에서 발견된 불일치

- **플랫폼 수**: README는 "15+", 문서 index도 "15+"로 표기하지만, 메시징 문서에 실제 열거된 플랫폼은 17개(Telegram, Discord, Slack, WhatsApp, Signal, SMS, Email, Home Assistant, Mattermost, Matrix, DingTalk, Feishu, WeCom, Weixin, BlueBubbles, Open WebUI, Webhooks)
- **프로바이더 수**: README는 ~7개 명시, 아키텍처 문서는 "18+ services", getting-started는 "15+". 구체 이름까지 확인된 것은 **9개** (Nous Portal, OpenRouter, Anthropic, OpenAI, z.ai/GLM, Kimi/Moonshot, MiniMax, DeepSeek, 커스텀)
- **백엔드 수**: README는 "Six" 일관. Daytona 포함 여부가 일부 비공식 글에서 다른 값으로 인용되나 **공식은 항상 6종**

---

::: tip 다른 섹션과의 관계
- 개념을 배우려면 → [핵심 기능](/features/learning-loop), [재사용성](/reusability/prompts)
- 통합 아키텍처를 짜려면 → [통합 패턴](/integration/)
- 정확한 명령·설정·내부 구조가 필요하면 → 이 섹션
:::
