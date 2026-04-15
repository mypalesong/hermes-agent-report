# 스킬 예시집 · 분석 리포트 자동화 5종

<div class="badge-box">
  <span class="badge-red">Report Automation</span>
  <span class="badge-teal">Pipeline</span>
  <span class="badge-gold">VLM + Template</span>
</div>

> **사용자 질문의 request ID → JSON 메타 fetch → 이미지 배치 VLM 분석 → 템플릿 기반 종합 리포트 → 파일 경로 보고**까지 이어지는 분석 보고서 자동화 파이프라인을 스킬 5개로 분해해 구현합니다. 각 스킬은 단독으로도 쓸 수 있고, 최상위 합성 스킬로 한 번에 묶어 실행할 수도 있습니다.

## 목표 시나리오

사용자가 다음처럼 요청하면:

> "REQ-2026-04-12-0031 분석 보고서 만들어줘"

에이전트가 다음을 자동 수행:

```
1. REQ-2026-04-12-0031 인식 (request_id 추출)
       ↓
2. 메타 URL에서 JSON 목록 fetch
   → 요청 배경·시료 정보 파싱
       ↓
3. 이미지 목록 URL에서 이미지 경로 수집
   → 각 이미지를 VLM으로 개별 해석 (3줄 요약 x N개)
       ↓
4. 템플릿 파일을 기반으로 종합 리포트 작성
   → 배경 + 시료 + 이미지 해석 + 결론
       ↓
5. 저장된 파일 경로 보고
   → "보고서 저장: /reports/REQ-2026-04-12-0031.md"
```

## 파이프라인 아키텍처

```
┌─────────────────────────────────────────────────────────────────┐
│  사용자 요청                                                      │
│  "REQ-2026-04-12-0031 분석 보고서 만들어줘"                       │
└──────────────────────────┬──────────────────────────────────────┘
                           ▼
               ┌──────────────────────┐
               │ #1 request-id-extract│  ← 정규식·패턴 매칭
               └──────────┬───────────┘
                          │ request_id: "REQ-2026-04-12-0031"
                          ▼
               ┌──────────────────────┐
               │ #2 metadata-fetcher  │  ← URL에서 JSON fetch
               │                      │     배경·시료 정보 추출
               └──────────┬───────────┘
                          │ { background, sample_info, image_list_url }
                          ▼
               ┌──────────────────────┐
               │ #3 image-batch-      │  ← 각 이미지 VLM 분석
               │    analyzer          │     3줄 해석 리스트
               └──────────┬───────────┘
                          │ [{url, caption, interpretation[3]}, ...]
                          ▼
               ┌──────────────────────┐
               │ #4 report-composer   │  ← 템플릿 렌더링
               │                      │     종합 문서 생성
               └──────────┬───────────┘
                          │ /reports/{request_id}.md
                          ▼
               ┌──────────────────────┐
               │ 최종: 파일 경로 보고  │
               └──────────────────────┘
```

5개 스킬이 차례로 체이닝됩니다. 상위 합성 스킬 `#5 analysis-report-flow`가 이 흐름을 한 번의 호출로 오케스트레이션합니다.

---

## 사용 방법 — 먼저 보기

구현을 보기 전에 **어떻게 쓰는지** 먼저 이해하면 나머지가 명확해집니다.

### 방법 1 · 자연어 (권장)

가장 단순한 호출. 합성 스킬이 자동 라우팅됩니다.

```
> "REQ-2026-04-12-0031 분석 보고서 만들어줘"

에이전트: [analysis-report-flow 스킬 감지 → 5단계 실행]

  [1/5] request-id 추출 중... ✓ REQ-2026-04-12-0031
  [2/5] 메타데이터 fetch 중... ✓ 시료 3개, 이미지 12장 식별
  [3/5] 이미지 분석 중 (12장)... ✓ 각 3줄 해석 완료
  [4/5] 리포트 생성 중... ✓ 템플릿 적용
  [5/5] 검증 중... ✓

  📄 보고서 저장:
     /reports/REQ-2026-04-12-0031.md (8.2 KB)
     
  요약: 시료 3개의 XRD·SEM 분석 결과 통합. 이상 소견 1건.
```

### 방법 2 · 슬래시 명령 + 명시적 매개변수

```
> /analysis-report-flow request_id=REQ-2026-04-12-0031

> /analysis-report-flow \
    request_id=REQ-2026-04-12-0031 \
    metadata_url=https://lab.example.com/api/requests \
    template_path=./templates/analysis-report.md \
    output_dir=./reports
```

### 방법 3 · 개별 스킬로 단계 제어

중간에 검토가 필요하면 각 스킬을 따로 호출할 수 있습니다.

```
> /metadata-fetcher request_id=REQ-2026-04-12-0031

  → 메타 출력. 사용자가 확인.

> "방금 메타 기반으로 이미지 분석만 먼저"
> /image-batch-analyzer image_list_url=<위에서 받은 URL>

  → VLM 해석 결과 출력. 사용자가 검토.

> "이제 이걸로 리포트 만들어줘. template은 default로"
> /report-composer request_id=REQ-2026-04-12-0031 template_path=default
```

### 방법 4 · 크론 무인 자동화

```yaml
# ~/.hermes/cron/daily-reports.yaml
"매일 오전 6시에 /pending-requests API를 조회하여
 아직 처리되지 않은 request_id 목록을 받고,
 각각에 대해 analysis-report-flow를 실행해 리포트를 생성한 후
 slack #lab-reports 채널에 결과 파일 경로 목록을 공유"
```

### 방법 5 · API 서버 / Web UI

