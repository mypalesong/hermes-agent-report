# ACP (IDE 통합)

<div class="badge-box">
  <span class="badge-red">Agent Client Protocol</span>
  <span class="badge-teal">VS Code</span>
  <span class="badge-teal">Zed</span>
  <span class="badge-teal">JetBrains</span>
</div>

> IDE 안에서 Hermes Agent를 코딩 어시스턴트로 직접 사용.

## ACP란?

**Agent Client Protocol (ACP)**은 IDE가 AI 에이전트와 통신하는 표준 프로토콜입니다. Hermes Agent는 ACP를 지원하여 VS Code, Zed, JetBrains IDE에서 네이티브 코딩 어시스턴트로 동작합니다.

## 설치

```bash
# ACP 의존성 설치
pip install -e ".[acp]"
```

## IDE별 설정

### VS Code

**1단계: ACP Client 확장 설치**

```bash
code --install-extension anysphere.acp-client
```

또는 VS Code에서 `Ctrl+Shift+X` → "ACP Client" 검색 → 설치

**2단계: settings.json 설정**

```json
{
  "acpClient.agents": [
    {
      "name": "hermes-agent",
      "registryDir": "/path/to/hermes-agent/acp_registry"
    }
  ]
}
```

**3단계: VS Code 재시작**

ACP 에이전트 패널에 Hermes Agent가 표시됩니다.

### Zed

Zed는 ACP 기본 지원:

```json
// Zed settings.json
{
  "agent_servers": {
    "hermes-agent": {
      "type": "custom",
      "command": "hermes",
      "args": ["acp"]
    }
  }
}
```

### JetBrains (IntelliJ, PyCharm, WebStorm 등)

1. **Settings → Plugins → Marketplace** → "ACP" 검색 → 설치
2. **Settings → Tools → ACP Agents** → `+` 클릭
3. Registry directory: `/path/to/hermes-agent/acp_registry`
4. OK → IDE 재시작

## ACP 사용 경험

### 채팅 패널
IDE 내 대화형 인터페이스에서 작업을 설명하고 지시합니다.

### 파일 Diff
Hermes가 파일을 수정하면 표준 diff로 표시:
- **Accept**: 변경 적용
- **Reject**: 변경 거부
- **Review**: 전체 diff 검토

### 터미널 명령
셸 명령이 필요하면 IDE 내장 터미널에 표시:
- 자동 실행 또는 수동 승인 (설정에 따라)

### 승인 플로우
위험한 작업 실행 전 승인 프롬프트:
- 파일 삭제
- 셸 명령 실행
- Git 작업

## ACP 전용 도구셋

ACP 모드는 **hermes-acp** 도구셋을 사용합니다. 에디터 워크플로우에 최적화되어 있으며, 불필요한 도구를 제외합니다:

| 포함 | 제외 |
|------|------|
| 코드 실행 | 메시지 전송 |
| 파일 관리 | 크론 관리 |
| 코드 분석 | 오디오/TTS |
| 웹 검색 | 이미지 생성 |
| 셸 실행 | |

## 설정

ACP는 CLI와 **동일한 설정 파일**을 사용합니다:

```
~/.hermes/.env          # API 키
~/.hermes/config.yaml   # 에이전트 설정
~/.hermes/skills/       # 스킬
~/.hermes/state.db      # 세션
```

### 모델 변경

```yaml
# ~/.hermes/config.yaml
model: openrouter/nous/hermes-3-llama-3.1-70b
```

또는:
```bash
export HERMES_MODEL=openrouter/anthropic/claude-3.5-sonnet
```

## 문제 해결

### 에이전트가 IDE에 안 보임
```bash
# acp_registry 경로 확인
ls /path/to/hermes-agent/acp_registry/agent.json

# hermes가 PATH에 있는지 확인
which hermes
```

### 에러 발생 시
```bash
# 직접 ACP 모드 실행하여 에러 확인
hermes acp

# 진단 실행
hermes doctor

# 디버그 로깅
HERMES_LOG_LEVEL=DEBUG hermes acp
```

### 로그 확인
- **VS Code**: Output 패널 → "ACP Client" 선택
- **Zed**: View → Toggle Terminal
- **JetBrains**: Event Log 또는 ACP 도구 창

::: tip CLI와의 세션 공유
ACP로 IDE에서 작업한 내용은 CLI에서도 접근 가능합니다. 동일한 state.db를 공유하기 때문입니다.
:::
