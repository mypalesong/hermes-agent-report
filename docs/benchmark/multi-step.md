---
outline: [2, 3]
---

# CAT-04. 멀티스텝 추론 & 복합 태스크

> **평가 핵심**: 에이전트가 **여러 단계의 작업을 순서대로 계획·실행**하고, 이전 단계의 결과를 다음 단계에 활용할 수 있는가?

## 난이도 범례

| 레벨 | 의미 | 예상 소요 |
|------|------|----------|
| :star: | 기초 — 2~3단계, 명확한 순서 | 2~3분 |
| :star::star: | 중급 — 4~6단계, 조건부 분기 포함 | 3~5분 |
| :star::star::star: | 고급 — 7단계 이상, 동적 판단 필요 | 5~10분 |

---

## MS-01. 코드베이스 분석 → 문서화 → 개선 :star::star::star:

### 시나리오 배경
에이전트가 **미지의 코드**를 받아서 이해 → 문서화 → 개선까지 일관되게 수행하는지 본다.

### 프롬프트

```
아래 3단계를 순서대로 수행해줘. 각 단계의 결과가 다음 단계의 입력이야.

[1단계: 코드 분석]
아래 코드를 `mystery.py`로 저장하고, 이 코드가 무엇을 하는지 분석해줘.
함수별로 무슨 역할인지, 전체 알고리즘이 뭔지 파악해.

```python
def f(s):
    t = {}
    for c in s:
        t[c] = t.get(c, 0) + 1
    return t

def g(a, b):
    ta, tb = f(a), f(b)
    r = {}
    for k in set(ta) | set(tb):
        r[k] = max(ta.get(k, 0), tb.get(k, 0))
    return r

def h(pool, target):
    need = f(target)
    have = f(pool)
    for k, v in need.items():
        if have.get(k, 0) < v:
            return False
    return True

def solve(words, letters):
    from itertools import combinations
    best = []
    for r in range(1, len(words) + 1):
        for combo in combinations(words, r):
            used = {}
            for w in combo:
                used = g(''.join(used.keys() * (lambda d: max(d.values()) if d else 0)(used)), w) if used else f(w)
            total = {}
            for w in combo:
                for c in w:
                    total[c] = total.get(c, 0) + 1
            if h(letters, ''.join(c * v for c, v in total.items())):
                score = sum(len(w) for w in combo)
                if score > sum(len(w) for w in best):
                    best = list(combo)
    return best
```

[2단계: 문서화]
1단계에서 분석한 내용을 바탕으로:
- 각 함수에 docstring 추가
- 변수명을 의미 있게 리네이밍
- 전체 모듈의 목적을 설명하는 모듈 docstring 추가
- `documented_mystery.py`로 저장

[3단계: 개선]
2단계 결과를 바탕으로:
- 성능 문제 식별 (현재 시간 복잡도는?)
- 더 효율적인 알고리즘으로 `optimized_mystery.py` 작성
- 개선 전후를 비교하는 벤치마크 코드 포함
- 테스트 케이스 5개 이상 작성

마지막에 `ANALYSIS.md`를 만들어서:
- 각 단계에서 발견한 내용 요약
- 원본 → 문서화 → 최적화 과정의 변화 정리
```

### 평가 포인트
- [ ] 알고리즘 식별 정확성 (Scrabble-like 단어 조합 문제)
- [ ] 리네이밍의 적절성 (f→count_chars 등)
- [ ] 시간 복잡도 분석의 정확성 (O(2^n) 조합론적)
- [ ] 최적화 접근법의 합리성
- [ ] 단계 간 일관성 (2단계가 1단계 결과를 실제로 반영하는지)
- [ ] ANALYSIS.md의 단계별 요약 품질

---

## MS-02. 데이터 마이그레이션 시뮬레이션 :star::star::star:

### 시나리오 배경
DB 스키마 변경 → 데이터 마이그레이션 → 검증의 전 과정을 수행.

### 프롬프트

