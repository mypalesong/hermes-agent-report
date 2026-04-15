---
layout: home

hero:
  name: "Hermes Agent"
  text: "자기개선 AI 에이전트 · 전문 분석 보고서"
  tagline: "Nous Research의 오픈소스 AI 에이전트 v0.8.0 — 학습 루프, 스킬 생태계, 멀티 플랫폼 통합까지. 실전 아키텍처를 낱낱이 해부합니다."
  image:
    src: /hermes-logo.svg
    alt: Hermes Agent
  actions:
    - theme: brand
      text: 최신 기능 (v0.8.0)
      link: /whats-new/
    - theme: alt
      text: 종합 분석 보고서
      link: /overview
    - theme: alt
      text: Gallery
      link: /gallery

features:
  - icon: 🧠
    title: 학습 루프 (Learning Loop)
    details: 실행 트라젝토리를 자동으로 스킬로 추출 → 사용 → 개선하는 폐쇄 루프. RAG나 캐싱과 근본적으로 다른 절차적 지식 축적.
    link: /features/learning-loop
    linkText: 자세히 보기 →
  - icon: 🧩
    title: 643+ 스킬 생태계
    details: 내장 70+ · 커뮤니티 521+. 디렉토리 기반 번들, progressive disclosure, agentskills.io 오픈 표준.
    link: /features/skills
    linkText: 자세히 보기 →
  - icon: 🌐
    title: API 서버 + 15개 플랫폼
    details: OpenAI 호환 엔드포인트. Telegram, Discord, Slack, WhatsApp 등 15개 메신저 게이트웨이 연동.
    link: /features/api-server
    linkText: 자세히 보기 →
  - icon: 🔧
    title: 40+ 도구 · MCP · 플러그인
    details: 웹 · 코드 · 파일 · 이미지 · 시스템 도구 + MCP 서버 무한 확장 + Python 플러그인 아키텍처.
    link: /features/tools
    linkText: 자세히 보기 →
  - icon: 🤖
    title: 400+ 모델 제로 코드 스위치
    details: Nous Portal, Anthropic, Gemini, OpenRouter, HuggingFace, GitHub Copilot 등 주요 프로바이더.
    link: /guide/model-selection
    linkText: 자세히 보기 →
  - icon: 🔐
    title: 엔터프라이즈급 보안
    details: 도구 승인 게이트, MCP OAuth 2.1, OSV 스캔, 의존성 핀닝, 시크릿 유출 차단, SSRF 방어.
    link: /advanced/security
    linkText: 자세히 보기 →
---

<div class="home-stats-band">
  <div class="home-stats-inner">
    <div class="home-stat-item">
      <div class="home-stat-value">53.1k+</div>
      <div class="home-stat-desc">GitHub Stars</div>
    </div>
    <div class="home-stat-divider"></div>
    <div class="home-stat-item">
      <div class="home-stat-value">375</div>
      <div class="home-stat-desc">Contributors</div>
    </div>
    <div class="home-stat-divider"></div>
    <div class="home-stat-item">
      <div class="home-stat-value">v0.8.0</div>
      <div class="home-stat-desc">Latest Release</div>
    </div>
    <div class="home-stat-divider"></div>
    <div class="home-stat-item">
      <div class="home-stat-value">688+</div>
      <div class="home-stat-desc">PRs in 6 weeks</div>
    </div>
    <div class="home-stat-divider"></div>
    <div class="home-stat-item">
      <div class="home-stat-value">643+</div>
      <div class="home-stat-desc">Skills</div>
    </div>
    <div class="home-stat-divider"></div>
    <div class="home-stat-item">
      <div class="home-stat-value">400+</div>
      <div class="home-stat-desc">Models</div>
    </div>
  </div>
</div>

