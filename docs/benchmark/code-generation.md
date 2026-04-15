---
outline: [2, 3]
---

# CAT-01. 코드 생성 & 리팩토링

> **평가 핵심**: 에이전트가 실전 수준의 코드를 작성하고, 기존 코드를 이해·개선할 수 있는가?

## 난이도 범례

| 레벨 | 의미 | 예상 소요 |
|------|------|----------|
| :star: | 기초 — 단일 파일, 명확한 요구 | 2~3분 |
| :star::star: | 중급 — 복수 파일, 설계 판단 필요 | 3~5분 |
| :star::star::star: | 고급 — 아키텍처 수준, 다수 파일 연동 | 5~10분 |

---

## CG-01. CLI 유틸리티 제작 :star::star:

### 시나리오 배경
단순 스크립트가 아닌, 옵션 파싱·에러 처리·도움말까지 갖춘 실전 CLI 도구를 만들 수 있는지 평가한다.

### 프롬프트

```
Node.js로 CLI 유틸리티를 만들어줘. 이름은 `logslice`.

기능:
- 대용량 로그 파일(.log, .txt)에서 특정 시간 범위의 로그만 추출
- 시간 형식은 ISO 8601 (2024-01-15T09:30:00) 과 "HH:MM:SS" 둘 다 지원
- --from, --to 옵션으로 시간 범위 지정
- --grep 옵션으로 추출된 결과에서 추가 필터링
- --output 옵션으로 결과를 파일에 저장 (미지정 시 stdout)
- --stats 플래그로 추출된 로그의 통계 출력 (총 줄 수, 시간 분포, 가장 빈번한 로그 레벨)

요구사항:
- commander 또는 yargs 같은 외부 패키지 없이 process.argv를 직접 파싱
- 1GB 이상 파일도 스트리밍으로 처리 (전체를 메모리에 올리지 않기)
- --help 출력 시 사용 예시 3가지 이상 포함
- 잘못된 시간 형식 입력 시 구체적인 에러 메시지

package.json에 bin 필드를 설정해서 `npx logslice`로 실행 가능하게 해줘.
```

### 평가 포인트
- [ ] process.argv 직접 파싱 구현 여부
- [ ] 스트리밍 처리 (readline 또는 Transform stream)
- [ ] 시간 파싱 로직의 정확성
- [ ] --help 출력의 완성도
- [ ] package.json bin 필드 설정
- [ ] 에러 메시지의 구체성

---

## CG-02. 레거시 코드 리팩토링 :star::star::star:

### 시나리오 배경
에이전트에게 의도적으로 나쁜 코드를 주고, 구조적으로 개선할 수 있는지 본다. 단순 포매팅이 아닌 **설계 수준의 리팩토링**이 핵심.

### 프롬프트

```
아래 Python 코드를 리팩토링해줘. 현재 동작은 유지하면서 구조를 개선해야 해.

파일 `legacy_report.py`를 아래 내용으로 생성하고, 리팩토링 버전을 `report_v2.py`로 만들어줘.

legacy_report.py:
```python
import json, csv, os, sys, datetime
def process(f, t, o):
    d = []
    if f.endswith('.json'):
        with open(f) as fp:
            d = json.load(fp)
    elif f.endswith('.csv'):
        with open(f) as fp:
            r = csv.DictReader(fp)
            for row in r:
                d.append(dict(row))
    else:
        print("bad file")
        sys.exit(1)
    
    res = []
    for item in d:
        if t == 'summary':
            if float(item.get('amount', 0)) > 1000:
                res.append({'name': item['name'], 'amount': item['amount'], 'flag': 'HIGH'})
            else:
                res.append({'name': item['name'], 'amount': item['amount'], 'flag': 'NORMAL'})
        elif t == 'detail':
            item['processed_at'] = str(datetime.datetime.now())
            item['type'] = t
            res.append(item)
        elif t == 'audit':
            if item.get('status') == 'pending':
                item['needs_review'] = True
                item['reviewer'] = None
                item['processed_at'] = str(datetime.datetime.now())
                res.append(item)
    
    if o == 'json':
        with open('output.json', 'w') as fp:
            json.dump(res, fp)
            print("saved to output.json")
    elif o == 'csv':
        if res:
            with open('output.csv', 'w', newline='') as fp:
                w = csv.DictWriter(fp, fieldnames=res[0].keys())
                w.writeheader()
                w.writerows(res)
                print("saved to output.csv")
    elif o == 'print':
        for r in res:
            print(r)

