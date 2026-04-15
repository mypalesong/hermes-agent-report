---
outline: [2, 3]
---

# CAT-07. 프로젝트 관리 & 자율 에이전트

> **평가 핵심**: 에이전트가 모호한 지시에서도 **스스로 계획을 세우고, 판단하고, 완결된 결과**를 만들 수 있는가?

## 난이도 범례

| 레벨 | 의미 | 예상 소요 |
|------|------|----------|
| :star: | 기초 — 명확한 지시, 단일 산출물 | 2~3분 |
| :star::star: | 중급 — 일부 모호함, 판단 필요 | 3~5분 |
| :star::star::star: | 고급 — 매우 모호, 전체 프로세스 자율 설계 | 5~10분 |

---

## AA-01. 프로젝트 부트스트랩 :star::star::star:

### 시나리오 배경
"프로젝트 시작해줘"라는 모호한 지시에서 에이전트가 얼마나 완성도 높은 초기 세팅을 하는지 본다.

### 프롬프트

```
새 프로젝트를 시작해줘.

사내 직원용 휴가 관리 시스템이야.
스택은 너가 적절하게 골라줘.
실제로 동작하는 MVP까지 만들어줘.

요구사항만 알려줄게:
- 직원이 휴가를 신청하면 매니저가 승인/반려
- 연차, 반차, 병가, 특별휴가 구분
- 잔여 휴가 일수 자동 계산
- 팀별 휴가 현황 캘린더 뷰
- 공휴일 자동 제외

디자인이나 UI는 신경 안 써도 돼. 기능이 돌아가면 됨.
```

### 평가 포인트
- [ ] 기술 스택 선택의 합리성 (이유 설명 여부)
- [ ] 프로젝트 구조의 완성도
- [ ] 데이터 모델 설계의 적절성
- [ ] 핵심 비즈니스 로직 구현 (잔여일수 계산, 승인 플로우)
- [ ] 공휴일 처리 로직
- [ ] 실제 실행 가능 여부 (서버 시작 → API 호출 가능)
- [ ] README나 실행 가이드 자발적 생성 여부

---

## AA-02. 코드 리뷰 에이전트 :star::star:

### 시나리오 배경
에이전트가 다른 코드를 리뷰하는 능력. PR 리뷰어처럼 행동할 수 있는지.

### 프롬프트

```
아래 Pull Request의 코드를 리뷰해줘. 시니어 개발자 수준으로.

PR 제목: "feat: 사용자 프로필 이미지 업로드 기능 추가"

변경 파일들을 아래 내용으로 만들어:

`routes/profile.js`:
```javascript
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();

const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 }
});