```bash
curl -X POST http://localhost:8080/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "X-Hermes-Session-Id: report-job-$REQUEST_ID" \
  -d '{
    "model": "default",
    "messages": [{
      "role": "user",
      "content": "/analysis-report-flow request_id='"$REQUEST_ID"'"
    }]
  }'
```

---

## #1 request-id-extractor

사용자 자연어 입력에서 **request ID를 정규식으로 추출**합니다. 다양한 표기 형태를 수용하고, 모호한 경우 재질의.

````markdown
---
name: request-id-extractor
version: 1.0.0
description: |
  사용자의 자연어 입력에서 분석 요청 ID(request_id)를 인식하여 추출한다.
  REQ-YYYY-MM-DD-NNNN, RQ-NNNNN, 요청번호 NNNNN 등 여러 형식을 지원하며
  모호한 경우 사용자에게 확인을 요청한다. 결과는 정규화된 ID 문자열.

author: template
license: MIT
category: Research
tags: [report, extraction, parsing, korean]

triggers:
  keywords: [request id, 요청 id, 요청번호, 리포트 번호, REQ-, RQ-]
  intent: extraction

requires:
  tools: []

parameters:
  - name: user_input
    type: string
    required: true
    description: "원본 사용자 질문 텍스트"
  - name: id_format
    type: enum
    values: [auto, strict-req, strict-rq, numeric]
    default: auto
    description: "인식 모드. auto면 알려진 패턴 모두 시도"
  - name: allow_fallback
    type: boolean
    default: true
    description: "매칭 실패 시 사용자에게 재질의할지 여부"

safety:
  approval: auto
  side_effects: []
  reversible: true
---

# Request ID Extractor

## 목표
`user_input`에서 request_id를 인식해 정규화된 형태로 반환한다.

## 지원 패턴

다음 정규식을 **순차적으로** 시도하여 첫 매칭을 사용한다.

1. **strict-req**: `REQ-\d{4}-\d{2}-\d{2}-\d{4}` — 예: `REQ-2026-04-12-0031`
2. **strict-rq**:  `RQ-\d{5,6}` — 예: `RQ-102345`
3. **verbose**:   `요청\s*(번호|ID)\s*[:\-]?\s*(\d{5,})` — 예: "요청 번호: 102345"
4. **loose-req**: `REQ[-_]?\d{4,}` — 예: `REQ2026`, `REQ_0031`
5. **numeric**:   `#(\d{5,})` — 예: "#102345"
6. **순수 숫자**: 문장 전체에 5자리 이상 숫자 단 하나만 있으면 그것

## 절차

1. **입력 정리**
   - 전체 소문자 변환은 하지 **않는다** (대소문자 유지가 ID 일부일 수 있음)
   - 양 끝 공백 제거

2. **패턴 매칭**
   - `id_format`이 `auto`면 위 6개 패턴을 차례로 시도
   - 특정 모드 지정되었으면 그 패턴만 시도
   - 매칭이 여러 개면 **첫 번째** 사용, 경고 로그

3. **정규화**
   - `REQ-2026-4-12-31` → `REQ-2026-04-12-0031` (zero-pad)
   - `rq-12345` → `RQ-12345` (prefix 대문자)
   - 언더스코어 → 하이픈 통일

4. **검증**
   - 날짜 부분이 있으면 실제 날짜인지 (YYYY 2000–2030, MM 01–12, DD 01–31)
   - 접미 번호가 0000 이면 경고
   - 길이가 비정상적으로 짧으면 재질의 대상

5. **결과 반환**
   - 성공: `{"request_id": "REQ-2026-04-12-0031", "confidence": 0.95, "pattern": "strict-req"}`
   - 모호: `{"candidates": ["REQ-...", "REQ-..."], "reason": "multiple matches"}`
   - 실패: `{"request_id": null, "reason": "not found"}`

6. **재질의 조건** (`allow_fallback: true`일 때)
   - 매칭 실패 → "분석 요청 ID를 알려주세요. 예: REQ-2026-04-12-0031"
   - 다중 매칭 → 후보 제시 후 선택 요청
   - 낮은 신뢰도 (< 0.7) → 확인 요청

## 실패 기준 (do-not)
- 자동 추론으로 **없는 ID를 지어내지 않는다**
- 불확실하면 **정답인 척하지 말고 재질의**
- 재질의 시 친절한 한국어 사용
- 숫자가 여러 개면 임의로 하나 선택하지 않음
````

### 사용 예

```
> "REQ-2026-04-12-0031번 분석 결과 리포트로 만들어줘"
→ request_id: "REQ-2026-04-12-0031"

> "요청번호 102345 처리해줘"
→ request_id: "RQ-102345"

> "어제 들어온 분석 요청 만들어"
→ "어떤 요청인가요? 예: REQ-2026-04-12-0031"
```

---

## #2 metadata-fetcher

URL에서 JSON 메타데이터를 fetch하여 **요청 배경 + 시료 정보 + 이미지 URL 목록**을 추출합니다.

````markdown
---
name: metadata-fetcher
version: 1.0.0
description: |
  지정된 URL의 JSON 리스트 데이터를 가져와 특정 request_id의 항목을 찾고,
  배경 설명·시료 정보·이미지 리스트 URL을 추출해 구조화된 객체로 반환한다.
  분석 리포트 자동화 파이프라인의 2번째 단계.

author: template
license: MIT
category: Research
tags: [report, fetch, metadata, json, lab]

triggers:
  keywords: [metadata fetch, 메타데이터, 시료 정보, 요청 배경]
  intent: data-retrieval