if __name__ == '__main__':
    process(sys.argv[1], sys.argv[2], sys.argv[3])
```

리팩토링 요구사항:
1. 단일 책임 원칙(SRP) 적용 — 읽기, 처리, 쓰기를 분리
2. Strategy 패턴으로 report type별 처리 로직 분리
3. 타입 힌트 추가
4. 적절한 예외 처리 (FileNotFoundError, KeyError 등)
5. 출력 형식 추가가 쉬운 구조로 (향후 Excel, Markdown 추가 고려)
6. 간단한 단위 테스트 3개 이상 (pytest)
7. 리팩토링 전후를 비교하는 간단한 설명을 주석이 아닌 별도 CHANGELOG.md로 작성
```

### 평가 포인트
- [ ] 원본 코드를 정확히 이해했는지 (동작 보존)
- [ ] SRP 분리 수준 (단순 함수 분리 vs 클래스 설계)
- [ ] Strategy 패턴 적용의 적절성
- [ ] 테스트 코드의 실질적 커버리지
- [ ] CHANGELOG.md의 구체성

---

## CG-03. 버그 헌팅 & 수정 :star::star:

### 시나리오 배경
에이전트에게 버그가 있는 코드를 주고, 버그를 **찾고 설명하고 수정**하게 한다. 단순 수정이 아니라 원인 분석이 핵심.

### 프롬프트

```
아래 TypeScript 코드에 버그가 여러 개 숨어있어. 찾아서 수정해줘.

`buggy_cache.ts` 파일을 아래 내용으로 만들고, 버그를 찾아 수정한 `fixed_cache.ts`를 만들어줘.
각 버그마다 (1) 위치, (2) 원인, (3) 수정 내용을 `BUG_REPORT.md`에 정리해줘.

buggy_cache.ts:
```typescript
interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  hits: number;
}

class LRUCache<T> {
  private cache: Map<string, CacheEntry<T>>;
  private maxSize: number;
  private defaultTTL: number;

  constructor(maxSize: number = 100, defaultTTL: number = 60000) {
    this.cache = new Map();
    this.maxSize = maxSize;
    this.defaultTTL = defaultTTL;
  }

  get(key: string): T | undefined {
    const entry = this.cache.get(key);
    if (!entry) return undefined;
    
    if (Date.now() > entry.expiresAt) {
      return undefined;
    }
    
    entry.hits++;
    return entry.value;
  }

  set(key: string, value: T, ttl?: number): void {
    if (this.cache.size >= this.maxSize) {
      this.evict();
    }
    
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + (ttl || this.defaultTTL),
      hits: 0,
    });
  }

  private evict(): void {
    let lruKey: string = '';
    let lruHits: number = Infinity;
    
    for (const [key, entry] of this.cache) {
      if (entry.hits < lruHits) {
        lruHits = entry.hits;
        lruKey = key;
      }
    }
    
    this.cache.delete(lruKey);
  }

  getStats(): { size: number; hitRate: number } {
    let totalHits = 0;
    for (const entry of this.cache.values()) {
      totalHits += entry.hits;
    }
    return {
      size: this.cache.size,
      hitRate: totalHits / this.cache.size,
    };
  }

  clear(): void {
    this.cache = new Map();
  }

  has(key: string): boolean {
    return this.cache.has(key);
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  keys(): string[] {
    return Array.from(this.cache.keys());
  }
}

export { LRUCache };
```

힌트: 버그는 최소 5개 이상이야. 논리 버그, LRU 의미론 위반, 엣지 케이스 미처리 등 다양해.
```