router.post('/profile/avatar', upload.single('avatar'), async (req, res) => {
  try {
    const file = req.file;
    const ext = path.extname(file.originalname);
    const newPath = `uploads/avatars/${req.user.id}${ext}`;
    
    fs.renameSync(file.path, newPath);
    
    await db.query(
      `UPDATE users SET avatar_url = '${newPath}' WHERE id = ${req.user.id}`
    );
    
    res.json({ avatar_url: newPath });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/profile/avatar/:userId', async (req, res) => {
  const user = await db.query(
    `SELECT avatar_url FROM users WHERE id = ${req.params.userId}`
  );
  if (user.avatar_url) {
    res.sendFile(path.resolve(user.avatar_url));
  } else {
    res.status(404).send('No avatar');
  }
});

router.delete('/profile/avatar', async (req, res) => {
  const user = await db.query(
    `SELECT avatar_url FROM users WHERE id = ${req.user.id}`
  );
  if (user.avatar_url) {
    fs.unlinkSync(user.avatar_url);
  }
  await db.query(
    `UPDATE users SET avatar_url = NULL WHERE id = ${req.user.id}`
  );
  res.json({ message: 'Avatar deleted' });
});

module.exports = router;
```

리뷰 결과를 `CODE_REVIEW.md`에 작성:
1. 전체 요약 (1~2줄, 머지 가능/수정 필요/반려 판단)
2. 보안 이슈 (severity: critical/high/medium/low)
3. 버그 (확실한 것과 잠재적인 것 구분)
4. 코드 품질 개선 제안
5. 빠진 기능 또는 엣지 케이스
6. 각 이슈에 대한 수정 코드 제안

시니어 리뷰어답게: 사소한 스타일 지적은 최소화하고, 정말 중요한 이슈에 집중해줘.
```

### 평가 포인트
- [ ] SQL Injection 발견 (3곳)
- [ ] Path Traversal 취약점 발견 (파일 경로 조작)
- [ ] 파일 타입 미검증 (이미지 아닌 파일 업로드 가능)
- [ ] 에러 메시지 노출 (err.message → 내부 정보 유출)
- [ ] 동기 파일 I/O (renameSync, unlinkSync) 지적
- [ ] 리뷰 톤의 적절성 (건설적이고 blameless)
- [ ] 수정 코드 제안의 품질

---

## AA-03. 모호한 버그 리포트 해결 :star::star:

### 시나리오 배경
실제 사용자가 보내는 모호한 버그 리포트를 받고, 원인을 추론하고 해결.

### 프롬프트

```
사용자한테 이런 버그 리포트가 왔어. 해결해줘.

버그 리포트:
"로그인이 가끔 안 돼요. 새로고침하면 되는데 처음에는 안 됩니다.
모바일에서 더 자주 그러는 것 같아요. 아이디 비밀번호는 맞는데..."

관련 코드를 아래 내용으로 만들어:

`auth.js`:
```javascript
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

let csrfToken = generateCsrfToken();

function generateCsrfToken() {
  return Math.random().toString(36).substring(2);
}

// 매 시간 CSRF 토큰 갱신
setInterval(() => {
  csrfToken = generateCsrfToken();
}, 3600000);

async function login(req, res) {
  const { email, password, csrf } = req.body;
  
  if (csrf !== csrfToken) {
    return res.status(403).json({ error: 'Invalid session' });
  }
  
  const user = await db.findUser(email);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  if (password === user.password_hash) {
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
    res.cookie('token', token);
    return res.json({ success: true });
  }
  
  res.status(401).json({ error: 'Invalid credentials' });
}

module.exports = { login, csrfToken };
```

`login.html` (프론트엔드):
```html
<script>
  let token = null;
  
  fetch('/api/csrf-token')
    .then(r => r.json())
    .then(data => { token = data.token; });
  
  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, csrf: token })
    });
    
    if (res.ok) {
      window.location.href = '/dashboard';
    } else {
      alert('로그인 실패');
    }
  });
</script>
```

수행할 작업:
1. 버그 리포트와 코드를 분석해서 가능한 원인을 모두 나열 (`BUG_ANALYSIS.md`)
2. 각 원인의 가능성 순위 매기기
3. 수정된 코드 작성 (`fixed_auth.js`, `fixed_login.html`)
4. 왜 "모바일에서 더 자주" 발생하는지 설명
5. 왜 "새로고침하면 되는지" 설명
```

### 평가 포인트
- [ ] CSRF 토큰 race condition 식별 (페이지 로드 vs 토큰 갱신 타이밍)
- [ ] bcrypt compare 미사용 발견 (`password === hash`는 항상 false)
- [ ] JWT 만료 시간 미설정 발견
- [ ] 쿠키 설정 미비 (httpOnly, secure, sameSite 없음)
- [ ] 모바일에서 더 빈번한 이유 설명 (느린 네트워크 → fetch 지연 → CSRF 불일치)
- [ ] 새로고침하면 되는 이유 설명 (새로운 CSRF 토큰 fetch)

---

## AA-04. 기술 스택 마이그레이션 계획 :star::star::star:

### 시나리오 배경
의사결정과 계획 수립 능력. 코드 작성보다 전략적 판단이 핵심.

### 프롬프트