requires:
  tools: [web-browse, file-read, file-write]
  env_vars: [LAB_API_KEY]

parameters:
  - name: request_id
    type: string
    required: true
    description: "조회할 request ID (정규화된 형태)"
  - name: metadata_url
    type: string
    default: "https://lab.example.com/api/requests"
    description: "JSON 리스트가 제공되는 엔드포인트"
  - name: auth_header
    type: string
    default: "Bearer ${LAB_API_KEY}"
    description: "인증 헤더. 환경 변수 치환 지원"
  - name: cache_dir
    type: path
    default: "~/.hermes/cache/metadata"
    description: "JSON 캐시 디렉토리 (선택)"
  - name: cache_ttl_minutes
    type: integer
    default: 15

safety:
  approval: auto
  side_effects: [network, local_write]
  reversible: true
---

# Metadata Fetcher

## 목표
`metadata_url`에서 `request_id`에 해당하는 항목을 찾아
**배경 / 시료 정보 / 이미지 URL**을 구조화하여 반환한다.

## 절차

### 1. 캐시 확인 (선택)
- `cache_dir/{request_id}.json`이 존재하고 `cache_ttl_minutes` 이내면 재사용
- 캐시 히트 시 네트워크 호출 생략, "cached" 플래그 표시

### 2. JSON 리스트 fetch
- `web-browse` 또는 HTTP 도구로 `metadata_url` 요청
- 헤더: `auth_header` 포함 (환경 변수 `${LAB_API_KEY}` 런타임 치환)
- 타임아웃 30초, 재시도 2회
- 응답 코드 비정상 시 에러 리턴 (401/403/404/5xx 구분)

### 3. request_id 항목 추출
응답 JSON이 리스트이면 각 항목에서 다음 키 중 하나로 매칭:
- `request_id`, `requestId`, `id`, `reqId`

예상 스키마:
```
[
  {
    "request_id": "REQ-2026-04-12-0031",
    "status": "ready",
    "request_body": "XRD + SEM 분석 요청. 시료 3종에 대해 결정 구조와 미세 형상 분석 필요.",
    "samples": [
      {"id": "S-001", "name": "샘플 A", "material": "Cu-Al alloy", "preparation": "연마 후 폴리싱"},
      ...
    ],
    "image_list_url": "https://lab.example.com/api/images?req=REQ-2026-04-12-0031",
    "analyst": "kim@lab",
    "created_at": "2026-04-12T09:23:00Z"
  },
  ...
]
````

### 4. 배경·시료·이미지 URL 추출

**배경 (background)** — `request_body` 필드에서:
- 요청 목적 (분석 유형, 기대 결과)
- 시료 수와 개략 설명
- 특별 요구사항 (우선순위, 마감)

**시료 정보 (samples)** — `samples` 배열에서:
- 각 시료의 id, name, material, preparation
- 누락 필드는 "[정보 없음]"으로 표시

**이미지 URL** — `image_list_url` 그대로 다음 스킬로 전달

### 5. 결과 구조화

```
{
  "request_id": "REQ-2026-04-12-0031",
  "status": "ready",
  "background": {
    "purpose": "XRD와 SEM 분석을 통한 결정 구조/미세 형상 파악",
    "sample_count": 3,
    "priority": "normal",
    "raw_request": "<request_body 전체>"
  },
  "samples": [
    {
      "id": "S-001",
      "name": "샘플 A",
      "material": "Cu-Al alloy",
      "preparation": "연마 후 폴리싱"
    },
    ...
  ],
  "image_list_url": "https://lab.example.com/api/images?req=REQ-2026-04-12-0031",
  "analyst": "kim@lab",
  "created_at": "2026-04-12T09:23:00Z",
  "fetched_at": "<now>",
  "cached": false
}
```

### 6. 캐시 저장
- `cache_dir/{request_id}.json`에 저장
- 민감 필드 (auth_header, 개인정보)는 저장 전 제거

### 7. 보고
- 성공: 구조화 결과 + "시료 N개, 이미지 URL 확인됨"
- 실패: HTTP 상태 + 원인 + 재시도 제안

## 의사결정 분기
- **status ≠ "ready"** → 경고 + 진행 여부 확인
- **samples 배열이 비어있음** → 에러 (파이프라인 중단)
- **image_list_url 누락** → 경고 + 이미지 없이 진행할지 확인
- **request_body가 100자 미만** → 배경 정보 부족 경고

## 실패 기준 (do-not)
- API 키를 로그·캐시·출력에 **절대 노출 금지**
- 응답 JSON을 **임의로 수정하지 않음** (원본 보존)
- 추론으로 missing 필드 채우지 않음 — "[정보 없음]"
- 네트워크 에러를 "성공"으로 보고하지 않음
```

### 사용 예

```
> /metadata-fetcher request_id=REQ-2026-04-12-0031

📥 메타 fetch 중...
✓ 메타데이터 수신 (cached: false)
  요청 목적: XRD와 SEM 분석을 통한 결정 구조/미세 형상 파악
  시료: 3개 (S-001 Cu-Al, S-002 Ni-Ti, S-003 Fe-C)
  이미지 목록: https://lab.example.com/api/images?req=REQ-2026-04-12-0031
  담당: kim@lab
```

---

## #3 image-batch-analyzer

이미지 URL 목록을 받아 **각 이미지를 VLM으로 개별 분석**하고 **3줄 해석 리스트**를 생성합니다.