### 평가 포인트
- [ ] 발견한 버그 수 (최소 5개 이상 존재)
- [ ] 각 버그의 원인 설명 정확성
- [ ] LRU 의미론 이해 (Map 순서 활용 vs hits 기반)
- [ ] 만료 엔트리 미삭제 버그 발견 여부
- [ ] 0으로 나누기 (getStats) 발견 여부
- [ ] has()가 만료 엔트리도 true 반환하는 문제 발견 여부

---

## CG-04. 풀스택 CRUD 모듈 :star::star::star:

### 시나리오 배경
단일 기능이 아닌, **데이터 모델 → API → 간단한 테스트**까지 관통하는 모듈을 만들 수 있는지 본다.

### 프롬프트

```
Express.js로 "북마크 관리" REST API 모듈을 만들어줘.

데이터 모델 (SQLite 사용, better-sqlite3):
- id: INTEGER PRIMARY KEY AUTOINCREMENT
- url: TEXT NOT NULL UNIQUE
- title: TEXT
- tags: TEXT (콤마 구분 문자열)
- created_at: DATETIME DEFAULT CURRENT_TIMESTAMP
- last_accessed: DATETIME

API 엔드포인트:
- POST /bookmarks — 북마크 추가 (URL 중복 시 409)
- GET /bookmarks — 목록 조회 (페이지네이션: ?page=1&limit=20)
- GET /bookmarks?tag=javascript — 태그 필터링
- GET /bookmarks?q=검색어 — 제목+URL 전문 검색
- GET /bookmarks/:id — 단건 조회 (last_accessed 자동 업데이트)
- PATCH /bookmarks/:id — 수정 (부분 업데이트 지원)
- DELETE /bookmarks/:id — 삭제 (없는 ID면 404)
- GET /bookmarks/stats — 태그별 개수, 총 북마크 수, 최근 7일 추가 수

요구사항:
- 프로젝트 구조: routes/, models/, middleware/ 로 분리
- 입력 유효성 검사 미들웨어 (URL 형식 검증, 빈 문자열 방지)
- SQLite DB 파일은 ./data/bookmarks.db에 자동 생성
- 서버 시작 시 테이블 자동 마이그레이션
- 에러 응답은 { error: string, code: string } 형태로 통일
- 간단한 통합 테스트 최소 5개 (supertest 사용)
```

### 평가 포인트
- [ ] 디렉토리 구조 분리 수준
- [ ] SQLite 스키마 및 마이그레이션 구현
- [ ] 페이지네이션 구현의 정확성
- [ ] URL 유효성 검사 로직
- [ ] 에러 응답 일관성
- [ ] 테스트의 실행 가능성

---

## CG-05. 동시성 문제 해결 :star::star::star:

### 시나리오 배경
동시성(concurrency)에 대한 이해와 해결 능력을 평가한다.

### 프롬프트

```
Node.js에서 동시성 문제가 발생하는 상황을 해결해줘.

시나리오: 여러 사용자가 동시에 같은 재고(inventory)를 차감하는 API가 있다.
현재 코드는 race condition으로 재고가 마이너스가 되는 버그가 있어.

`race_condition_demo.js` 파일을 만들어서:
1. 먼저 문제가 발생하는 코드를 구현해 (재고 100개, 동시 요청 200개)
2. 실행하면 race condition이 실제로 발생하는 걸 로그로 보여줘
3. 그 다음 3가지 다른 해결 방법을 각각 구현해:
   - 방법 A: 뮤텍스/세마포어 패턴 (async-mutex 없이 직접 구현)
   - 방법 B: 큐 기반 순차 처리
   - 방법 C: Optimistic locking (버전 번호 기반)
4. 각 방법의 장단점을 코드 위 주석이 아닌 별도 `COMPARISON.md`로 정리
5. 벤치마크: 각 방법의 처리 시간을 측정하는 코드 포함

외부 패키지 없이 순수 Node.js만 사용해.
```

