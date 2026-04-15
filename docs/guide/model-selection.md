# 모델 선택 가이드

<div class="badge-box">
  <span class="badge-red">200+ Models</span>
  <span class="badge-teal">Zero Code Change</span>
</div>

> Hermes Agent는 코드 수정 없이 200개 이상의 LLM 모델을 전환할 수 있습니다.

## 지원 프로바이더

v0.2.0의 4–5개 프로바이더에서 시작해 v0.3~v0.8에 걸쳐 급속히 확장되었습니다. 현재 지원 프로바이더:

| 프로바이더 | 도입 | 특징 | 모델 수 |
|-----------|------|------|---------|
| **Nous Portal** | v0.2 | 공식 + 무료 MiMo v2 Pro(v0.8) + 게이팅 | **400+** (v0.5+) |
| **Anthropic (native)** | v0.3 | 직접 API + **OAuth PKCE** 플로우 | Claude 3.5+, Opus/Sonnet/Haiku |
| **OpenAI** | v0.2 | GPT-4o, o1, o3 | 직접 API |
| **Google AI Studio** | v0.8 | **Gemini 네이티브** + models.dev 자동 레지스트리 | Gemini 2.0/2.5 |
| **Hugging Face** | v0.5 | **1급 프로바이더**, 큐레이션된 모델 피커 | 다수 |
| **OpenRouter** | v0.2 | 라우팅 허브 | 200+ |
| **GitHub Copilot** | v0.4 | 사용자 구독 활용 | GPT-4o, Claude |
| **Alibaba DashScope** | v0.4 | Qwen 시리즈 | Qwen-max, Qwen-plus |
| **Kilo Code** | v0.4 | — | — |
| **OpenCode Zen/Go** | v0.4 | — | — |
| **Vercel AI Gateway** | v0.3 | 라우팅 프록시 | 다수 |
| **Moonshot** | v0.2 | 장문맥 (128K) | Moonshot-v1 |
| **z.ai / GLM** | v0.2 | 중국 리전 최적화 | GLM-4 |
| **MiniMax** | v0.2 | 멀티모달 | abab6 |
| **커스텀 엔드포인트** | v0.2 | vLLM, Ollama, LM Studio 등 | 무제한 |

## 자격 증명 풀 (v0.7.0+)

같은 프로바이더에 여러 API 키를 등록하고 자동 로테이션.

```yaml
providers:
  openrouter:
    credentials:
      - { key: ${OPENROUTER_KEY_1}, label: primary, weight: 3 }
      - { key: ${OPENROUTER_KEY_2}, label: backup, weight: 2 }
      - { key: ${OPENROUTER_KEY_3}, label: overflow, weight: 1 }
    rotation: least_used        # least_used | round_robin | sticky | weighted
    failover:
      on_errors: [rate_limit, 5xx, timeout]
      cooldown_seconds: 300     # 쿨다운 후 재시도
```

레이트 리밋 회피와 고가용성을 **투명하게** 제공합니다.

## 폴백 체인 (v0.6.0+)

프로바이더·모델이 실패하면 순차 폴백.

```yaml
model_chain:
  - anthropic/claude-3-5-sonnet            # 1순위 (네이티브)
  - openrouter/anthropic/claude-3-5-sonnet  # 2순위 (다른 경로)
  - openai/gpt-4o                           # 3순위 (다른 모델)
  - nous/hermes-3-llama-3.1-70b             # 4순위 (오픈)

fallback:
  on_errors: [rate_limit, timeout, 5xx, model_unavailable]
  max_attempts: 4
  backoff: exponential
```

SLA가 까다로운 배포에 필수.

## 보조 모델 게이팅 (v0.8.0+)

메인 대화는 고성능 모델, 보조 작업은 저렴한 모델로 자동 라우팅.

```yaml
model:
  main: anthropic/claude-3-5-sonnet
  auxiliary:
    compression: nous/mimo-v2-pro             # 무료
    vision: nous/mimo-v2-pro                  # 무료
    summarization: nous/mimo-v2-pro           # 무료
    embedding: openai/text-embedding-3-small  # 저렴
    classification: google/gemini-2.0-flash   # 저렴
```

비용 60–80% 절감 사례가 일반적입니다.

## 모델 변경 방법

### 방법 1: 대화형 선택

```bash
hermes model
```

프로바이더 목록이 표시되고, 선택 후 해당 프로바이더의 모델 목록에서 고르면 됩니다.

### 방법 2: 슬래시 명령어

대화 중 실시간 변경:

```
/model openrouter/nous/hermes-3-llama-3.1-70b
/model openrouter/anthropic/claude-3.5-sonnet
/model openai/gpt-4o
```

### 방법 3: 설정 파일

```yaml
# ~/.hermes/config.yaml
model: openrouter/nous/hermes-3-llama-3.1-70b
```

### 방법 4: 환경 변수

```bash
export HERMES_MODEL=openrouter/anthropic/claude-3.5-sonnet
hermes
```

## 추천 모델 조합

### 일반 대화 & 코딩

| 용도 | 추천 모델 | 이유 |
|------|----------|------|
| **범용** | `nous/hermes-3-llama-3.1-70b` | Hermes 최적화, 균형 잡힌 성능 |
| **고성능 코딩** | `anthropic/claude-3.5-sonnet` | 우수한 코드 생성/분석 |
| **비용 효율** | `nous/hermes-3-llama-3.1-8b` | 가벼운 작업에 적합 |
| **장문맥** | `moonshot-v1-128k` | 긴 문서 분석 |

### 연구 & 실험

| 용도 | 추천 모델 | 이유 |
|------|----------|------|
| **추론** | `openai/o1-preview` | 복잡한 논리적 추론 |
| **다국어** | `glm-4` | 중국어 포함 다국어 |
| **멀티모달** | `openai/gpt-4o` | 이미지 이해 |

## 커스텀 엔드포인트

자체 호스팅 모델(vLLM, Ollama 등)을 연결:

```yaml
# ~/.hermes/config.yaml
model: custom/my-local-model

custom_endpoints:
  my-local-model:
    base_url: http://localhost:8000/v1
    api_key: "not-needed"  # 로컬 서버의 경우
    model_name: "my-fine-tuned-model"
```

::: warning 모델 호환성
모든 모델이 Hermes Agent의 전체 기능(도구 호출, 구조화된 출력 등)을 지원하는 것은 아닙니다. Hermes 시리즈, Claude, GPT-4o 등 주요 모델은 완전 호환됩니다.
:::

## 모델별 비용 최적화

OpenRouter를 사용하면 동일 모델의 여러 프로바이더 중 가장 저렴한 가격으로 자동 라우팅됩니다. `/usage` 명령어로 토큰 사용량과 비용을 모니터링하세요.

```
> /usage
📊 세션 사용량:
  입력 토큰: 12,450
  출력 토큰: 3,200
  예상 비용: $0.023
```