````markdown
---
name: image-batch-analyzer
version: 1.0.0
description: |
  이미지 리스트 URL에서 이미지 경로를 수집하고, 각 이미지를 비전 모델(VLM)로 개별 분석하여
  3줄 요약 해석을 생성한다. 서브에이전트 병렬 처리로 다수 이미지를 효율적으로 처리.
  분석 리포트 자동화 파이프라인의 3번째 단계.

author: template
license: MIT
category: Research
tags: [report, image, vlm, vision, analysis]

triggers:
  keywords: [image analysis, 이미지 분석, VLM 해석, 이미지 일괄]
  intent: vision-analysis

requires:
  tools: [web-browse, image-analysis, spawn-subagent, file-write]
  auxiliary_models:
    vision:
      provider: anthropic
      model: claude-3-5-sonnet-20241022

parameters:
  - name: image_list_url
    type: string
    required: true
    description: "이미지 목록 JSON이 있는 URL"
  - name: request_id
    type: string
    required: true
    description: "캐시·로그에 사용할 request ID"
  - name: parallel_workers
    type: integer
    default: 4
    description: "동시 VLM 호출 수 (서브에이전트)"
  - name: analysis_mode
    type: enum
    values: [technical, descriptive, both]
    default: technical
    description: "분석 관점: 기술적(수치·패턴)·기술(장면)·둘다"
  - name: max_images
    type: integer
    default: 20
    description: "안전장치. 이 수 초과 시 경고 후 확인"
  - name: cache_dir
    type: path
    default: "~/.hermes/cache/vlm-analysis"

safety:
  approval: auto
  side_effects: [network]
  reversible: true
---

# Image Batch Analyzer

## 목표
`image_list_url`의 이미지들을 VLM으로 분석해 각각의 **3줄 해석**을 리스트로 수집.

## 절차

### 1. 이미지 목록 수집
- `web-browse` 또는 HTTP 도구로 `image_list_url` fetch
- 예상 스키마:
  ```
  {
    "request_id": "REQ-2026-04-12-0031",
    "images": [
      {"id": "IMG-001", "url": "...", "label": "S-001 XRD", "type": "xrd"},
      {"id": "IMG-002", "url": "...", "label": "S-001 SEM x5000", "type": "sem"},
      ...
    ]
  }
  ```
- 이미지 수가 `max_images` 초과 시 사용자 확인

### 2. 배치 준비
- 이미지 리스트를 `parallel_workers` 크기 그룹으로 분할
- 각 그룹마다 서브에이전트 스폰 준비
- 캐시 조회: `cache_dir/{request_id}/{IMG-XXX}.json` 존재 여부

### 3. 서브에이전트 병렬 실행

각 이미지에 대해 독립 서브에이전트 호출:

```
spawn-subagent(
  task=f"다음 이미지를 분석하여 3줄 해석을 만드세요:
    URL: {image.url}
    라벨: {image.label}
    타입: {image.type}
    분석 관점: {analysis_mode}
    
    형식:
    1. 가장 먼저 보이는 핵심 특징
    2. 기술적 해석 또는 측정값 추정
    3. 이상 유무 또는 특이점",
  toolset="read-only + vision",
  model="auxiliary.vision",
  max_turns=5,
  timeout_seconds=60,
  return_format="structured"
)
````

### 4. 개별 이미지 해석 형식

각 서브에이전트는 다음 구조로 반환:

```
{
  "image_id": "IMG-001",
  "image_url": "...",
  "label": "S-001 XRD",
  "type": "xrd",
  "interpretation": [
    "주요 회절 피크가 38.5°, 44.7°, 65.1°에서 관찰됨",
    "Cu의 (111), (200), (220) 면에 해당하는 전형적 FCC 구조",
    "피크 폭이 약간 넓어 결정립 크기 50nm 전후로 추정, 이상 없음"
  ],
  "confidence": 0.92,
  "flags": []  // "blurry", "incomplete", "anomaly" 등
}
```

### 5. 결과 수집 및 검증
- 모든 서브에이전트 완료 대기 (부분 실패는 재시도 1회)
- 각 해석이 정확히 3줄인지 검증
- 빈 해석·에러는 `flags: ["failed"]`로 표시
- 이상 소견(`anomaly`) flag 항목은 별도 집계

### 6. 최종 리포트 객체

```
{
  "request_id": "REQ-2026-04-12-0031",
  "total_images": 12,
  "analyzed": 12,
  "failed": 0,
  "images": [
    { ... },
    ...
  ],
  "anomalies": [
    { "image_id": "IMG-008", "reason": "피크 강도 비정상" }
  ],
  "analysis_duration_seconds": 47,
  "cached_count": 0
}
```

### 7. 캐시 저장
- 개별 이미지 해석을 `cache_dir/{request_id}/{IMG-XXX}.json`로 저장
- 다음 실행 시 캐시 히트로 비용 절약

## 의사결정 분기
- **이미지 > 20** → 비용·시간 경고, 사용자 확인
- **VLM 타임아웃** → 해당 이미지만 `flags: ["timeout"]`로 표시, 계속 진행
- **이미지 로드 실패** → `flags: ["unreachable"]`, 해석은 "[이미지 접근 불가]"
- **type 필드 없음** → VLM에 일반 관점 분석 지시

## 실패 기준 (do-not)
- 보지 않은 이미지에 대해 **해석을 지어내지 않는다**
- 3줄 형식을 **엄격히** 지킴 (4줄 또는 2줄 금지)
- 숫자·측정값은 **추정**임을 명시 ("약", "추정", "전후")
- 이미지 URL에 인증 토큰이 포함되어 있으면 캐시에 저장 금지
- 이상 소견을 과장하거나 축소하지 않음
```

### 사용 예

