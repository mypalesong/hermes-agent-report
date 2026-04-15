---
outline: [2, 3]
---

# CAT-05. 데이터 처리 & 분석

> **평가 핵심**: 에이전트가 비정형 데이터를 파싱·변환·분석하고, 의미 있는 인사이트를 도출할 수 있는가?

## 난이도 범례

| 레벨 | 의미 | 예상 소요 |
|------|------|----------|
| :star: | 기초 — 단일 형식, 단순 변환 | 2~3분 |
| :star::star: | 중급 — 복수 형식, 통계 분석 | 3~5분 |
| :star::star::star: | 고급 — 복합 파이프라인, 시각화 | 5~10분 |

---

## DA-01. CSV 정제 & 통합 :star::star:

### 시나리오 배경
실무에서 가장 흔한 "더러운 데이터" 정리 작업.

### 프롬프트

```
3개의 CSV 파일을 정제하고 통합하는 Python 스크립트를 만들어줘.

먼저 테스트용 CSV 파일 3개를 생성해:

1. `sales_2023.csv` (500행)
   - columns: date, product_name, category, quantity, unit_price, customer_id
   - 더러운 데이터 포함: 
     - 날짜 형식 혼재 (2023-01-15, 01/15/2023, Jan 15 2023)
     - quantity에 가끔 음수, 문자열("five"), 빈 값
     - unit_price에 "$1,234.56" 형식과 "1234.56" 형식 혼재
     - 일부 행에 product_name이 대소문자 불일치 ("iPhone", "IPHONE", "iphone")
     - customer_id에 가끔 NULL, N/A, - 등

2. `sales_2024_q1.csv` (200행)
   - 같은 컬럼이지만 컬럼명이 다름: date→sale_date, product_name→item, unit_price→price
   - UTF-8 BOM 인코딩

3. `returns.csv` (50행)
   - columns: return_date, order_date, product_name, quantity, reason
   - order_date가 sales의 date와 매칭됨

`data_cleaner.py`를 만들어:
1. 세 파일을 읽어서 컬럼명 통일
2. 데이터 정제:
   - 날짜를 YYYY-MM-DD로 통일
   - 수량: 음수→양수, 문자열→숫자 변환, 변환 불가→0
   - 가격: 통화 기호·쉼표 제거 후 float
   - 상품명: 소문자 통일 후 원래 케이스 매핑 테이블 적용
   - NULL 계열 값 통일 처리
3. 반품 데이터 조인 (판매 - 반품 = 순매출)
4. 정제 결과 요약 리포트:
   - 총 레코드 수 (원본 → 정제 후)
   - 수정된 값 수 (카테고리별)
   - 제거된 레코드 수와 이유
5. 정제된 데이터를 `cleaned_sales.csv`로 출력
6. 리포트를 `cleaning_report.txt`로 출력

pandas 사용 가능하지만, 각 정제 단계를 함수로 분리해서 재사용 가능하게.
```

### 평가 포인트
- [ ] 테스트 데이터 생성의 다양성 (실제 더러운 데이터를 잘 모사)
- [ ] 날짜 파싱의 정확성 (3가지 형식 모두)
- [ ] 컬럼명 매핑 로직
- [ ] NULL 계열 값 통일 처리
- [ ] 정제 리포트의 상세도
- [ ] 함수 분리와 재사용 가능성

---

## DA-02. JSON 로그 분석 & 대시보드 :star::star::star:

### 시나리오 배경
대량의 JSON 로그를 분석하고 HTML 대시보드를 생성.

### 프롬프트