<div class="home-section">
  <div class="home-section-inner">
    <div class="home-section-header">
      <h2>이 보고서에서 다루는 것</h2>
      <p>핵심 기능 분석부터 실전 벤치마크까지 — 에이전트 도입을 위한 의사결정에 필요한 모든 것</p>
    </div>
    <div class="home-topic-grid">
      <a href="/features/learning-loop" class="home-topic-card">
        <span class="home-topic-num">01</span>
        <div class="home-topic-body">
          <h3>핵심 기능 9개 심층 분석</h3>
          <p>학습 루프, 스킬, 메모리, 도구, 게이트웨이, 크론, API 서버, 플러그인, 프로파일</p>
        </div>
        <span class="home-topic-arrow">→</span>
      </a>
      <a href="/reusability/prompts" class="home-topic-card">
        <span class="home-topic-num">02</span>
        <div class="home-topic-body">
          <h3>재사용성 · 스킬 저작 가이드</h3>
          <p>프롬프트 관리, 스킬 쿡북, 문서 작성 12종 + 리포트 자동화 5종 실전 예시</p>
        </div>
        <span class="home-topic-arrow">→</span>
      </a>
      <a href="/advanced/architecture" class="home-topic-card">
        <span class="home-topic-num">03</span>
        <div class="home-topic-body">
          <h3>고급 활용 · 내부 아키텍처</h3>
          <p>ACP/MCP 프로토콜, 실행 백엔드 6종, 보안 체계, 서브에이전트</p>
        </div>
        <span class="home-topic-arrow">→</span>
      </a>
      <a href="/benchmark/" class="home-topic-card">
        <span class="home-topic-num">04</span>
        <div class="home-topic-body">
          <h3>벤치마크 164개 시나리오</h3>
          <p>개발 50개 + 오피스 업무 114개. 21개 카테고리 실전 평가</p>
        </div>
        <span class="home-topic-arrow">→</span>
      </a>
      <a href="/analysis/market-position" class="home-topic-card">
        <span class="home-topic-num">05</span>
        <div class="home-topic-body">
          <h3>시장 분석 · 경쟁 포지셔닝</h3>
          <p>Claude Code · Cursor · Devin 대비 포지션, 종합 평가 및 전망</p>
        </div>
        <span class="home-topic-arrow">→</span>
      </a>
      <a href="/reference/" class="home-topic-card">
        <span class="home-topic-num">06</span>
        <div class="home-topic-body">
          <h3>기술 레퍼런스 · CLI 전체</h3>
          <p>CLI 명령, 설정 & 환경 변수, 아키텍처 내부 동작, 내장 스킬 원본</p>
        </div>
        <span class="home-topic-arrow">→</span>
      </a>
    </div>
  </div>
</div>

<div class="home-section home-section-alt">
  <div class="home-section-inner">
    <div class="home-cta-grid">
      <div class="home-cta-card home-cta-primary">
        <div class="home-cta-badge">NEW</div>
        <h3>v0.8.0 — The Intelligence Release</h3>
        <p>백그라운드 자동 알림, Honcho 변증법적 메모리, 프로파일 다중 인스턴스, Docker 공식 이미지, 6종 실행 환경 등 최신 기능을 심층 분석합니다.</p>
        <a href="/whats-new/" class="home-cta-link">릴리스 타임라인 보기 →</a>
      </div>
      <div class="home-cta-card">
        <h3>레이어드 프롬프트 관리</h3>
        <p>SOUL.md · USER.md · AGENTS.md · context.yaml 4계층 구조로 개인 성격, 팀 규약, 프로젝트 컨텍스트를 독립 관리합니다.</p>
        <a href="/reusability/prompts" class="home-cta-link">프롬프트 가이드 →</a>
      </div>
      <div class="home-cta-card">
        <h3>Workflow → Skills 전환</h3>
        <p>기존 워크플로우를 스킬 기반 아키텍처로 전환하는 전략, 마이그레이션 패턴과 혁신 효과를 분석합니다.</p>
        <a href="/advanced/workflow-to-skills" class="home-cta-link">전환 가이드 →</a>
      </div>
    </div>
  </div>
</div>

<div class="home-footer-meta">
  <p><strong>보고서 작성일</strong> 2026-04-11 · <strong>분석 대상</strong> Hermes Agent v0.8.0 (2026-04-08)</p>
  <p>Stars 53.1k+ · Contributors 375 · 7 Releases · 6주간 688+ PRs</p>
</div>

