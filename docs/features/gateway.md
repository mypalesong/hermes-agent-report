# 멀티 플랫폼 게이트웨이

<div class="badge-box">
  <span class="badge-red">15+ Platforms</span>
  <span class="badge-teal">Unified Gateway</span>
  <span class="badge-gold">Session Continuity</span>
</div>

> 게이트웨이는 **한 명의 에이전트를 여러 접점에 동시에 배치**하는 레이어입니다. 각 플랫폼 어댑터는 메시지 포맷을 정규화하고, 게이트웨이 코어는 모든 입력을 하나의 세션 공간으로 합칩니다. 사용자는 Telegram에서 시작한 대화를 CLI에서 이어갈 수 있습니다.

## 왜 통합 게이트웨이인가

에이전트를 Slack에만 두면 Slack 밖에서는 못 씁니다. CLI에만 두면 외출 중엔 접근이 안 됩니다. 플랫폼마다 별도 봇을 만들면 세션이 각각 파편화됩니다.

Hermes의 접근:

```
  사용자의 모든 접점           단일 에이전트
  ─────────────────          ───────────────
  📱 Telegram  ───┐
  💬 Discord   ───┤
  🏢 Slack     ───┼──▶  Gateway Core  ──▶  Agent Core
  ✉️  Email    ───┤       (라우팅)         (대화·도구·메모리)
  📟 SMS       ───┤
  🖥️  CLI/IDE   ───┘
```

세 가지 귀결:

1. **동일 에이전트 경험** — 어디서든 같은 메모리, 같은 스킬, 같은 페르소나
2. **세션 연속성** — 한 채널에서 시작한 작업을 다른 채널에서 이어감
3. **중앙 정책** — 보안·승인·감사가 한 곳에서 통제됨

## 지원 플랫폼

v0.2.0의 6개 플랫폼에서 시작하여 v0.4.0·v0.6.0을 거치며 빠르게 확장되었습니다. 현재 공식 지원 목록:

| 플랫폼 | 도입 | 특징 |
|-------|------|------|
| **Telegram** | v0.2.0 | Bot API, forum topic 격리, 음성 메모 전사, 웹훅 모드(v0.6), 비공개 토픽(v0.5), 승인 버튼(v0.8), 그룹 멘션 게이팅·정규식 트리거(v0.6) |
| **Discord** | v0.2.0 | 서버·채널·DM·스레드, 슬래시 명령, 채널 토픽·봇 필터 |
| **Slack** | v0.2.0 | 앱 홈, 멀티 워크스페이스 OAuth(v0.6), 승인 버튼(v0.8), 동적 토큰 해석 |
| **WhatsApp** | v0.2.0 | Business API, 멀티 사용자 |
| **Email** | v0.2.0 | IMAP/SMTP |
| **Home Assistant** | v0.2.0 | REST + WebSocket |
| **Signal** | v0.4.0 | E2E 암호화 |
| **DingTalk** | v0.4.0 | 중국 기업용 |
| **SMS (Twilio)** | v0.4.0 | SMS 양방향 |
| **Mattermost** | v0.4.0 | 오픈소스 팀 채팅 |
| **Matrix** | v0.4.0 (Tier 1: v0.8) | 분산 프로토콜, 리액션·읽음 확인 |
| **Webhook** | v0.4.0 | 범용 HTTP 브리지 |
| **Feishu/Lark** | v0.6.0 | 메시지 카드, 그룹 채팅 |
| **WeCom** | v0.6.0 | Enterprise WeChat — 텍스트·이미지·음성 |
| **CLI** | — | 터미널 TUI (내장) |
| **ACP (IDE)** | v0.2.0 | VS Code, Zed, JetBrains |
| **OpenAI API (/v1)** | v0.4.0 | [API 서버](/features/api-server) — 프로그래매틱 접근 |

## 게이트웨이 시작

```bash
# 대화형 설정
hermes gateway

# 개별 플랫폼
hermes gateway telegram
hermes gateway discord

# 모든 활성 플랫폼
hermes gateway --all

# 백그라운드 서비스로
hermes gateway --all --detach
systemctl --user start hermes-gateway  # systemd unit 제공
```

## 플랫폼별 설정

### Telegram