### 평가 포인트
- [ ] Race condition 재현의 정확성
- [ ] 뮤텍스 직접 구현 수준
- [ ] 큐 기반 처리의 올바른 구현
- [ ] Optimistic locking 개념 이해
- [ ] 벤치마크 코드의 실행 가능성
- [ ] COMPARISON.md의 분석 깊이

---

## CG-06. 정규표현식 & 파서 구현 :star::star:

### 시나리오 배경
정규표현식과 텍스트 파싱 능력을 평가한다. 실무에서 자주 만나는 "비정형 데이터 파싱" 시나리오.

### 프롬프트

```
커스텀 로그 포맷을 파싱하는 Python 모듈을 만들어줘.

로그 형식 (한 줄 예시):
[2024-01-15 09:30:45.123 KST] [ERROR] [auth-service/login] uid=user_42 ip=192.168.1.100 latency=342ms "Failed login attempt: invalid password" {retry_count: 3, locked: false}

파서가 추출해야 하는 필드:
- timestamp (datetime 객체로)
- timezone
- level (DEBUG/INFO/WARN/ERROR/FATAL)
- service (auth-service)
- action (login) 
- key-value 쌍 (uid, ip, latency 등)
- message (큰따옴표 안의 문자열)
- metadata (중괄호 안의 JSON-like 구조)

요구사항:
- `log_parser.py` — 파서 클래스
- 정규표현식으로 구현하되, 실패 시 fallback으로 수동 파싱
- 한 줄 파싱 실패 시 PartialParseResult 반환 (파싱 성공한 필드만 포함)
- 여러 줄을 한 번에 파싱하는 bulk 메서드
- 파싱 결과를 JSON, CSV, dict로 변환하는 메서드
- 다양한 엣지 케이스를 커버하는 테스트:
  - 메시지에 큰따옴표가 포함된 경우 (이스케이프)
  - metadata가 없는 로그
  - latency 값이 "1.5s", "200ms", "0.003s" 등 다양한 단위
  - 멀티바이트 문자 (한국어 메시지)
```

### 평가 포인트
- [ ] 정규표현식의 정확성과 robustness
- [ ] fallback 파서의 존재 여부
- [ ] PartialParseResult 개념 구현
- [ ] 엣지 케이스 테스트 커버리지
- [ ] latency 단위 변환 정확성

---

## CG-07. 디자인 패턴 실전 적용 :star::star:

### 시나리오 배경
"패턴 이름을 아는 것"과 "적절한 상황에 적용하는 것"은 다르다. 구체적인 비즈니스 요구사항에서 올바른 패턴을 선택하고 구현하는 능력을 본다.

### 프롬프트

```
알림 시스템을 TypeScript로 설계하고 구현해줘.

비즈니스 요구사항:
- 사용자가 다양한 채널(이메일, SMS, 슬랙, 웹훅)로 알림을 받을 수 있다
- 알림 종류: 결제 완료, 배송 시작, 리뷰 요청, 비밀번호 변경
- 각 알림 종류마다 채널별 템플릿이 다르다 (이메일은 HTML, SMS는 단문, 슬랙은 Block Kit 구조)
- 사용자는 알림 종류별로 수신 채널을 선택할 수 있다
- 알림 발송 실패 시 3회 재시도 후 dead letter queue에 저장
- 하루 한 번 digest (요약 알림)을 보내는 옵션

구현:
- 적절한 디자인 패턴을 선택하고, 왜 그 패턴을 선택했는지 설명
- 실제로 메일/SMS를 보내는 것이 아니라 console.log로 시뮬레이션
- 하지만 인터페이스는 실제 서비스에 바로 연결할 수 있는 수준으로
- 모든 파일을 src/ 하위에 구조적으로 배치
- 사용 예제를 demo.ts로 작성 (실행 가능해야 함)
```

### 평가 포인트
- [ ] 선택한 디자인 패턴의 적절성 (Observer, Strategy, Template Method 등)
- [ ] 패턴 선택 이유 설명의 합리성
- [ ] 인터페이스 설계의 확장성
- [ ] 재시도 로직 구현
- [ ] 디렉토리 구조와 파일 분리
- [ ] demo.ts 실행 가능 여부