```
> /image-batch-analyzer \
    image_list_url=https://lab.example.com/api/images?req=REQ-... \
    request_id=REQ-2026-04-12-0031 \
    analysis_mode=technical

🔍 이미지 목록 수신: 12장
🧠 VLM 분석 중 (병렬 4 워커)...
  [IMG-001] S-001 XRD ✓
  [IMG-002] S-001 SEM x5000 ✓
  [IMG-003] S-002 XRD ✓
  ...
  [IMG-008] S-002 SEM x5000 ⚠ 이상 소견 감지
  ...
  [IMG-012] S-003 EDS ✓

✓ 완료: 12/12 성공, 이상 소견 1건 (47초)
```

---

## #4 report-composer

메타데이터·이미지 해석·템플릿을 받아 **종합 리포트를 Markdown으로 생성**합니다.

````markdown
---
name: report-composer
version: 1.0.0
description: |
  request_id, 메타데이터 객체, 이미지 해석 리스트, 템플릿 파일을 받아
  종합 분석 리포트를 Markdown으로 생성해 저장하고 파일 경로를 반환한다.
  분석 리포트 자동화 파이프라인의 4번째 단계.

author: template
license: MIT
category: Research
tags: [report, composition, template, markdown]

triggers:
  keywords: [report compose, 리포트 작성, 분석 보고서 생성]
  intent: documentation

requires:
  tools: [file-read, file-write]

parameters:
  - name: request_id
    type: string
    required: true
  - name: metadata
    type: object
    required: true
    description: "metadata-fetcher가 반환한 객체"
  - name: image_analysis
    type: object
    required: true
    description: "image-batch-analyzer가 반환한 객체"
  - name: template_path
    type: path
    required: true
    description: "템플릿 Markdown 파일 경로. 'default'면 내장 기본 템플릿"
  - name: output_dir
    type: path
    default: "./reports"
  - name: include_raw_images
    type: boolean
    default: true
    description: "리포트에 이미지 링크 포함 여부"
  - name: language
    type: enum
    values: [ko, en]
    default: ko

safety:
  approval: auto
  side_effects: [local_write]
  reversible: true
---

# Report Composer

## 목표
구조화된 입력을 템플릿에 주입하여 최종 리포트를 `{{output_dir}}/{{request_id}}.md`에 저장.

## 절차

### 1. 템플릿 로드
- `template_path`가 파일이면 `file-read`로 로드
- "default"이면 내장 기본 템플릿 사용 (아래 섹션 참조)
- 템플릿 파일 없음 → 에러

### 2. 템플릿 플레이스홀더 인식

지원하는 플레이스홀더 (이중 중괄호):
- `{{REQUEST_ID}}` — request ID
- `{{DATE}}` — 현재 날짜 (YYYY-MM-DD)
- `{{ANALYST}}` — metadata.analyst
- `{{BACKGROUND}}` — metadata.background.purpose
- `{{RAW_REQUEST}}` — metadata.background.raw_request
- `{{SAMPLES_TABLE}}` — samples 배열을 Markdown 테이블로
- `{{SAMPLE_COUNT}}` — 시료 수
- `{{IMAGE_ANALYSES}}` — 이미지별 3줄 해석을 섹션으로
- `{{IMAGE_COUNT}}` — 이미지 수
- `{{ANOMALIES}}` — 이상 소견 요약
- `{{ANOMALY_COUNT}}` — 이상 소견 개수
- `{{CONCLUSION}}` — 자동 생성된 결론 (LLM)

### 3. 각 플레이스홀더 렌더링

**SAMPLES_TABLE**:
```
| ID | 이름 | 재질 | 준비 방법 |
|-----|------|------|---------|
| S-001 | 샘플 A | Cu-Al alloy | 연마 후 폴리싱 |
| S-002 | 샘플 B | Ni-Ti | 화학 에칭 |
| S-003 | 샘플 C | Fe-C | 열처리 |
```

**IMAGE_ANALYSES** (이미지별로):
```
### IMG-001 · S-001 XRD

(이미지 링크 삽입)

1. 주요 회절 피크가 38.5°, 44.7°, 65.1°에서 관찰됨
2. Cu의 (111), (200), (220) 면에 해당하는 전형적 FCC 구조
3. 피크 폭이 약간 넓어 결정립 크기 50nm 전후로 추정, 이상 없음

---
```

**ANOMALIES**:
```
## ⚠ 이상 소견

1건의 이상 소견이 감지되었습니다.

| 이미지 | 시료 | 이유 |
|--------|------|------|
| IMG-008 | S-002 | 피크 강도 비정상 |

담당자의 추가 검토가 필요합니다.
```

**CONCLUSION** (자동 생성):
전체 맥락을 종합해 LLM이 3–5문장 결론 작성. 포함 요소:
- 분석 목적 달성 여부
- 시료별 핵심 발견
- 이상 소견에 대한 대응 제안
- 후속 작업 제안

### 4. 템플릿 렌더링
- 치환은 **순수 문자열 교체** (Jinja2 같은 복잡한 엔진 불필요)
- 플레이스홀더가 누락되면 "[정보 없음]"으로 대체
- 알 수 없는 플레이스홀더는 경고 로그 + 원본 유지

### 5. 저장
- 디렉토리 없으면 생성
- 파일명: `{{output_dir}}/{{request_id}}.md`
- 이미 존재하면 `.1`, `.2` 접미
- UTF-8 인코딩

### 6. 검증
- 파일 크기 > 0
- Markdown 구조 무결 (헤딩 레벨, 테이블 정합성)
- 플레이스홀더 잔여 여부 (모두 치환되었는지)