```bash
# 1. @BotFather에서 봇 생성 → 토큰 획득
# 2. .env에 저장
echo "TELEGRAM_BOT_TOKEN=1234:ABCD..." >> ~/.hermes/.env
# 3. 실행
hermes gateway telegram
```

```yaml
# ~/.hermes/config.yaml
gateway:
  telegram:
    enabled: true
    voice_memo: true
    voice_memo_language: ko
    inline_mode: true
    allowed_chat_types: [private, group]
    parse_mode: MarkdownV2
```

### Discord

```bash
# 1. Discord Developer Portal에서 애플리케이션·봇 생성
# 2. 필요한 intents: MESSAGE CONTENT, SERVER MEMBERS
# 3. 봇 초대 URL로 서버에 추가
echo "DISCORD_BOT_TOKEN=MTE..." >> ~/.hermes/.env
hermes gateway discord
```

```yaml
gateway:
  discord:
    enabled: true
    default_voice: ko-KR-SunHiNeural
    thread_mode: auto           # 긴 대화는 자동 스레드화
    slash_commands: true
    presence: "Thinking..."
```

### Slack

```bash
# 1. api.slack.com에서 앱 생성
# 2. Socket Mode 활성화
# 3. 필요한 scopes: chat:write, channels:history, im:history, files:read
# 4. .env 설정
echo "SLACK_BOT_TOKEN=xoxb-..." >> ~/.hermes/.env
echo "SLACK_APP_TOKEN=xapp-..." >> ~/.hermes/.env
hermes gateway slack
```

```yaml
gateway:
  slack:
    enabled: true
    app_home: true               # 홈 탭 활성화
    mention_only: true           # @mention 시에만 응답
    thread_replies: true         # 스레드로 답변
```

## 세션 연속성의 실체

세션 연속성은 marketing 구호가 아니라 구체적 구현입니다. 다음이 어떻게 작동하는지 봅시다.

```
[월요일 09:00 · Telegram]
사용자: "acme-web 프로젝트에 다크모드를 추가해야 해.
       어떻게 접근할지 계획을 세워줘"
에이전트: [메모리에 'acme-web' 인식, AGENTS.md 로드]
        "계획:
         1. tailwind config에 dark 클래스 전략
         2. Context API로 테마 상태
         3. LocalStorage 지속성
         4. 시스템 선호도 감지
         5. 단계별 컴포넌트 마이그레이션
         어떻게 진행할까요?"

사용자: "좋아, 일단 1,2,3만 하자"
에이전트: [계획 메모리 저장]

[월요일 14:00 · CLI]
사용자: (IDE에서) "아까 Telegram에서 얘기한 다크모드 1,2,3 구현해줘"
에이전트: [동일 세션 복원, 직전 계획 참조]
        "1단계부터 시작합니다. tailwind.config.ts를 수정합니다..."
        [파일 편집, 커밋 준비]

[월요일 18:00 · Slack #dev]
팀원: "@Hermes 오늘 acme-web 다크모드 어디까지 됐어?"
에이전트: [세션 상태 조회, 적절한 요약 제공]
        "오늘 1,2,3단계(tailwind config, Context, LocalStorage)가 구현되었고
         #342 PR로 올라가 있습니다. 4,5단계는 내일 예정."
```

이것이 가능한 것은:

1. **단일 Session Store** — 모든 플랫폼이 `state.db`를 공유
2. **Session Router** — 사용자 ID + 컨텍스트로 같은 세션 결정
3. **통합 메모리** — MEMORY.md가 플랫폼과 무관
4. **팀 스코프 세션** — 팀 공용 세션 ID 지원 (Slack 채널 등)

## 세션 라우팅 전략

```yaml
gateway:
  session:
    routing:
      # 개인 DM은 사용자별 세션
      private_dm:
        strategy: per_user
      
      # 팀 채널은 채널별 세션 (팀이 공유)
      team_channel:
        strategy: per_channel
        memory_scope: shared
      
      # Email은 스레드별 세션
      email:
        strategy: per_thread
```