```
API 서버 로그를 분석하고 HTML 대시보드를 만들어줘.

[1단계] `generate_logs.py` — 테스트 로그 생성
- 10,000건의 JSON 로그를 `api_logs.jsonl`에 생성 (JSON Lines 형식)
- 각 로그:
  ```json
  {
    "timestamp": "2024-03-15T09:30:45.123Z",
    "method": "GET|POST|PUT|DELETE",
    "path": "/api/users|/api/orders|/api/products|/api/auth/login|/api/search",
    "status_code": 200|201|400|401|403|404|500|503,
    "response_time_ms": 15~5000,
    "user_id": "user_1~user_500" 또는 null,
    "user_agent": "다양한 브라우저/봇",
    "request_size_bytes": 0~50000,
    "response_size_bytes": 100~500000
  }
  ```
- 현실적 분포: 200이 70%, 404가 10%, 500이 5%, 나머지 15%
- 시간대별 트래픽: 오전 9~12시 피크, 새벽 2~5시 최저
- 가끔 500 에러 burst (연속 50건) 삽입 — 장애 시뮬레이션

[2단계] `analyze_logs.py` — 분석 스크립트
분석 항목:
1. 전체 요약: 총 요청 수, 성공률, 평균/P50/P95/P99 응답시간
2. 엔드포인트별: 요청 수, 평균 응답시간, 에러율
3. 시간대별 트래픽 분포 (1시간 단위)
4. 에러 분석: 상태코드별 빈도, 에러 집중 시간대
5. 사용자 분석: 가장 활발한 사용자 TOP 10, 인증 없는 요청 비율
6. 성능 이상 감지: 응답시간 P95 이상인 요청의 패턴
7. 장애 구간 자동 감지: 500 에러가 1분 내 10건 이상 연속된 구간

[3단계] `dashboard.html` — 분석 결과 시각화
- Chart.js 또는 순수 SVG로 차트 생성
- 포함할 차트:
  - 시간대별 요청 수 (라인 차트)
  - 상태코드 분포 (도넛 차트)
  - 엔드포인트별 응답시간 (바 차트)
  - 장애 구간 하이라이트 (타임라인)
- 다크 테마, 반응형
- analyze_logs.py가 JSON으로 출력 → dashboard.html이 읽어서 렌더링

모든 단계를 실행하는 `run.sh` 포함.
```

### 평가 포인트
- [ ] 로그 생성의 현실적 분포
- [ ] P50/P95/P99 계산 정확성
- [ ] 장애 구간 자동 감지 알고리즘
- [ ] 차트의 정보 전달력
- [ ] HTML 대시보드의 완성도
- [ ] 파이프라인(생성→분석→시각화)의 연결성

---

## DA-03. 정규표현식으로 비정형 데이터 추출 :star::star:

### 시나리오 배경
비정형 텍스트에서 구조화된 데이터를 추출.

### 프롬프트

```
비정형 텍스트에서 구조화된 데이터를 추출하는 스크립트를 만들어줘.

`sample_emails.txt`를 만들어 (가상의 이메일 10통 내용):
- 주문 확인 이메일, 배송 추적 이메일, 청구서 이메일 등 혼합
- 각 이메일에는: 주문번호, 금액, 날짜, 주소, 연락처 등이 다양한 형식으로 포함
- 형식 예시:
  - "주문번호: ORD-2024-001234"
  - "Order #001234"
  - "주문번호 001234을 확인해주세요"
  - "₩1,234,567", "$1,234.56", "1234567원"
  - "010-1234-5678", "01012345678", "+82-10-1234-5678"
  - "2024년 3월 15일", "2024-03-15", "Mar 15, 2024"

`email_parser.py`를 만들어:
1. 각 이메일을 분리 (구분자: "---" 또는 "From:" 라인)
2. 각 이메일에서 추출:
   - 주문번호 (다양한 형식 대응)
   - 금액 (원화/달러, 다양한 포맷)
   - 전화번호 (다양한 형식 → 010-XXXX-XXXX로 통일)
   - 날짜 (다양한 형식 → YYYY-MM-DD로 통일)
   - 이메일 주소
3. 추출 결과를 JSON과 CSV로 출력
4. 추출 신뢰도 표시 (패턴 매칭 확실성에 따라 high/medium/low)
5. 추출 못 한 필드는 null이 아닌 이유와 함께 표시

테스트: 위 파서가 10통 모두에서 올바르게 추출하는지 검증하는 테스트 코드.
```

### 평가 포인트
- [ ] 다양한 주문번호 형식 대응
- [ ] 금액 파싱의 정확성 (원화/달러, 쉼표/단위)
- [ ] 전화번호 정규화
- [ ] 날짜 형식 통일
- [ ] 신뢰도 표시의 합리성
- [ ] 테스트 커버리지

---

## DA-04. SQL 쿼리 생성 & 최적화 :star::star:

### 시나리오 배경
자연어 요구사항을 SQL로 변환하고 최적화하는 능력.

### 프롬프트

```
아래 스키마와 요구사항으로 SQL 쿼리를 작성해줘. SQLite로 실행 가능해야 해.

먼저 `schema.sql`을 만들어:
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE,
    department TEXT,
    hire_date DATE,
    salary DECIMAL(10,2),
    manager_id INTEGER REFERENCES users(id),
    is_active BOOLEAN DEFAULT 1
);

CREATE TABLE projects (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    department TEXT,
    budget DECIMAL(12,2),
    start_date DATE,
    end_date DATE,
    status TEXT CHECK(status IN ('planning','active','completed','cancelled'))
);

CREATE TABLE assignments (
    user_id INTEGER REFERENCES users(id),
    project_id INTEGER REFERENCES projects(id),
    role TEXT CHECK(role IN ('lead','member','reviewer')),
    hours_allocated DECIMAL(5,1),
    PRIMARY KEY (user_id, project_id)
);

CREATE TABLE timesheets (
    id INTEGER PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    project_id INTEGER REFERENCES projects(id),
    work_date DATE,
    hours_worked DECIMAL(4,1),
    description TEXT
);
```