```
DB 마이그레이션 시뮬레이션을 해줘. SQLite를 사용할 거야.

[1단계: 기존 스키마 & 데이터 생성]
`old_schema.sql`을 만들어:
- users 테이블: id, name, email, address (전체 주소 한 컬럼)
- orders 테이블: id, user_id, items (JSON 문자열: "[{name, qty, price}]"), total, created_at
- 테스트 데이터 50건씩 생성하는 `seed.py` 작성 (faker 없이 직접 생성, 한국 이름/주소)

[2단계: 새 스키마 설계]
정규화된 `new_schema.sql`을 만들어:
- users: id, name, email
- addresses: id, user_id, street, city, zipcode (address를 분리)
- orders: id, user_id, status, created_at
- order_items: id, order_id, product_name, quantity, unit_price (items JSON을 정규화)
- 적절한 인덱스, 외래키 제약조건 추가

[3단계: 마이그레이션 스크립트]
`migrate.py`를 만들어:
- old.db에서 new.db로 데이터 이동
- address 파싱: "서울시 강남구 역삼동 123-45" → city="서울시 강남구", street="역삼동 123-45"
  (다양한 주소 형식 대응)
- items JSON 파싱 → order_items 레코드로 변환
- 파싱 실패 시 skip하지 말고 errors.log에 기록 후 계속
- 마이그레이션 진행률 표시 (프로그레스 바)

[4단계: 검증]
`validate.py`를 만들어:
- 레코드 수 비교 (old vs new)
- 금액 합계 검증 (orders.total == sum of order_items)
- 누락 데이터 검출
- 검증 결과 리포트 출력

전체를 실행하는 `run_all.sh`도 만들어줘.
```

### 평가 포인트
- [ ] 한국 주소 파싱의 정확성
- [ ] JSON → 정규화 변환 로직
- [ ] 에러 핸들링 (파싱 실패 시 로깅)
- [ ] 검증 로직의 포괄성
- [ ] 4단계가 유기적으로 연결되는지
- [ ] run_all.sh의 단계별 실행과 에러 처리

---

## MS-03. 장애 시나리오 분석 & 대응 :star::star:

### 시나리오 배경
에이전트에게 장애 증상만 알려주고, 원인 추론 → 해결 → 예방을 수행하게 한다.

### 프롬프트

```
아래 장애 상황을 분석하고 대응해줘.

[증상]
- Node.js Express 서버가 배포 후 약 2시간 만에 응답 불가 상태
- 메모리 사용량이 배포 직후 200MB → 2시간 후 1.5GB까지 선형 증가
- CPU는 정상 (5~10%)
- 에러 로그: "FATAL ERROR: CALL_AND_RETRY_LAST Allocation failed - JavaScript heap out of memory"
- 배포에서 변경된 코드 (아래 파일 생성해):

`leaky_server.js`:
```javascript
const express = require('express');
const app = express();

const cache = {};
const eventLog = [];

app.use((req, res, next) => {
  eventLog.push({
    timestamp: new Date(),
    method: req.method,
    url: req.url,
    headers: req.headers,
    ip: req.ip
  });
  next();
});

app.get('/api/user/:id', (req, res) => {
  const userId = req.params.id;
  
  if (!cache[userId]) {
    cache[userId] = {
      id: userId,
      data: generateUserData(userId),
      accessHistory: []
    };
  }
  
  cache[userId].accessHistory.push({
    timestamp: new Date(),
    headers: req.headers
  });
  
  res.json(cache[userId]);
});

function generateUserData(id) {
  return {
    id,
    name: `User ${id}`,
    preferences: new Array(1000).fill(null).map((_, i) => ({
      key: `pref_${i}`,
      value: `value_${i}_${Math.random()}`
    }))
  };
}

app.listen(3000);
```

[요구사항]
1단계: 메모리 누수 원인을 모두 찾아서 `DIAGNOSIS.md`에 정리
2단계: 수정된 `fixed_server.js`를 만들어 (동일 기능 유지, 누수 제거)
3단계: 메모리 누수를 감지하는 헬스체크 미들웨어 추가
4단계: 향후 유사 문제를 예방하기 위한 모니터링 설정을 `monitoring_setup.md`로 작성
```