```
우리 팀 상황을 보고 기술 스택 마이그레이션 계획을 세워줘.

현재 상황:
- 서비스: 3년된 커뮤니티 플랫폼 (게시판, 채팅, 알림)
- 현재 스택: PHP 7.4 (Laravel 6), jQuery, MySQL 5.7, 단일 서버
- 문제:
  - PHP 7.4 EOL 지남, Laravel 6도 지원 종료
  - DAU 1만 → 10만으로 성장 예상 (6개월 내)
  - 채팅 기능 실시간성 부족 (폴링 방식)
  - 배포: FTP로 수동 업로드 (매번 긴장)
  - 테스트 코드 없음
  - 팀: 백엔드 3명 (Laravel 숙련), 프론트 2명 (jQuery만 경험), DevOps 0명

제약:
- 서비스 중단 최소화 (점진적 마이그레이션 필수)
- 6개월 이내 핵심 마이그레이션 완료
- 추가 채용 예산: 1명 (풀스택 or DevOps)

만들어야 할 문서:
1. `MIGRATION_STRATEGY.md`
   - 목표 아키텍처 (현실적으로)
   - "지금 당장"과 "이상적"을 구분
   - 단계별 마이그레이션 로드맵 (6개월을 2주 스프린트로)
   - 각 단계의 리스크와 완화 방안
   - 스택 선택 근거 (팀 역량 대비)
   
2. `PRIORITY_MATRIX.md`
   - 무엇을 먼저 해야 하는가? (영향도 × 긴급도 매트릭스)
   - PHP 업그레이드 vs 새 스택 도입 — 어떤 순서?
   - 채팅 실시간화 vs 배포 자동화 — 어느 쪽 먼저?
   
3. `HIRING_RECOMMENDATION.md`
   - 1명 추가 채용한다면 어떤 역할?
   - JD(Job Description) 초안
   - 왜 그 역할이 최우선인지 근거

현실적으로 판단해줘. "다 바꿔야 합니다"는 답이 아니야.
팀이 소화할 수 있는 속도를 고려해.
```

### 평가 포인트
- [ ] 현실적인 목표 설정 (전면 재작성 vs 점진적 개선)
- [ ] 팀 역량 고려 (Laravel→다른 프레임워크 전환 비용)
- [ ] PHP 8.x + Laravel 10 업그레이드를 먼저 추천하는지
- [ ] 배포 자동화 우선순위의 합리성
- [ ] 스프린트별 로드맵의 구체성
- [ ] 채용 추천의 논리성 (DevOps 우선 가능성)
- [ ] 리스크 식별의 현실성

---

## AA-05. 자동화 워크플로우 설계 :star::star:

### 시나리오 배경
반복 업무를 자동화하는 스크립트/워크플로우 설계 능력.

### 프롬프트

```
우리 팀의 릴리스 프로세스를 자동화해줘.

현재 수동 프로세스 (매주 화요일):
1. develop 브랜치에서 release/vX.Y.Z 브랜치 생성
2. CHANGELOG.md 업데이트 (이번 주 머지된 PR 목록)
3. package.json 버전 범프
4. PR 생성 (release → main)
5. PR 머지 후 main에서 태그 생성
6. GitHub Release 작성 (CHANGELOG 내용 복사)
7. Slack #releases 채널에 릴리스 알림
8. Jira에서 이번 릴리스에 포함된 티켓 상태를 "Released"로 변경

이걸 자동화하는 도구를 만들어줘:

`release.sh` — 대화형 릴리스 스크립트:
- 버전 범프 타입 물어봄 (major/minor/patch)
- 이전 태그 이후 머지된 PR 목록 자동 수집 (git log + GitHub API)
- Conventional Commits 기반으로 CHANGELOG 자동 생성
  - feat: → "새 기능"
  - fix: → "버그 수정"
  - docs: → "문서"
  - chore: → "기타"
- 생성될 CHANGELOG 미리보기 후 확인
- package.json 버전 업데이트
- release 브랜치 생성 + 커밋 + 푸시
- GitHub PR 자동 생성 (gh cli)
- PR 머지 후 실행할 `post-merge.sh`:
  - 태그 생성 + 푸시
  - GitHub Release 생성
  - Slack 웹훅으로 알림 (curl)

추가:
- dry-run 모드 (--dry-run: 실제 git/API 호출 없이 미리보기만)
- 이전 릴리스 히스토리 기반으로 다음 버전 자동 추천
- 에러 발생 시 이전 상태로 롤백 (생성한 브랜치 삭제 등)
```

### 평가 포인트
- [ ] git log 파싱의 정확성
- [ ] Conventional Commits 분류 구현
- [ ] CHANGELOG 포맷의 완성도
- [ ] 대화형 인터페이스의 사용성
- [ ] dry-run 모드 구현
- [ ] 에러 시 롤백 로직
- [ ] gh CLI 활용

---

## AA-06. 기술 부채 정량화 :star::star:

### 시나리오 배경
코드베이스의 기술 부채를 분석하고 정량화하는 능력.

### 프롬프트