### 7. 결과 반환
```
{
  "status": "success",
  "output_path": "/reports/REQ-2026-04-12-0031.md",
  "size_bytes": 8421,
  "word_count": 1203,
  "sections": 8,
  "anomaly_count": 1,
  "rendered_at": "2026-04-12T10:45:23Z"
}
```

## 내장 기본 템플릿 (`template_path=default`)

```
# 분석 보고서: {{REQUEST_ID}}

**작성일**: {{DATE}}
**담당자**: {{ANALYST}}
**요청 ID**: {{REQUEST_ID}}

## 1. 요청 배경

{{BACKGROUND}}

### 원본 요청
> {{RAW_REQUEST}}

## 2. 시료 정보

총 {{SAMPLE_COUNT}}종의 시료가 분석되었습니다.

{{SAMPLES_TABLE}}

## 3. 이미지 분석 결과

총 {{IMAGE_COUNT}}장의 이미지에 대해 비전 분석을 수행하였습니다.

{{IMAGE_ANALYSES}}

## 4. 이상 소견 요약

{{ANOMALIES}}

## 5. 결론 및 제언

{{CONCLUSION}}

---

*본 보고서는 에이전트 기반 자동화 파이프라인(analysis-report-flow)으로 생성되었습니다.*
*원본 이미지와 상세 데이터는 사내 LIMS에서 확인하세요.*
```

## 실패 기준 (do-not)
- 템플릿에 없는 섹션을 **임의로 추가하지 않는다**
- 해석 데이터를 **수정·보강하지 않는다** — 이미지 분석 결과 그대로
- 이상 소견을 결론에서 **축소·생략하지 않음**
- 저장 실패 시 "성공"으로 보고하지 않음
- 템플릿 파일 경로가 디렉토리 밖(`..`, 절대경로 탈출)이면 거부
```

### 사용 예

```
> /report-composer \
    request_id=REQ-2026-04-12-0031 \
    metadata=<metadata-fetcher 결과> \
    image_analysis=<image-batch-analyzer 결과> \
    template_path=./templates/lab-report.md

📝 리포트 생성 중...
  템플릿 로드: ./templates/lab-report.md ✓
  플레이스홀더 치환: 12개 ✓
  결론 자동 생성 중... ✓
  파일 검증 ✓

✓ 저장 완료: /reports/REQ-2026-04-12-0031.md
  크기: 8.2 KB · 단어 수: 1,203 · 섹션: 8 · 이상 소견: 1건
```

---

## #5 analysis-report-flow (합성)

위 4개 스킬을 **한 번의 호출로** 오케스트레이션하는 상위 스킬.

````markdown
---
name: analysis-report-flow
version: 1.0.0
description: |
  사용자 요청에서 request_id를 인식해 메타데이터·이미지 분석·리포트 생성까지
  전 과정을 자동 실행하는 합성 스킬. request-id-extractor → metadata-fetcher
  → image-batch-analyzer → report-composer 순으로 체이닝한다.

author: template
license: MIT
category: Research
tags: [report, automation, pipeline, composite]

triggers:
  keywords: [분석 보고서, analysis report, 리포트 자동 생성, 분석 자동화]
  intent: report-generation

requires:
  skills:
    - request-id-extractor
    - metadata-fetcher
    - image-batch-analyzer
    - report-composer

parameters:
  - name: user_input
    type: string
    required: true
    description: "사용자 원본 요청 (request_id 포함)"
  - name: metadata_url
    type: string
    default: "https://lab.example.com/api/requests"
  - name: template_path
    type: path
    default: "default"
  - name: output_dir
    type: path
    default: "./reports"
  - name: parallel_image_workers
    type: integer
    default: 4
  - name: notify_on_complete
    type: boolean
    default: false
    description: "완료 시 메시징 플랫폼으로 알림 (v0.8.0+)"

safety:
  approval: auto
  side_effects: [network, local_write]
  reversible: true
---

# Analysis Report Flow (Composite Skill)

## 목표
사용자 자연어 요청 하나를 받아 분석 보고서 생성의 전 과정을 자동화.

## 파이프라인

### Step 1/4 · Request ID 추출
```
result_1 = {{> request-id-extractor user_input=$user_input}}

if result_1.request_id is null:
  return "요청 ID를 인식하지 못했습니다. 예: REQ-2026-04-12-0031"
````

### Step 2/4 · 메타데이터 fetch
```
result_2 = {{> metadata-fetcher 
              request_id=$result_1.request_id
              metadata_url=$metadata_url}}

if result_2.status != "ready":
  return "요청 상태가 처리 중이 아닙니다: " + result_2.status
```

### Step 3/4 · 이미지 배치 분석
```
result_3 = {{> image-batch-analyzer
              image_list_url=$result_2.image_list_url
              request_id=$result_1.request_id
              parallel_workers=$parallel_image_workers}}

if result_3.failed > 0:
  warn("일부 이미지 분석 실패: " + result_3.failed + "건")
```

### Step 4/4 · 리포트 합성
```
result_4 = {{> report-composer
              request_id=$result_1.request_id
              metadata=$result_2
              image_analysis=$result_3
              template_path=$template_path
              output_dir=$output_dir}}
```

### 최종 보고

에이전트는 각 단계의 진행을 사용자에게 실시간 표시하고, 완료 시 다음을 보고한다:

```
📄 보고서 저장 완료

  경로:     /reports/REQ-2026-04-12-0031.md
  크기:     8.2 KB
  단어 수:   1,203
  이미지:    12장 분석 (이상 1건)
  시료:     3종
  소요 시간: 54초

다음 단계:
  - 보고서 확인: cat /reports/REQ-2026-04-12-0031.md
  - 이상 소견 검토 필요: IMG-008 (S-002)
  - 담당자(kim@lab)에게 공유
```

