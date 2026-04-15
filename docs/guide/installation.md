# 설치 가이드

<div class="badge-box">
  <span class="badge-teal">Linux</span>
  <span class="badge-teal">macOS</span>
  <span class="badge-teal">WSL2</span>
  <span class="badge-gold">Python 3.11+</span>
</div>

## 시스템 요구사항

| 항목 | 최소 요구사항 |
|------|-------------|
| **OS** | Linux, macOS, WSL2 (Windows) |
| **필수 도구** | git |
| **Python** | 3.11+ (인스톨러가 자동 설치) |
| **Node.js** | 자동 설치됨 |
| **디스크** | ~500MB (의존성 포함) |
| **네트워크** | API 호출을 위한 인터넷 연결 |

::: tip 사전 준비
`git`만 설치되어 있으면 됩니다. 나머지 모든 의존성(Python, Node.js 등)은 인스톨러가 자동으로 처리합니다.
:::

## 빠른 설치 (원 라이너)

```bash
curl -fsSL https://raw.githubusercontent.com/NousResearch/hermes-agent/main/scripts/install.sh | bash
```

설치 완료 후 셸을 새로고침합니다:

```bash
source ~/.bashrc   # Bash 사용자
# 또는
source ~/.zshrc    # Zsh 사용자
```

이제 `hermes` 명령어를 사용할 수 있습니다:

```bash
hermes    # 대화형 CLI 실행
```

## 개발 환경 설치

소스 코드를 직접 수정하거나 기여하려는 경우:

```bash
# 1. 저장소 클론
git clone https://github.com/NousResearch/hermes-agent.git
cd hermes-agent

# 2. uv 패키지 매니저 설치
curl -LsSf https://astral.sh/uv/install.sh | sh

# 3. 가상환경 생성 및 활성화
uv venv venv --python 3.11
source venv/bin/activate

# 4. 전체 의존성 설치 (개발 도구 포함)
uv pip install -e ".[all,dev]"

# 5. 테스트 실행으로 설치 검증
python -m pytest tests/ -q
```

### RL/Tinker-Atropos 통합 (선택)

강화학습 파이프라인을 사용하려면:

```bash
git submodule update --init tinker-atropos
uv pip install -e "./tinker-atropos"
```

## 선택적 의존성 그룹

Hermes Agent는 모듈화된 의존성 그룹을 제공합니다:

```bash
# 모달 서버리스 실행 환경
uv pip install -e ".[modal]"

# Daytona 실행 환경
uv pip install -e ".[daytona]"

# 메시징 플랫폼 (Telegram, Discord, Slack, SMS)
uv pip install -e ".[messaging]"

# 음성 인식 및 TTS
uv pip install -e ".[voice]"

# ACP (IDE 통합)
uv pip install -e ".[acp]"

# 강화학습 (wandb 포함)
uv pip install -e ".[rl]"

# Mistral 모델 지원
uv pip install -e ".[mistral]"

# DingTalk 통합
uv pip install -e ".[dingtalk]"

# Feishu(Lark) 통합
uv pip install -e ".[feishu]"

# 전체 설치
uv pip install -e ".[all]"
```

## 초기 설정

### 설정 마법사

```bash
hermes setup
```

대화형 마법사가 다음을 안내합니다:
1. LLM 프로바이더 선택 (Nous Portal, OpenRouter, OpenAI 등)
2. API 키 입력
3. 기본 모델 설정
4. 도구 활성화/비활성화
5. 개인화 설정 (페르소나)

### 수동 설정

설정 파일 위치: `~/.hermes/`

```bash
# 환경 변수 설정
cp .env.example ~/.hermes/.env
nano ~/.hermes/.env

# CLI 설정
cp cli-config.yaml.example ~/.hermes/config.yaml
nano ~/.hermes/config.yaml
```

`.env` 파일 예시:

```bash
# LLM 프로바이더 API 키
OPENROUTER_API_KEY=sk-or-v1-xxxxx
OPENAI_API_KEY=sk-xxxxx
ANTHROPIC_API_KEY=sk-ant-xxxxx

# 메시징 플랫폼 (선택)
TELEGRAM_BOT_TOKEN=xxxxx
DISCORD_BOT_TOKEN=xxxxx

# 기타 서비스 (선택)
ELEVENLABS_API_KEY=xxxxx
FAL_KEY=xxxxx
```

## 설치 검증

```bash
# 버전 확인
hermes --version

# 시스템 진단
hermes doctor

# 상태 확인
hermes status
```

`hermes doctor`는 다음을 점검합니다:
- Python 버전 호환성
- 필수 의존성 설치 여부
- API 키 유효성
- 설정 파일 구문 오류
- 네트워크 연결 상태

## OpenClaw에서 마이그레이션

기존 OpenClaw 사용자를 위한 자동 마이그레이션:

```bash
# 대화형 마이그레이션 (권장)
hermes claw migrate

# 변경 사항 미리보기 (실제 반영 안 함)
hermes claw migrate --dry-run

# 시크릿 제외하고 사용자 데이터만
hermes claw migrate --preset user-data

# 충돌 발생 시 덮어쓰기
hermes claw migrate --overwrite
```

### 마이그레이션되는 항목

| 항목 | 설명 |
|------|------|
| **SOUL.md** | 페르소나 설정 파일 |
| **MEMORY.md** | 에이전트 메모리 |
| **USER.md** | 사용자 프로필 |
| **스킬** | 사용자 생성 스킬 |
| **허용 목록** | 명령 허용 목록 |
| **플랫폼 설정** | 각 플랫폼 구성 |
| **API 키** | Telegram, OpenRouter, OpenAI, Anthropic, ElevenLabs |
| **TTS 에셋** | 음성 합성 작업 공간 자산 |
| **워크스페이스 지시문** | AGENTS.md에서의 지시문 |

::: warning 주의사항
`--overwrite` 플래그는 기존 Hermes 설정을 덮어씁니다. 먼저 `--dry-run`으로 확인하세요.
:::

## Docker 설치

```bash
# Docker 이미지 빌드
docker build -t hermes-agent .

# 실행
docker run -it \
  -v ~/.hermes:/root/.hermes \
  -e OPENROUTER_API_KEY=sk-or-v1-xxxxx \
  hermes-agent
```

## 문제 해결

### 일반적인 문제

**`hermes` 명령어를 찾을 수 없음:**
```bash
source ~/.bashrc  # 셸 새로고침
which hermes      # 경로 확인
```

**Python 버전 오류:**
```bash
python3 --version  # 3.11+ 확인
# pyenv로 설치
pyenv install 3.11
pyenv global 3.11
```

**의존성 충돌:**
```bash
# 가상환경을 새로 생성
uv venv venv --python 3.11 --force
source venv/bin/activate
uv pip install -e ".[all]"
```

**API 연결 실패:**
```bash
hermes doctor     # 진단 실행
hermes status     # API 키 상태 확인
```