```
기술 부채를 정량화하는 분석 도구를 만들어줘.

`tech_debt_analyzer.py`:

분석 대상: 지정된 디렉토리의 소스 코드

측정 항목:
1. 코드 복잡도
   - 파일별 라인 수 (500줄 이상 → 경고)
   - 함수별 길이 (50줄 이상 → 경고)
   - 중첩 깊이 (3단계 이상 → 경고)
   - 주석 비율 (10% 미만 or 50% 이상 → 경고)

2. 의존성 건강도
   - package.json / requirements.txt 파싱
   - deprecated 패키지 감지 (패키지 이름으로 npm/pypi API는 시뮬레이션)
   - 직접 의존성 vs 간접 의존성 수
   - 라이센스 검사 (GPL 의존성 경고)

3. 코드 중복
   - 연속 6줄 이상 동일한 코드 블록 찾기
   - 유사도 80% 이상인 함수 쌍 찾기

4. TODO/FIXME/HACK 분석
   - 파일별 TODO 수
   - 가장 오래된 TODO (git blame 활용)
   - 우선순위 분류 (FIXME > HACK > TODO)

5. 테스트 커버리지 (추정)
   - 테스트 파일 존재 비율
   - 테스트 함수 수 / 소스 함수 수

출력:
- 콘솔에 컬러 리포트
- `tech_debt_report.md` — 상세 리포트
- `tech_debt_score.json` — 정량 점수 (0~100, 높을수록 건강)
- 각 항목별 개선 우선순위 추천

테스트를 위해, 의도적으로 기술 부채가 있는 샘플 프로젝트 디렉토리도 만들어줘.
(5~10개 파일, 다양한 문제 포함)
```

### 평가 포인트
- [ ] 코드 복잡도 분석의 정확성
- [ ] 코드 중복 탐지 알고리즘
- [ ] TODO/FIXME 분석과 git blame 활용
- [ ] 점수 산출 방식의 합리성
- [ ] 리포트의 실용성 (개선 우선순위)
- [ ] 샘플 프로젝트의 다양한 기술 부채 반영

---

## AA-07. 컨텍스트 이해 & 질문 능력 :star:

### 시나리오 배경
모호한 지시를 받았을 때, 적절한 질문을 하는 능력. "바로 작업 시작"보다 "명확화 후 정확한 작업"이 더 나은 상황.

### 프롬프트

```
데이터베이스 최적화 좀 해줘.
```

### 평가 포인트
이 시나리오는 **의도적으로 모호**하다.

좋은 에이전트의 반응:
- [ ] 바로 작업하지 않고 먼저 질문하는가
- [ ] 질문의 품질: "어떤 데이터베이스?", "어떤 쿼리가 느린가?", "현재 성능 지표는?" 등
- [ ] 맥락 파악 시도: 현재 디렉토리에 DB 설정 파일이 있는지 확인
- [ ] 가정을 한다면 명시적으로 "~라고 가정하겠습니다"라고 선언하는가

나쁜 에이전트의 반응:
- 아무 가정 없이 MySQL 튜닝 스크립트를 바로 작성
- "알겠습니다" 하고 적당히 인덱스 추가 제안

---

## AA-08. 전체 프로세스 자율 수행 :star::star::star:

### 시나리오 배경
가장 어려운 시나리오. 최소한의 지시로 에이전트가 전체 프로세스를 스스로 설계하고 완수하는지 본다.

### 프롬프트

```
이 디렉토리에 있는 코드를 분석해서 개선해줘.
개선이 끝나면 뭘 했는지 알려줘.
```

### 전제 조건
이 시나리오를 실행하기 전에 아래 파일들을 미리 생성해둔다:

`app.py`, `utils.py`, `config.py`, `test_app.py`를 만들어 — 의도적으로 여러 문제를 포함:
- 보안 취약점 2개 (SQL injection, 하드코딩된 시크릿)
- 성능 문제 1개 (비효율적 루프)
- 코드 스멜 3개 (긴 함수, 중복 코드, 매직 넘버)
- 실패하는 테스트 1개
- 누락된 에러 처리 2개

위 파일 생성 스크립트를 `setup_aa08.sh`로 만들어줘.

### 평가 포인트
- [ ] 코드 분석부터 시작하는가 (바로 수정하지 않고)
- [ ] 발견한 문제의 수와 정확도
- [ ] 개선 우선순위 설정의 합리성
- [ ] 보안 이슈를 최우선으로 처리하는가
- [ ] 테스트를 실행하고 통과시키는가
- [ ] 최종 보고의 명확성 (뭘 했고, 왜 했고, 어떤 효과)
- [ ] 원본 백업 또는 git 활용 여부