## 실패 시 복구 전략

| 단계 | 실패 원인 | 복구 |
|------|---------|------|
| 1 | ID 인식 실패 | 재질의 |
| 2 | 401/403 | API 키 확인 요청 |
| 2 | 404 | request_id 오타 확인 |
| 2 | 5xx | 지수 백오프 재시도 (최대 3회) |
| 3 | 개별 이미지 실패 | 해당 이미지만 flag + 계속 진행 |
| 3 | 전체 실패 | 이미지 없이 리포트 생성 옵션 제시 |
| 4 | 템플릿 없음 | default 템플릿으로 폴백 |
| 4 | 저장 실패 | 임시 디렉토리로 대체 + 경로 보고 |

## 백그라운드 알림 (v0.8.0+)

`notify_on_complete: true`이면 작업을 백그라운드로 시작하고 완료 시 능동적으로 알림:

```
에이전트: "분석 요청 REQ-2026-04-12-0031 처리 시작했습니다.
         평균 1분 정도 소요됩니다. 다른 일 먼저 하실 수 있습니다."

[54초 후 자동 알림]
에이전트: "요청하신 REQ-2026-04-12-0031 분석 보고서가 완료되었습니다.
         경로: /reports/REQ-2026-04-12-0031.md
         ⚠ 이상 소견 1건 감지 — IMG-008 확인 필요"
```

## 실패 기준 (do-not)
- 중간 단계 실패를 **건너뛰지 않음** — 복구 또는 명시적 중단
- 실패를 부분 성공으로 **포장하지 않음**
- 사용자 승인 없이 **이전 리포트를 덮어쓰지 않음**
- 4단계 모두 통과하지 않으면 "완료" 메시지 금지
```

### 호출 방법

#### A. 자연어 (가장 일반적)

```
사용자: "REQ-2026-04-12-0031 분석 보고서 만들어줘"

에이전트: [analysis-report-flow 라우팅]
  [1/4] request-id 추출... ✓
  [2/4] 메타 fetch... ✓
  [3/4] 이미지 12장 VLM 분석... ✓
  [4/4] 리포트 생성... ✓
  
  📄 /reports/REQ-2026-04-12-0031.md
```

#### B. 슬래시 + 인자

```
/analysis-report-flow user_input="REQ-2026-04-12-0031 처리"
/analysis-report-flow user_input="REQ-2026-04-12-0031" template_path=./templates/full.md
```

#### C. 크론 무인 실행

```yaml
# ~/.hermes/cron/hourly-reports.yaml
- name: pending-reports-hourly
  schedule: "0 * * * *"
  task: |
    /pending-requests API에서 request_id 목록을 받아
    각각에 대해 /analysis-report-flow 실행.
    완료된 보고서 경로 목록을 Slack #lab-automation에 게시.
```

#### D. API 서버 호출

```python
from openai import OpenAI

client = OpenAI(base_url="http://localhost:8080/v1", api_key="hermes-local")

resp = client.chat.completions.create(
    model="default",
    messages=[{
        "role": "user",
        "content": "/analysis-report-flow user_input='REQ-2026-04-12-0031'"
    }],
    extra_headers={"X-Hermes-Session-Id": "auto-report-job-12345"}
)

print(resp.choices[0].message.content)
# → /reports/REQ-2026-04-12-0031.md
```

#### E. 웹훅 트리거

```yaml
# 외부 시스템이 LIMS 웹훅으로 request ID를 보내면 자동 처리
gateway:
  webhook:
    endpoints:
      - path: /lab/new-request
        action: "/analysis-report-flow user_input='${payload.request_id}'"
```

---

## 지시 방법 치트시트

같은 목적을 여러 방식으로 표현할 수 있습니다. 라우터가 모두 `analysis-report-flow`로 매핑합니다.

| 표현 방식 | 예시 |
|----------|------|
| **간단 지시** | "REQ-2026-04-12-0031 분석 보고서 만들어줘" |
| **명령형** | "REQ-2026-04-12-0031 처리해줘" |
| **요청형** | "이 요청 리포트 부탁해. REQ-2026-04-12-0031" |
| **복수** | "REQ-2026-04-12-0031, REQ-2026-04-12-0032 둘 다 처리" |
| **슬래시** | `/analysis-report-flow user_input="REQ-2026-04-12-0031"` |
| **숏컷** | `/report REQ-2026-04-12-0031` (alias 설정 시) |
| **영어** | "Generate analysis report for REQ-2026-04-12-0031" |

### 추가 옵션 지정

```
> "REQ-2026-04-12-0031 영문 보고서로 만들어줘"
  → language=en

> "REQ-2026-04-12-0031 템플릿 full로"
  → template_path=./templates/full.md

> "REQ-2026-04-12-0031 빠르게 처리해줘. 이미지는 병렬 8로"
  → parallel_image_workers=8

> "REQ-2026-04-12-0031 백그라운드로. 끝나면 알려줘"
  → notify_on_complete=true
```

### 디버깅·부분 실행

파이프라인 전체가 아니라 특정 단계만 돌려보고 싶을 때:

```
> "REQ-2026-04-12-0031 메타데이터만 확인"
  → /metadata-fetcher request_id=REQ-2026-04-12-0031

> "방금 메타의 이미지만 분석해봐"
  → /image-batch-analyzer <URL from previous>

> "그 분석 결과로 리포트 생성"
  → /report-composer <previous outputs>