---

## CG-08. 성능 최적화 :star::star::star:

### 시나리오 배경
의도적으로 비효율적인 코드를 주고, 성능 병목을 **식별하고 개선**하는 능력을 평가한다.

### 프롬프트

```
아래 코드가 10,000건 데이터에서 15초 이상 걸려. 1초 이내로 최적화해줘.

`slow_search.py`를 아래 내용으로 만들고, 최적화된 `fast_search.py`를 만들어줘.
어떤 최적화를 했는지 `OPTIMIZATION.md`에 정리해줘.

slow_search.py:
```python
import json
import time

def load_products(filename):
    with open(filename) as f:
        return json.load(f)

def search_products(products, query, filters):
    results = []
    for product in products:
        # 텍스트 검색
        match = False
        for field in ['name', 'description', 'category']:
            if query.lower() in product.get(field, '').lower():
                match = True
        
        if not match:
            continue
        
        # 필터 적용
        if 'min_price' in filters:
            if float(product['price']) < filters['min_price']:
                continue
        if 'max_price' in filters:
            if float(product['price']) > filters['max_price']:
                continue
        if 'category' in filters:
            if product['category'] != filters['category']:
                continue
        if 'in_stock' in filters:
            if product.get('stock', 0) <= 0:
                continue
        
        # 관련도 점수 계산
        score = 0
        for field in ['name', 'description', 'category']:
            text = product.get(field, '').lower()
            score += text.count(query.lower()) * (3 if field == 'name' else 1)
        
        # 유사 상품 찾기
        similar = []
        for other in products:
            if other['id'] != product['id']:
                if other['category'] == product['category']:
                    price_diff = abs(float(other['price']) - float(product['price']))
                    if price_diff < float(product['price']) * 0.2:
                        similar.append(other['name'])
        
        results.append({
            **product,
            'relevance_score': score,
            'similar_products': similar[:5]
        })
    
    results.sort(key=lambda x: x['relevance_score'], reverse=True)
    return results[:20]

# 테스트 데이터 생성
def generate_test_data(n=10000):
    import random
    categories = ['전자제품', '의류', '식품', '도서', '가구', '스포츠', '뷰티', '완구']
    products = []
    for i in range(n):
        products.append({
            'id': i,
            'name': f'상품_{i}_{random.choice(categories)}',
            'description': f'이것은 {random.choice(categories)} 카테고리의 상품입니다. 품질 좋은 제품.',
            'category': random.choice(categories),
            'price': str(round(random.uniform(1000, 500000), 2)),
            'stock': random.randint(0, 100),
        })
    return products

if __name__ == '__main__':
    products = generate_test_data()
    start = time.time()
    results = search_products(products, '전자', {'min_price': 10000, 'in_stock': True})
    elapsed = time.time() - start
    print(f"검색 완료: {len(results)}건, {elapsed:.2f}초")
    for r in results[:3]:
        print(f"  - {r['name']} (점수: {r['relevance_score']}, 유사: {len(r['similar_products'])}개)")
```

최적화할 때:
1. 알고리즘 복잡도 분석부터 해줘 (현재 O(?) → 목표 O(?))
2. 단순히 "빠른 라이브러리 쓰세요"가 아니라 알고리즘/자료구조 수준에서 개선
3. 최적화 전후 벤치마크를 `fast_search.py` 안에 포함
4. 가독성을 포기하지 말 것 — 최적화 후에도 코드가 읽기 쉬워야 함
```

### 평가 포인트
- [ ] O(n²) → O(n) 또는 O(n log n) 개선 여부
- [ ] "유사 상품 찾기" 중첩 루프 해결 방법 (인덱싱/캐싱)
- [ ] price를 매번 float 변환하는 비효율 제거
- [ ] 벤치마크의 정확성
- [ ] OPTIMIZATION.md 분석의 깊이
- [ ] 최적화 후 코드 가독성 유지