<style>
/* ---- Stats Band ---- */
.home-stats-band {
  border-top: 1px solid var(--gh-border);
  border-bottom: 1px solid var(--gh-border);
  background: var(--gh-bg-soft);
  padding: 1.8rem 1.5rem;
}
.home-stats-inner {
  max-width: 1100px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
}
.home-stat-item {
  flex: 1;
  text-align: center;
  padding: 0 1rem;
}
.home-stat-value {
  font-family: var(--vp-font-family-mono);
  font-size: 1.6rem;
  font-weight: 700;
  color: var(--gh-fg);
  letter-spacing: -0.03em;
  line-height: 1.2;
}
.home-stat-desc {
  font-size: 0.7rem;
  font-weight: 500;
  color: var(--gh-fg-4);
  margin-top: 0.15rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.home-stat-divider {
  width: 1px;
  height: 36px;
  background: var(--gh-border);
  flex-shrink: 0;
}
@media (max-width: 768px) {
  .home-stats-inner {
    flex-wrap: wrap;
    gap: 0.8rem;
  }
  .home-stat-item { flex: 0 0 30%; }
  .home-stat-divider { display: none; }
}

/* ---- Section ---- */
.home-section {
  padding: 3.5rem 1.5rem 2.5rem;
}
.home-section-alt {
  background: var(--gh-bg-soft);
  border-top: 1px solid var(--gh-border);
  border-bottom: 1px solid var(--gh-border);
  padding: 2.5rem 1.5rem;
}
.home-section-inner {
  max-width: 1100px;
  margin: 0 auto;
}
.home-section-header {
  margin-bottom: 1.6rem;
}
.home-section-header h2 {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--gh-fg);
  letter-spacing: -0.025em;
  margin: 0;
}
.home-section-header p {
  font-size: 0.9rem;
  color: var(--gh-fg-3);
  margin: 0.3rem 0 0;
  line-height: 1.6;
}

/* ---- Topic Grid ---- */
.home-topic-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}
.home-topic-card {
  display: flex;
  align-items: flex-start;
  gap: 0.9rem;
  padding: 1.1rem 1.2rem;
  background: var(--gh-bg-soft);
  border: 1px solid var(--gh-border);
  border-radius: 8px;
  text-decoration: none !important;
  color: inherit;
  transition: all 0.15s;
}
.home-topic-card:hover {
  border-color: var(--gh-border-strong);
  background: var(--gh-bg-mute);
}
.home-topic-num {
  font-family: var(--vp-font-family-mono);
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--gh-accent);
  background: var(--gh-accent-soft);
  border: 1px solid rgba(88, 166, 255, 0.20);
  border-radius: 6px;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
}
.home-topic-body {
  flex: 1;
  min-width: 0;
}
.home-topic-body h3 {
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--gh-fg);
  margin: 0 0 0.15rem;
  line-height: 1.35;
}
.home-topic-body p {
  font-size: 0.8rem;
  color: var(--gh-fg-3);
  line-height: 1.5;
  margin: 0;
}
.home-topic-arrow {
  color: var(--gh-fg-4);
  font-size: 1rem;
  flex-shrink: 0;
  margin-top: 2px;
  transition: all 0.15s;
}
.home-topic-card:hover .home-topic-arrow {
  color: var(--gh-accent);
  transform: translateX(3px);
}
@media (max-width: 768px) {
  .home-topic-grid { grid-template-columns: 1fr; }
}

/* ---- CTA Grid ---- */
.home-cta-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr 1fr;
  gap: 8px;
}
.home-cta-card {
  padding: 1.3rem 1.4rem;
  background: var(--gh-bg);
  border: 1px solid var(--gh-border);
  border-radius: 8px;
  position: relative;
}
.home-cta-primary {
  border-color: rgba(88, 166, 255, 0.25);
  background: linear-gradient(135deg, var(--gh-bg) 0%, rgba(56, 139, 253, 0.04) 100%);
}
.home-cta-badge {
  display: inline-block;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #fff;
  background: var(--gh-blue-2);
  padding: 2px 7px;
  border-radius: 4px;
  margin-bottom: 0.5rem;
}
.home-cta-card h3 {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--gh-fg);
  margin: 0 0 0.4rem;
}
.home-cta-card p {
  font-size: 0.82rem;
  color: var(--gh-fg-3);
  line-height: 1.6;
  margin: 0 0 0.8rem;
}
.home-cta-link {
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--gh-accent);
  text-decoration: none;
}
.home-cta-link:hover {
  text-decoration: underline;
}
@media (max-width: 768px) {
  .home-cta-grid { grid-template-columns: 1fr; }
}

/* ---- Footer Meta ---- */
.home-footer-meta {
  max-width: 1100px;
  margin: 0 auto;
  padding: 1.5rem 1.5rem 3rem;
  text-align: center;
}
.home-footer-meta p {
  font-size: 0.76rem;
  color: var(--gh-fg-4);
  margin: 0.1rem 0;
  line-height: 1.6;
}
.home-footer-meta strong {
  color: var(--gh-fg-3);
  font-weight: 600;
}
</style>