<dl class="kv">
  <dt>per_user</dt><dd>사용자별 독립 세션, 개인 메모리</dd>
  <dt>per_channel</dt><dd>채널별 공용 세션, 채널 참여자 모두 공유</dd>
  <dt>per_thread</dt><dd>Slack 스레드·Email 스레드 등 단위</dd>
  <dt>global</dt><dd>모든 입력이 같은 세션</dd>
  <dt>per_project</dt><dd>디렉토리나 저장소 단위</dd>
</dl>

## DM 페어링 (보안)

메시징 플랫폼에서 미등록 사용자가 에이전트에 접근하는 것을 막습니다.

```yaml
gateway:
  security:
    dm_pairing: true
    allowed_users:
      telegram: ["123456789"]
      slack: ["U01ABC123"]
    
    pairing:
      notify_admin: telegram:987654321
      auto_approve: false
```

새 사용자가 메시지를 보내면:

1. 봇이 **응답하지 않음** (침묵)
2. 관리자에게 페어링 요청 알림 (다른 채널로)
3. 관리자가 `/approve <user_id>` 승인
4. 이후 해당 사용자가 활성화

자세한 내용은 [보안 체계](/advanced/security) 참조.

## 도구 승인 on 메시징 (v0.8.0 네이티브 버튼)

메시징 플랫폼에서는 CLI와 달리 UI 승인이 어렵습니다. v0.8.0부터 **Slack Block Kit과 Telegram Inline Keyboard를 네이티브로 활용**하여 승인 UX를 매끄럽게 만들었습니다.

```yaml
security:
  tool_policies:
    messaging:                   # 메시징 전용 정책
      auto_approve:
        - web-search
        - file-read
      require_explicit_approval:
        - shell-execute
        - file-write
        - ssh-execute
  approval_buttons:
    enabled: true                # v0.8.0+ 기본 true
    auto_timeout_seconds: 300    # 응답 없으면 자동 거부
    persist_choice: session      # session | always | once
```

Slack 예시:

```
🤖 Hermes
다음 명령을 실행할까요?

> docker system prune -a
  작업 공간: /home/user/projects/acme
  부작용: [process_spawn, local_write]
  가역: false

[ ✅ 승인 ]  [ ❌ 거부 ]  [ ⏸ 한 번만 ]
```

버튼이 눌리면 Block Kit의 `actions` 이벤트가 Hermes로 전달되고, 해당 세션에서 즉시 작업이 재개됩니다. Telegram은 동일하게 Inline Keyboard Callback Query로 구현.

## Telegram 웹훅 모드 (v0.6.0+)

프로덕션 배포를 위해 **폴링(long polling) 대신 웹훅 수신**을 지원합니다.

```yaml
gateway:
  telegram:
    mode: webhook                # polling (기본) | webhook
    webhook:
      url: https://hermes.internal/telegram/webhook
      secret_token: ${TELEGRAM_WEBHOOK_SECRET}
      drop_pending_updates: true
```

```bash
# 웹훅 등록
hermes gateway telegram register-webhook

# 상태 확인
hermes gateway telegram webhook-status
```

장점: 배터리·리소스 절약, 클러스터 확장, 지연 감소.

## Telegram 그룹 멘션 게이팅 + 정규식 트리거 (v0.6.0)

그룹 채팅에서 봇이 **언제 응답할지** 정교하게 제어합니다.

```yaml
gateway:
  telegram:
    triggers:
      mention_only: true          # @bot 언급 시에만
      regex:
        - "^!hermes\\b"           # !hermes 로 시작
        - "hey,?\\s*hermes"       # "hey hermes" 자연어
      quiet_hours:
        - { from: "22:00", to: "07:00", timezone: Asia/Seoul }
      cooldown_seconds: 3          # rate limit 대체
```

노이즈가 많은 팀 채널에서 유용합니다.

## 음성 메모 전사

Telegram·WhatsApp·Signal의 음성 메모는 자동으로 텍스트로 변환됩니다.

```yaml
gateway:
  voice_memo:
    enabled: true
    engine: faster-whisper       # faster-whisper | whisper | openai
    model: small                  # tiny | base | small | medium | large
    language: ko
    device: cpu                   # cpu | cuda
```

**faster-whisper 기반 로컬 전사** — 오디오 데이터가 외부로 나가지 않습니다. 개인정보 보호 관점에서 중요.