테스트 데이터도 생성: users 50명, projects 20개, assignments 100개, timesheets 1000개

그리고 아래 자연어 요구사항 각각에 대해 SQL 쿼리를 작성:

Q1. "각 부서별로, 현재 활성화된 프로젝트 수와 해당 프로젝트에 배정된 인원 수를 보여줘. 프로젝트가 없는 부서도 포함."

Q2. "매니저별로 직속 부하 중 가장 급여가 높은 사람과 낮은 사람의 차이를 구하고, 차이가 큰 순으로 정렬해줘. 매니저 이름도 같이 보여줘."

Q3. "지난 3개월간, 프로젝트별로 배정된 시간(hours_allocated) 대비 실제 작업 시간(hours_worked)의 비율을 구해줘. 150% 이상인 프로젝트는 '초과', 80% 미만은 '미달'로 표시."

Q4. "한 번도 프로젝트에 참여하지 않은 활성 사용자 목록과, 3개 이상 프로젝트에 동시 참여 중인 사용자 목록을 각각 구해줘."

Q5. "부서별 월별 총 작업시간 추이를 보여주는 pivot-like 결과를 만들어줘 (최근 6개월)."

각 쿼리를 `queries.sql`에 작성하고:
- 각 쿼리 위에 주석으로 설명
- 인덱스 추천 (이 쿼리를 자주 실행한다면 어떤 인덱스?)
- 실행 결과를 확인하는 `run_queries.py` 작성 (SQLite에서 실행, 결과 출력)
```

### 평가 포인트
- [ ] SQL 문법 정확성 (SQLite 호환)
- [ ] Q1: LEFT JOIN 활용
- [ ] Q2: 셀프 조인 + 집계
- [ ] Q3: 비율 계산 + CASE 구분
- [ ] Q4: NOT EXISTS / HAVING COUNT >= 3
- [ ] Q5: 피벗 쿼리 구현 (CASE WHEN 활용)
- [ ] 인덱스 추천의 합리성

---

## DA-05. 시계열 데이터 이상 탐지 :star::star::star:

### 시나리오 배경
모니터링 데이터에서 이상을 자동 탐지하는 알고리즘 구현.

### 프롬프트

```
서버 모니터링 메트릭에서 이상치를 탐지하는 Python 프로그램을 만들어줘.

[1단계] `generate_metrics.py` — 시계열 데이터 생성
- 7일간의 서버 메트릭 (1분 간격 = 10,080 데이터 포인트)
- 메트릭:
  - cpu_percent: 기본 20~40%, 주간(9~18시) 40~70%, 피크(점심) 60~80%
  - memory_percent: 서서히 증가 트렌드 (memory leak 시뮬레이션)
  - request_count: 시간대별 사인파 패턴
  - error_rate: 기본 0.1~0.5%, 가끔 스파이크(5~20%)
  - response_time_ms: 기본 50~200ms, CPU 높을 때 비례 증가
- 의도적 이상 삽입 (각각 다른 날에):
  - Day 2: CPU 급등 (95%+ 30분간)
  - Day 4: Memory 급증 (70→95% 2시간에 걸쳐)
  - Day 5: Error rate 폭발 (15%+ 1시간)
  - Day 6: Response time 점진적 악화 (2시간에 걸쳐 50ms→2000ms)
- `metrics.csv`로 출력

[2단계] `anomaly_detector.py` — 이상 탐지
3가지 알고리즘 구현:
1. Z-Score 기반: 이동 평균 ± 3σ 벗어나면 이상
2. IQR 기반: 이동 윈도우의 Q1-1.5*IQR ~ Q3+1.5*IQR 밖이면 이상
3. 변화율 기반: 이전 구간 대비 급격한 변화 (기울기) 감지

각 알고리즘이:
- 이상 구간의 시작/끝 시간
- 이상 심각도 (warning / critical)
- 영향받은 메트릭
을 출력

[3단계] `report.py` — 분석 리포트
- 각 알고리즘의 탐지 결과 비교
- 정밀도/재현율 계산 (의도적으로 삽입한 이상 = ground truth)
- 어떤 알고리즘이 어떤 유형의 이상에 강한지 분석
- 결과를 `anomaly_report.md`로 출력