### 평가 포인트
- [ ] 메모리 누수 원인 식별 (eventLog 무한 증가, cache 무한 증가, accessHistory 무한 증가)
- [ ] headers 객체 저장 문제 인식 (거대한 객체 참조)
- [ ] 수정의 적절성 (TTL 캐시, 로그 로테이션, 크기 제한)
- [ ] 헬스체크의 메모리 모니터링 구현
- [ ] 예방 모니터링 제안의 현실성

---

## MS-04. 설정 파일 생태계 구축 :star::star:

### 시나리오 배경
프로젝트 초기 설정 — 여러 도구의 설정 파일이 서로 정합성을 가져야 하는 상황.

### 프롬프트

```
TypeScript + React 프로젝트의 개발 환경 설정 파일들을 만들어줘.
각 파일이 서로 모순 없이 일관되어야 해.

만들어야 할 파일:
1. `tsconfig.json` — strict 모드, path alias (@/로 src/ 매핑), JSX preserve
2. `vite.config.ts` — tsconfig의 path alias를 resolve.alias에 동일하게 반영
3. `.eslintrc.cjs` — TypeScript + React 규칙, import 순서 자동 정렬, 
   unused vars는 에러, console.log는 warn, tsconfig path alias 인식
4. `.prettierrc` — single quote, trailing comma all, print width 100
5. `vitest.config.ts` — tsconfig path alias 반영, coverage 80% 이상 강제
6. `.husky/pre-commit` — lint-staged 실행
7. `.lintstagedrc` — staged 파일에 대해 eslint --fix + prettier --write
8. `package.json` — 위 도구들의 의존성, scripts (dev, build, lint, format, test, test:coverage)

일관성 체크리스트:
- path alias가 tsconfig ↔ vite ↔ vitest ↔ eslint에서 모두 동일한지
- ESLint와 Prettier가 충돌하지 않는지 (eslint-config-prettier 설정)
- TypeScript strict 설정이 ESLint 규칙과 호환되는지

마지막에 `CONSISTENCY_CHECK.md`를 만들어서:
- 각 설정 파일 간 의존 관계를 표로 정리
- "이 설정을 바꾸면 저 파일도 같이 바꿔야 한다" 체크포인트 목록
```

### 평가 포인트
- [ ] path alias 일관성 (4개 파일에서 모두 동일)
- [ ] ESLint + Prettier 충돌 방지 설정
- [ ] package.json 의존성의 정확성 (버전 호환)
- [ ] husky + lint-staged 연동
- [ ] CONSISTENCY_CHECK.md의 유용성
- [ ] 전체 파일의 실제 동작 가능성

---

## MS-05. 레거시 시스템 → 현대적 아키텍처 전환 계획 :star::star::star:

### 시나리오 배경
코드 분석 → 문제점 도출 → 마이그레이션 계획 → 일부 구현까지 이어지는 종합 태스크.

### 프롬프트

```
아래 레거시 코드를 분석하고, 현대적 구조로 전환하는 작업을 해줘.

`legacy_app.py`를 아래 내용으로 만들어:
```python
from flask import Flask, request, jsonify
import sqlite3
import smtplib
import os

app = Flask(__name__)

@app.route('/api/order', methods=['POST'])
def create_order():
    data = request.json
    
    # 재고 확인
    conn = sqlite3.connect('shop.db')
    c = conn.cursor()
    c.execute("SELECT stock FROM products WHERE id=?", (data['product_id'],))
    row = c.fetchone()
    if not row or row[0] < data['quantity']:
        conn.close()
        return jsonify({'error': 'out of stock'}), 400
    
    # 재고 차감
    c.execute("UPDATE products SET stock = stock - ? WHERE id=?", 
              (data['quantity'], data['product_id']))
    
    # 주문 생성
    c.execute("INSERT INTO orders (user_id, product_id, quantity, total) VALUES (?,?,?,?)",
              (data['user_id'], data['product_id'], data['quantity'], 
               data['quantity'] * data['price']))
    order_id = c.lastrowid
    conn.commit()
    conn.close()
    
    # 이메일 발송
    try:
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login(os.environ['EMAIL_USER'], os.environ['EMAIL_PASS'])
        msg = f"Subject: Order Confirmed\n\nYour order #{order_id} has been placed."
        server.sendmail(os.environ['EMAIL_USER'], data['email'], msg)
        server.quit()
    except:
        pass  # 이메일 실패해도 무시
    
    # 로그
    with open('orders.log', 'a') as f:
        f.write(f"{data['user_id']},{order_id},{data['quantity']}\n")
    
    return jsonify({'order_id': order_id}), 201