전사 파이프라인:

```
음성 메모 수신
    ↓
[download] 오디오 파일 획득
    ↓
[transcribe] faster-whisper → 텍스트
    ↓
[prefix] "🎙 (전사된 음성 메모) ..." 접두
    ↓
Agent Core에 텍스트로 주입
    ↓
일반 대화와 동일 처리
```

## 게이트웨이 아키텍처 상세

```
┌───────────────────────────────────────────────────┐
│  Platform Adapters (각 플랫폼 별 구현)            │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐     │
│  │Telegram│ │Discord │ │ Slack  │ │ Email  │ ... │
│  │Adapter │ │Adapter │ │Adapter │ │Adapter │     │
│  └───┬────┘ └───┬────┘ └───┬────┘ └───┬────┘     │
│      └──────────┴──────────┴──────────┘           │
└───────────────────┬───────────────────────────────┘
                    │ Normalized Message
                    ▼
┌───────────────────────────────────────────────────┐
│               Gateway Core                        │
│  ┌─────────────┐ ┌─────────────┐ ┌────────────┐  │
│  │  Router     │ │  Pairing    │ │ Approval   │  │
│  │  (session)  │ │  (access)   │ │ (security) │  │
│  └─────────────┘ └─────────────┘ └────────────┘  │
│  ┌─────────────┐ ┌─────────────┐ ┌────────────┐  │
│  │   Voice     │ │   Media     │ │   Rate     │  │
│  │ Transcribe  │ │   Handler   │ │   Limit    │  │
│  └─────────────┘ └─────────────┘ └────────────┘  │
└───────────────────┬───────────────────────────────┘
                    │
                    ▼
               Agent Core
```

각 플랫폼 어댑터는 `PlatformAdapter` 인터페이스를 구현합니다 — 새 플랫폼 추가는 어댑터 하나 작성으로 끝납니다.

## 커스텀 플랫폼 어댑터

새 메시징 플랫폼을 추가하려면:

```python
# gateway/adapters/my_platform.py
from hermes.gateway import PlatformAdapter, Message, PairingResult

class MyPlatformAdapter(PlatformAdapter):
    name = "my-platform"
    
    async def start(self, config: dict):
        self.client = MyPlatformClient(token=config["token"])
        await self.client.connect()
    
    async def stream_incoming(self):
        async for raw in self.client.listen():
            yield self.normalize_message(raw)
    
    def normalize_message(self, raw) -> Message:
        return Message(
            platform=self.name,
            user_id=raw.sender.id,
            channel_id=raw.chat.id,
            text=raw.text,
            attachments=[...],
            timestamp=raw.sent_at,
        )
    
    async def send(self, channel_id: str, message: Message):
        await self.client.send_message(channel_id, message.text)
    
    async def pair_user(self, user_id: str) -> PairingResult:
        # 플랫폼별 페어링 로직
        ...
```

config.yaml에 등록:

```yaml
gateway:
  my-platform:
    enabled: true
    token: ${MY_PLATFORM_TOKEN}
```

## 크론 + 게이트웨이

가장 강력한 조합. 무인 실행 결과를 메시징으로 받습니다.

```
"매일 오전 9시에 acme-api 에러 로그를 분석하고
 critical 이슈만 Slack #oncall에 포스트"

크론 트리거 →
메인 에이전트 (분석) →
결과 판단 →
message-send(platform=slack, channel=#oncall, text=...)
```

자세한 내용은 [크론 스케줄러](/features/cron) 참조.

## 모니터링 & 디버깅

```bash
# 게이트웨이 상태
hermes gateway status

# 플랫폼별 통계
hermes gateway stats telegram --last 24h

# 실시간 로그
hermes gateway logs --follow
hermes gateway logs telegram --follow

# 페어링 현황
hermes gateway pairing list
hermes gateway pairing approve <user_id>
hermes gateway pairing revoke <user_id>

# 세션 검색
hermes gateway sessions --user 123456789
```

---

::: tip 연결 문서
- 보안 정책과 페어링 → [보안 체계](/advanced/security)
- 크론과의 조합 → [크론 스케줄러](/features/cron)
- ACP (IDE 통합) → [ACP](/advanced/acp)
:::