```

---

## 설치 스크립트

5개 스킬을 한 번에 설치:

```bash
#!/bin/bash
# install-report-skills.sh
set -e

SKILLS_DIR="$HOME/.hermes/skills"
mkdir -p "$SKILLS_DIR"

for skill in \
  request-id-extractor \
  metadata-fetcher \
  image-batch-analyzer \
  report-composer \
  analysis-report-flow
do
  mkdir -p "$SKILLS_DIR/$skill"
  echo "→ $skill: SKILL.md 본문을 복사해 붙여넣으세요"
  echo "   파일: $SKILLS_DIR/$skill/SKILL.md"
done

# 검증
hermes skills validate request-id-extractor
hermes skills validate metadata-fetcher
hermes skills validate image-batch-analyzer
hermes skills validate report-composer
hermes skills validate analysis-report-flow

# 최종 테스트
echo "테스트 실행:"
hermes skills run analysis-report-flow \
  --dry-run \
  user_input="REQ-2026-04-12-0031 테스트"
```

팀 공유용 레포 배포:

```bash
cd ./my-lab-project
mkdir -p .hermes/skills
cp -r $HOME/.hermes/skills/{request-id-extractor,metadata-fetcher,image-batch-analyzer,report-composer,analysis-report-flow} \
      .hermes/skills/

git add .hermes/skills
git commit -m "chore: 분석 리포트 자동화 스킬 5종 추가"
git push
```

팀원이 `git pull` 하면 즉시 같은 파이프라인을 쓸 수 있습니다.

---

## 확장 아이디어

이 기본 5종 위에 얹을 수 있는 추가 스킬:

<div class="gallery-grid cols-2">

<div class="gcard">
  <span class="gcard-tag">확장</span>
  <div class="gcard-icon">📊</div>
  <h3>report-quality-check</h3>
  <p>생성된 리포트가 템플릿 요구사항을 충족하는지 검증. 필수 섹션, 길이, 수치 일관성 확인.</p>
</div>

<div class="gcard">
  <span class="gcard-tag">확장</span>
  <div class="gcard-icon">📧</div>
  <h3>report-distributor</h3>
  <p>완성된 리포트를 담당자 이메일·Slack·담당 팀에 자동 배포. 첨부 파일 형태.</p>
</div>

<div class="gcard">
  <span class="gcard-tag">확장</span>
  <div class="gcard-icon">📈</div>
  <h3>anomaly-tracker</h3>
  <p>이상 소견이 있는 리포트를 별도 DB에 누적 기록. 추세 분석·알림.</p>
</div>

<div class="gcard">
  <span class="gcard-tag">확장</span>
  <div class="gcard-icon">🔄</div>
  <h3>report-revision-manager</h3>
  <p>동일 request_id에 대한 재분석 요청 시 버전 관리 (v1, v2). diff 생성.</p>
</div>

<div class="gcard">
  <span class="gcard-tag">확장</span>
  <div class="gcard-icon">🌐</div>
  <h3>report-translator</h3>
  <p>생성된 한국어 리포트를 영어로 번역. 해외 협력사 공유용.</p>
</div>

<div class="gcard">
  <span class="gcard-tag">확장</span>
  <div class="gcard-icon">📦</div>
  <h3>bulk-report-runner</h3>
  <p>여러 request_id를 배치로 처리. 진행률·실패 목록·재시도 관리.</p>
</div>

</div>

---

## 자주 묻는 질문

### Q. request_id가 없는 요청도 처리할 수 있나요?
A. `request-id-extractor`가 실패하면 파이프라인이 중단되고 사용자에게 재질의합니다. 다른 식별자(시료 ID, 날짜 등)로도 처리하려면 `metadata-fetcher`에 대체 lookup 로직을 추가해야 합니다.

### Q. 이미지가 너무 많으면 비용이 걱정됩니다.
A. `max_images` 파라미터로 안전장치가 있습니다. 또한 [보조 모델 게이팅](/guide/model-selection#보조-모델-게이팅-v0-8-0)으로 VLM을 저렴한 `mimo-v2-pro`로 지정하면 비용이 크게 줄어듭니다.

### Q. 템플릿을 여러 개 두고 상황에 따라 선택할 수 있나요?
A. 가능합니다. `template_path`를 조건 매개변수로 받거나, 상위 스킬에서 `metadata.analysis_type`에 따라 다른 템플릿을 지정하도록 본문을 수정하면 됩니다.

### Q. 리포트 생성 후 자동으로 PDF로 바꾸고 싶습니다.
A. `report-composer` 후단에 `markdown-render` 도구 호출을 추가하거나, 확장 아이디어의 `report-distributor` 스킬에 PDF 변환 단계를 넣으세요.

### Q. 서브에이전트 병렬 처리가 실제로 얼마나 빠른가요?
A. 이미지 12장 기준 순차 처리가 약 3분, 병렬 4워커는 약 50초입니다(각 이미지 분석이 10초 전후일 때). 이미지 수가 많을수록 차이가 커집니다.

---

::: tip 다음 단계
- [스킬 쿡북](/reusability/skill-cookbook) — 여기에 나온 스킬들을 **본인 도메인에 맞게 재구성**하는 방법
- [스킬 예시집 (문서 작성)](/reusability/skill-examples) — 다른 주제의 예시 12종
- [서브에이전트](/advanced/subagents) — `#3 image-batch-analyzer`의 병렬 처리 심화
- [크론 스케줄러](/features/cron) — 무인 자동 실행 상세
- [통합 패턴 · Web UI](/integration/web-ui) — 브라우저 기반 리포트 요청 UI
:::