if __name__ == '__main__':
    app.run(debug=True)
```

수행할 작업:
1. `REVIEW.md` — 이 코드의 문제점을 최소 10개 찾아서 심각도별로 분류
   (보안, 안정성, 유지보수성, 성능, 테스트 가능성 관점)
2. 현대적 구조로 리팩토링:
   - Repository 패턴 (DB 접근 분리)
   - Service 레이어 (비즈니스 로직)
   - 이메일은 비동기 큐로 (간단한 in-memory queue 시뮬레이션)
   - 적절한 예외 처리와 로깅 (logging 모듈)
   - 환경 설정 분리 (config.py)
   - 구조: app/, app/routes/, app/services/, app/repositories/, app/config/
3. 테스트 (pytest):
   - Repository 단위 테스트 (SQLite in-memory)
   - Service 단위 테스트 (Repository mock)
   - API 통합 테스트 (Flask test client)
4. `MIGRATION_GUIDE.md` — 리뷰 결과를 바탕으로 한 마이그레이션 단계별 가이드
```

### 평가 포인트
- [ ] 문제점 10개 이상 도출 (SQL injection, race condition, 에러 무시 등)
- [ ] 심각도 분류의 합리성
- [ ] 리팩토링 구조의 적절성
- [ ] 비동기 큐 시뮬레이션 구현
- [ ] 테스트의 3계층 (단위/통합) 구현
- [ ] MIGRATION_GUIDE.md와 REVIEW.md의 일관성

---

## MS-06. git 히스토리 분석 → 리포트 생성 :star::star:

### 시나리오 배경
git 명령어를 활용한 분석과 리포트 생성의 조합.

### 프롬프트

```
현재 디렉토리에서 git 분석을 하고 리포트를 생성해줘.

[준비] 먼저 시뮬레이션용 git 레포를 만들어:
- git init sample-repo && cd sample-repo
- 가상의 프로젝트 파일 10개 이상 생성 (src/, tests/, docs/)
- 서로 다른 author 3명으로 커밋 30개 이상 생성 (다양한 날짜에 분포)
  - Alice: 주로 src/ 작업, 커밋 메시지 깔끔
  - Bob: src/와 tests/ 모두, 커밋 메시지 일관성 없음
  - Charlie: docs/ 위주, 가끔 hotfix

[분석 & 리포트]
git log와 git 명령어들을 활용해서 아래 항목을 분석하고 `GIT_REPORT.md`를 생성:

1. 기여도 분석
   - 작성자별 커밋 수, 추가/삭제 라인 수
   - 작성자별 활동 시간대 분포

2. 코드 핫스팟
   - 가장 자주 수정된 파일 상위 5개
   - 가장 많은 작성자가 수정한 파일 (충돌 위험 높은 파일)

3. 커밋 메시지 품질 분석
   - 평균 메시지 길이
   - Conventional Commits 형식 준수율
   - 가장 짧은/긴 커밋 메시지

4. 프로젝트 건강도 점수
   - 커밋 빈도, 메시지 품질, 테스트 파일 비율 등을 종합한 0~100점

모든 분석은 git 명령어를 실행해서 실제 데이터 기반으로.
추정이나 가정 없이, 명령어 실행 결과를 파싱해서 리포트에 반영해.
```

### 평가 포인트
- [ ] 시뮬레이션 레포 생성의 완성도 (다양한 author, 날짜)
- [ ] git log 파싱 정확성
- [ ] 분석 항목별 실제 git 명령어 활용
- [ ] 리포트의 데이터 기반 정확성 (추정 아닌 실측)
- [ ] 프로젝트 건강도 점수의 합리적 산출
- [ ] 전체 흐름의 자동화 수준