외부 패키지 최소화: numpy만 허용 (pandas, sklearn 등 사용 금지)
```

### 평가 포인트
- [ ] 시계열 데이터 생성의 현실성
- [ ] 의도적 이상 삽입의 다양성
- [ ] Z-Score 이동 평균 구현 정확성
- [ ] IQR 기반 탐지 구현
- [ ] 변화율 감지 알고리즘
- [ ] 정밀도/재현율 계산의 정확성
- [ ] 알고리즘 비교 분석의 깊이

---

## DA-06. 웹 스크레이핑 → 구조화 :star::star:

### 시나리오 배경
HTML 파싱과 데이터 구조화 능력. (실제 웹 접근 없이 HTML 파일로 시뮬레이션)

### 프롬프트

```
HTML 페이지에서 데이터를 추출해서 구조화하는 스크립트를 만들어줘.

먼저 `sample_page.html`을 만들어 — 가상의 부동산 매물 목록 페이지:
- 매물 20개 (아파트, 오피스텔, 빌라 혼합)
- 각 매물: 이름, 가격(3억 2,000만원 / 월세 50/30 형식), 면적(84㎡/25평), 
  위치, 층수, 방수/화장실수, 입주가능일, 특징 태그
- 일부 매물은 가격이 "가격 문의"
- HTML 구조는 일관되지 않음:
  - 일부는 `<div class="item">`, 일부는 `<article class="listing">`
  - 가격 형식이 제각각
  - 면적이 ㎡만 있거나 평만 있거나 둘 다

`scraper.py`를 만들어 (BeautifulSoup 사용 가능):
1. HTML에서 모든 매물 추출
2. 데이터 정규화:
   - 가격: 모두 "만원" 단위 숫자로 (월세는 보증금/월세 분리)
   - 면적: ㎡과 평 둘 다 계산 (1평 = 3.3058㎡)
   - 입주가능일: YYYY-MM-DD 형식
3. 추출 결과를 JSON으로 저장 (`properties.json`)
4. 간단한 분석:
   - 유형별 평균 가격
   - 평당 가격 순위
   - 지역별 매물 수
5. 분석 결과를 markdown 테이블로 출력

비정형 HTML 대응 전략:
- 두 가지 이상의 CSS 셀렉터를 시도
- 파싱 실패 시 해당 필드 건너뛰고 로그 출력
```

### 평가 포인트
- [ ] HTML 생성의 현실성 (비일관적 구조)
- [ ] 복수 CSS 셀렉터 대응
- [ ] 한국 부동산 가격 형식 파싱
- [ ] ㎡↔평 변환 정확성
- [ ] 파싱 실패 시 graceful 처리
- [ ] 분석 결과의 유용성

---

## DA-07. 엑셀 리포트 자동 생성 :star::star:

### 시나리오 배경
데이터를 처리하여 서식이 적용된 엑셀 리포트를 생성하는 능력.

### 프롬프트

```
월간 매출 리포트를 엑셀로 자동 생성하는 Python 스크립트를 만들어줘.

입력 데이터: `monthly_sales.json`을 만들어 (가상 데이터):
- 12개월간 데이터
- 카테고리 5개 (전자제품, 의류, 식품, 가구, 스포츠)
- 지역 4개 (서울, 부산, 대구, 광주)
- 각 조합별: 매출액, 주문건수, 반품건수, 신규고객수

`generate_report.py` (openpyxl 사용):

Sheet 1 — "요약":
- 월별 총 매출 테이블 (서식: 헤더 파랑 배경, 숫자에 천단위 콤마, 음수는 빨강)
- 전월 대비 증감률 컬럼 (상승↑ 초록, 하락↓ 빨강)
- 하단에 연간 합계, 평균, 최대/최소 월

Sheet 2 — "카테고리별":
- 카테고리 × 월 매트릭스
- 조건부 서식: 매출 상위 20% 셀 → 초록 배경, 하위 20% → 빨강 배경
- 각 카테고리별 연간 합계

Sheet 3 — "지역별":
- 지역 × 카테고리 크로스탭
- 열 너비 자동 조정
- 테두리 적용

Sheet 4 — "트렌드":
- 월별 총 매출 라인 차트
- 카테고리별 매출 스택 바 차트
- 차트 제목, 범례, 축 라벨 포함

파일명: `monthly_report_2024.xlsx`
```

### 평가 포인트
- [ ] 테스트 데이터 생성의 현실성
- [ ] 셀 서식 (색상, 폰트, 정렬) 적용
- [ ] 조건부 서식 구현
- [ ] 수식 사용 (SUM, AVERAGE 등)
- [ ] 차트 생성 및 설정
- [ ] 열 너비 자동 조정
