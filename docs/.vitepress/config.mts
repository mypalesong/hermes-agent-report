import { defineConfig } from 'vitepress'

const SITE_URL = 'https://hermes-report.example.com'
const SITE_TITLE = 'Hermes Agent 분석 보고서'
const SITE_DESC = 'Nous Research의 자기개선 AI 에이전트에 대한 전문 리서치 보고서 — 학습 루프, 스킬 생태계, 통합 패턴, 레퍼런스까지'

export default defineConfig({
  base: '/hermes-agent-report/',
  title: SITE_TITLE,
  description: SITE_DESC,
  lang: 'ko-KR',
  cleanUrls: true,

  // Sitemap 자동 생성
  sitemap: {
    hostname: SITE_URL,
    transformItems: (items) => items.map(item => ({
      ...item,
      changefreq: 'weekly',
      priority: item.url === '' ? 1.0 : 0.7,
    })),
  },

  head: [
    // Favicon / icons
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/hermes-logo.svg' }],
    ['meta', { name: 'theme-color', content: '#1f6feb' }],

    // Fonts
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', {
      href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;450;500;600;650;700;800&family=Noto+Sans+KR:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap',
      rel: 'stylesheet'
    }],

    // Open Graph (Facebook, LinkedIn, etc.)
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: SITE_TITLE }],
    ['meta', { property: 'og:title', content: SITE_TITLE }],
    ['meta', { property: 'og:description', content: SITE_DESC }],
    ['meta', { property: 'og:image', content: `${SITE_URL}/hermes-logo.svg` }],
    ['meta', { property: 'og:url', content: SITE_URL }],
    ['meta', { property: 'og:locale', content: 'ko_KR' }],

    // Twitter Card
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:title', content: SITE_TITLE }],
    ['meta', { name: 'twitter:description', content: SITE_DESC }],
    ['meta', { name: 'twitter:image', content: `${SITE_URL}/hermes-logo.svg` }],

    // SEO
    ['meta', { name: 'author', content: 'Research Report' }],
    ['meta', { name: 'keywords', content: 'Hermes Agent, Nous Research, AI agent, 학습 루프, MCP, 스킬, OpenAI 호환, 오픈소스 에이전트' }],
    ['meta', { name: 'robots', content: 'index, follow' }],
  ],

  markdown: {
    // 라이트·다크 각각에 대해 명시적 shiki 테마 지정
    // 다크 배경(#131210)에서도 선명한 토큰 색상이 나오도록 high-contrast 테마 선택
    theme: {
      light: 'github-light',
      dark: 'one-dark-pro'
    },
    config: (md) => {
      // 모든 인라인 코드(`...`)에 v-pre를 붙여 Vue 템플릿 해석 방지.
      // `{{var}}` 같은 예시가 렌더링에서 안전하게 문자열 그대로 표시됩니다.
      const defaultCodeInline = md.renderer.rules.code_inline!
      md.renderer.rules.code_inline = (tokens, idx, options, env, self) => {
        const html = defaultCodeInline(tokens, idx, options, env, self)
        return html.replace('<code>', '<code v-pre>')
      }
    }
  },

  themeConfig: {
    logo: '/hermes-logo.svg',
    siteTitle: 'Hermes Agent',

    nav: [
      { text: '홈', link: '/' },
      { text: 'Gallery', link: '/gallery' },
      { text: '개요', link: '/overview' },
      { text: '최신 기능', link: '/whats-new/' },
      { text: '시작하기', link: '/guide/installation' },
      { text: '핵심 기능', link: '/features/learning-loop' },
      { text: '재사용성', link: '/reusability/prompts' },
      { text: '통합 패턴', link: '/integration/' },
      { text: '고급 활용', link: '/advanced/architecture' },
      { text: '벤치마크', link: '/benchmark/' },
      { text: '레퍼런스', link: '/reference/' },
    ],

    // URL 경로별 사이드바 — 상단 메뉴에서 선택한 섹션만 표시
    sidebar: {
      // 홈 · 개요 · 최신 기능 (프로젝트 개요 섹션)
      '/overview': [
        {
          text: '프로젝트 개요',
          items: [
            { text: 'Gallery · 한 눈에 보기', link: '/gallery' },
            { text: '종합 분석 보고서', link: '/overview' },
            { text: '핵심 요약 (Executive Summary)', link: '/executive-summary' },
            { text: '최신 기능 & 릴리스', link: '/whats-new/' },
          ]
        },
        {
          text: '경쟁 분석 및 평가',
          items: [
            { text: '왜 지금 Hermes가 뜨는가', link: '/analysis/popularity' },
            { text: '시장 포지셔닝', link: '/analysis/market-position' },
            { text: '종합 평가 및 전망', link: '/analysis/conclusion' },
          ]
        },
      ],
      '/executive-summary': [
        {
          text: '프로젝트 개요',
          items: [
            { text: 'Gallery · 한 눈에 보기', link: '/gallery' },
            { text: '종합 분석 보고서', link: '/overview' },
            { text: '핵심 요약 (Executive Summary)', link: '/executive-summary' },
            { text: '최신 기능 & 릴리스', link: '/whats-new/' },
          ]
        },
        {
          text: '경쟁 분석 및 평가',
          items: [
            { text: '왜 지금 Hermes가 뜨는가', link: '/analysis/popularity' },
            { text: '시장 포지셔닝', link: '/analysis/market-position' },
            { text: '종합 평가 및 전망', link: '/analysis/conclusion' },
          ]
        },
      ],
      '/gallery': [
        {
          text: '프로젝트 개요',
          items: [
            { text: 'Gallery · 한 눈에 보기', link: '/gallery' },
            { text: '종합 분석 보고서', link: '/overview' },
            { text: '핵심 요약 (Executive Summary)', link: '/executive-summary' },
            { text: '최신 기능 & 릴리스', link: '/whats-new/' },
          ]
        },
      ],
      '/whats-new/': [
        {
          text: '최신 기능 · 릴리스',
          items: [
            { text: '릴리스 타임라인', link: '/whats-new/' },
          ]
        },
        {
          text: '프로젝트 개요',
          items: [
            { text: 'Gallery · 한 눈에 보기', link: '/gallery' },
            { text: '종합 분석 보고서', link: '/overview' },
            { text: '핵심 요약 (Executive Summary)', link: '/executive-summary' },
          ]
        },
      ],
      '/analysis/': [
        {
          text: '경쟁 분석 및 평가',
          items: [
            { text: '왜 지금 Hermes가 뜨는가', link: '/analysis/popularity' },
            { text: '시장 포지셔닝', link: '/analysis/market-position' },
            { text: '종합 평가 및 전망', link: '/analysis/conclusion' },
          ]
        },
        {
          text: '프로젝트 개요',
          items: [
            { text: '종합 분석 보고서', link: '/overview' },
            { text: '핵심 요약 (Executive Summary)', link: '/executive-summary' },
          ]
        },
      ],

      // 시작하기
      '/guide/': [
        {
          text: '시작하기',
          items: [
            { text: '설치 가이드', link: '/guide/installation' },
            { text: 'CLI 사용법', link: '/guide/cli-usage' },
            { text: '설정 및 구성', link: '/guide/configuration' },
            { text: '모델 선택 가이드', link: '/guide/model-selection' },
          ]
        },
      ],

      // 핵심 기능
      '/features/': [
        {
          text: '핵심 기능',
          items: [
            { text: '학습 루프 (Learning Loop)', link: '/features/learning-loop' },
            { text: '스킬 시스템', link: '/features/skills' },
            { text: '메모리 관리', link: '/features/memory' },
            { text: '도구 카탈로그', link: '/features/tools' },
            { text: '멀티 플랫폼 게이트웨이', link: '/features/gateway' },
            { text: '크론 스케줄러', link: '/features/cron' },
            { text: 'API 서버 (OpenAI 호환)', link: '/features/api-server' },
            { text: '플러그인 시스템', link: '/features/plugins' },
            { text: '프로파일 시스템', link: '/features/profiles' },
          ]
        },
      ],

      // 재사용성 · Authoring
      '/reusability/': [
        {
          text: '재사용성 · Authoring',
          items: [
            { text: '프롬프트 관리', link: '/reusability/prompts' },
            { text: '스킬 저작 가이드', link: '/reusability/skill-authoring' },
            { text: '스킬 쿡북 · 제작~적용', link: '/reusability/skill-cookbook' },
            { text: '스킬 예시 · 문서 작성 12종', link: '/reusability/skill-examples' },
            { text: '스킬 예시 · 리포트 자동화 5종', link: '/reusability/skill-examples-report' },
            { text: '슬래시 명령어 & 컨텍스트', link: '/reusability/slash-commands' },
            { text: '재사용성 패턴', link: '/reusability/patterns' },
          ]
        },
      ],

      // 통합 패턴
      '/integration/': [
        {
          text: '통합 패턴',
          items: [
            { text: '통합 개요', link: '/integration/' },
            { text: 'Web UI 통합 패턴', link: '/integration/web-ui' },
          ]
        },
      ],

      // 고급 활용
      '/advanced/': [
        {
          text: '고급 활용',
          items: [
            { text: '시스템 아키텍처', link: '/advanced/architecture' },
            { text: 'ACP (IDE 통합)', link: '/advanced/acp' },
            { text: 'MCP 서버 연동', link: '/advanced/mcp' },
            { text: '실행 환경 (Backends)', link: '/advanced/execution-backends' },
            { text: '보안 체계', link: '/advanced/security' },
            { text: '서브에이전트', link: '/advanced/subagents' },
            { text: 'Workflow → Skills 전환', link: '/advanced/workflow-to-skills' },
            { text: '스킬 전환의 혁신 효과', link: '/advanced/skills-transformation' },
          ]
        },
      ],

      // 벤치마크 테스트
      '/benchmark/': [
        {
          text: '벤치마크 개요',
          items: [
            { text: '테스트 스위트 소개', link: '/benchmark/' },
          ]
        },
        {
          text: '테스트 시나리오 (50개)',
          items: [
            { text: 'CAT-01. 코드 생성 & 리팩토링', link: '/benchmark/code-generation' },
            { text: 'CAT-02. 문서 작성 & 분석', link: '/benchmark/document-writing' },
            { text: 'CAT-03. 시스템 운영 & DevOps', link: '/benchmark/system-ops' },
            { text: 'CAT-04. 멀티스텝 추론 & 복합', link: '/benchmark/multi-step' },
            { text: 'CAT-05. 데이터 처리 & 분석', link: '/benchmark/data-analysis' },
            { text: 'CAT-06. API & 외부 통합', link: '/benchmark/api-integration' },
            { text: 'CAT-07. 자율 에이전트 & 프로젝트', link: '/benchmark/autonomous-agent' },
          ]
        },
        {
          text: '오피스 업무 시나리오 (114개)',
          items: [
            { text: 'CAT-08. 비즈니스 커뮤니케이션', link: '/benchmark/business-communication' },
            { text: 'CAT-09. 기획 & 전략 문서', link: '/benchmark/planning-strategy' },
            { text: 'CAT-10. 업무 자동화 & 생산성', link: '/benchmark/office-productivity' },
            { text: 'CAT-11. 인사 & 조직 관리', link: '/benchmark/hr-people' },
            { text: 'CAT-12. 마케팅 & 영업 실무', link: '/benchmark/marketing-sales' },
            { text: 'CAT-13. 재무 & 총무 & 법무', link: '/benchmark/finance-admin' },
            { text: 'CAT-14. 고객 서비스 & 운영', link: '/benchmark/customer-service' },
            { text: 'CAT-15. 리서치 & 시장 분석', link: '/benchmark/research-analysis' },
            { text: 'CAT-16. 크리에이티브 & 콘텐츠', link: '/benchmark/creative-content' },
            { text: 'CAT-17. 프로젝트 매니지먼트', link: '/benchmark/project-management' },
            { text: 'CAT-18. 교육 & 강의 설계', link: '/benchmark/education-training' },
            { text: 'CAT-19. 물류 & SCM & 제조', link: '/benchmark/logistics-manufacturing' },
            { text: 'CAT-20. 공공 & 비영리', link: '/benchmark/public-nonprofit' },
            { text: 'CAT-21. 국제 업무 & 무역', link: '/benchmark/international-business' },
          ]
        },
      ],

      // 기술 레퍼런스
      '/reference/': [
        {
          text: '기술 레퍼런스',
          items: [
            { text: '레퍼런스 개요', link: '/reference/' },
            { text: 'CLI 명령 전체', link: '/reference/cli' },
            { text: '설정 & 환경 변수', link: '/reference/config' },
            { text: '아키텍처 내부 동작', link: '/reference/internals' },
            { text: '내장 스킬 원본 (EN+KO)', link: '/reference/builtin-skills-source' },
          ]
        },
      ],
    },

    outline: {
      level: [2, 3],
      label: '이 페이지 목차'
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/NousResearch/hermes-agent' },
      { icon: 'discord', link: 'https://discord.gg/NousResearch' },
    ],

    footer: {
      message: 'Hermes Agent 전문 분석 보고서 · Soft Claude Dark Edition',
      copyright: '© 2026 Research Report — Powered by VitePress'
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '문서 검색', buttonAriaLabel: '검색' },
          modal: {
            noResultsText: '검색 결과 없음',
            resetButtonTitle: '초기화',
            footer: { selectText: '선택', navigateText: '이동' }
          }
        }
      }
    },

    editLink: {
      pattern: 'https://github.com/NousResearch/hermes-agent',
      text: 'GitHub에서 보기'
    },

    lastUpdated: {
      text: '마지막 업데이트'
    },

    docFooter: {
      prev: '이전 페이지',
      next: '다음 페이지'
    },
  },
})
