# Web UI 통합 패턴

<div class="badge-box">
  <span class="badge-red">Integration Guide</span>
  <span class="badge-teal">BFF Pattern</span>
  <span class="badge-gold">Production</span>
</div>

> Hermes를 터미널이 아닌 **웹 브라우저 UI**에서 사용자에게 노출하는 가장 실용적인 아키텍처를 정리합니다. React/Vue/Svelte 어느 프레임워크를 써도 공통으로 적용되는 설계 원칙과, 실제 구현에 바로 쓸 수 있는 코드 예시를 포함합니다.

## 무엇을 만들려는가

```
[사용자]
    │  브라우저에서 자연어로 지시
    ▼
┌─────────────┐
│  Web UI     │  ◀── 진행 상황·도구 결과 실시간 표시
└─────────────┘
    │
    ▼
┌─────────────┐
│  Hermes     │  ◀── 학습 루프·스킬·메모리·도구 실행
└─────────────┘
```

사용자는 터미널을 열지 않고 **웹 앱 안에서**:

1. 에이전트에게 자연어로 명령
2. 도구 호출 진행 상황을 실시간으로 관찰
3. 위험한 작업은 **승인 버튼**으로 제어
4. 파일 diff, 셸 출력, 에러를 예쁘게 렌더링된 UI로 확인
5. 과거 세션을 검색·이어가기

## 추천 아키텍처 (3-Tier BFF)

```
┌────────────────────────────────────────────────────────────────┐
│                    Browser (사용자 디바이스)                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  React / Vue / Svelte SPA                                │  │
│  │  - 채팅 UI                                                │  │
│  │  - 도구 호출 카드                                          │  │
│  │  - 승인 모달                                               │  │
│  │  - 세션 사이드바                                           │  │
│  └───────────────┬──────────────────────────────────────────┘  │
└──────────────────┼─────────────────────────────────────────────┘
                   │ WebSocket 또는 SSE (브라우저 연결)
                   │ + 일반 REST (세션 목록 등)
                   ▼
┌────────────────────────────────────────────────────────────────┐
│              BFF (Backend-for-Frontend)                        │
│              Node.js / Go / Python (당신이 작성)                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  - 인증·권한 (JWT, OAuth, SSO)                           │  │
│  │  - 세션 매핑 (user → session_id)                         │  │
│  │  - 승인 요청 라우팅 + 타임아웃                             │  │
│  │  - 도구 결과 후처리·포맷팅                                 │  │
│  │  - 멀티 사용자 격리                                        │  │
│  │  - 레이트 리밋·감사 로그                                   │  │
│  │  - 에이전트 응답을 UI 이벤트 스트림으로 변환               │  │
│  └───────────────┬──────────────────────────────────────────┘  │
└──────────────────┼─────────────────────────────────────────────┘
                   │ OpenAI-compatible HTTP
                   │ (stream: true) + X-Hermes-Session-Id
                   ▼
┌────────────────────────────────────────────────────────────────┐
│                  Hermes Agent (hermes serve)                   │
│  - 스킬·학습 루프·메모리                                        │
│  - 도구 실행 (Docker/Modal 격리)                                │
│  - 모델 라우팅                                                  │
└────────────────────────────────────────────────────────────────┘
```

### 왜 BFF 레이어가 필요한가

브라우저가 Hermes API 서버에 **직접** 연결하지 않는 이유:

<dl class="kv">
  <dt>자격 증명 보호</dt><dd>Hermes가 쓰는 LLM API 키를 브라우저에 노출하면 안 됨</dd>
  <dt>인증·권한</dt><dd>조직의 SSO, RBAC을 Hermes에 직접 태우기 어려움 — BFF가 중개</dd>
  <dt>사용자 → 세션 매핑</dt><dd>하나의 user ID로 <code>X-Hermes-Session-Id</code>를 안전하게 발급</dd>
  <dt>승인 UX</dt><dd>Hermes의 승인 요청을 브라우저가 이해할 이벤트로 변환·저장·타임아웃</dd>
  <dt>도메인 로직</dt><dd>도구 결과를 내 앱의 데이터 모델(파일 트리·diff·테스트 리포트)로 변환</dd>
  <dt>감사</dt><dd>누가 무엇을 지시했는지 BFF에서 기록 — 컴플라이언스</dd>
</dl>

브라우저 ↔ Hermes 직결은 해커톤 프로토타입에만 권장합니다.

## 데이터 흐름 (한 턴)

```
1. 사용자가 채팅창에 메시지 입력
       ↓
2. 브라우저 → BFF (WebSocket send)
       ↓
3. BFF가 사용자 인증·권한 확인
       ↓
4. BFF → Hermes POST /v1/chat/completions
   Headers:
     Authorization: Bearer <hermes_token>
     X-Hermes-Session-Id: <user_session_uuid>
   Body: { "stream": true, "messages": [...] }
       ↓
5. Hermes가 SSE 스트림으로 응답 시작
   ├─ token 델타
   ├─ tool_call 이벤트
   ├─ approval 필요 이벤트
   └─ tool_result 이벤트
       ↓
6. BFF가 각 이벤트를 **브라우저용 이벤트**로 변환 후 WebSocket push
       ↓
7. 브라우저가 이벤트 타입에 따라 UI 업데이트
   ├─ token   → 말풍선에 누적
   ├─ tool    → 도구 카드 렌더링
   ├─ approve → 모달 팝업
   └─ result  → 카드 내 결과 첨부
       ↓
8. 사용자가 승인 버튼 클릭 시 BFF → Hermes에 결정 전달
       ↓
9. 도구 호출 체인이 끝날 때까지 5–8 반복
       ↓
10. 최종 응답 완료 이벤트로 턴 종료
```

## 연결 방식 선택

BFF와 브라우저를 잇는 채널에는 세 가지 선택지가 있습니다.

| 방식 | 양방향 | 재연결 | 브라우저 호환 | 권장 |
|------|:-----:|:------:|:-----------:|------|
| **WebSocket** | ✅ | 수동 | 모든 모던 브라우저 | ⭐ 기본 |
| **SSE (EventSource)** | ❌ (단방향) | 자동 | 모든 모던 브라우저 | 읽기 전용 화면 |
| **Long Polling** | ~ | 자동 | 모두 | 엔터프라이즈 방화벽 |

**WebSocket 권장**: 사용자 입력·승인 버튼 응답까지 한 연결로 처리할 수 있어서 가장 단순합니다. SSE는 승인 응답을 별도 REST 호출로 보내야 해서 두 채널 관리 부담이 생깁니다.

## 이벤트 프로토콜 (BFF ↔ 브라우저)

BFF가 브라우저로 밀어 넣는 이벤트 스키마 예시. WebSocket 메시지 프레임마다 JSON.

```typescript
type AgentEvent =
  | { type: 'turn_start'; turn_id: string; timestamp: string }
  | { type: 'token'; turn_id: string; delta: string }
  | { type: 'tool_call_start'; turn_id: string; tool_id: string; name: string; args: object }
  | { type: 'tool_call_progress'; turn_id: string; tool_id: string; stage: string; percent?: number }
  | { type: 'tool_call_result'; turn_id: string; tool_id: string; result: object; duration_ms: number }
  | { type: 'approval_request'; turn_id: string; request_id: string; tool: string; args: object; rationale: string }
  | { type: 'error'; turn_id: string; message: string; recoverable: boolean }
  | { type: 'turn_end'; turn_id: string; usage: TokenUsage };

type UserMessage =
  | { type: 'user_input'; text: string; attachments?: Attachment[] }
  | { type: 'approval_response'; request_id: string; decision: 'approve' | 'deny' | 'once' }
  | { type: 'cancel'; turn_id: string }
  | { type: 'new_session' };
```

브라우저 코드는 이 타입 유니온 하나만 알면 모든 상태를 처리할 수 있습니다.

## BFF 구현 · Node.js 예시

Fastify + `@fastify/websocket` + OpenAI SDK를 사용한 최소 동작 예시:

```typescript
// bff/src/server.ts
import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import { OpenAI } from 'openai';
import { randomUUID } from 'crypto';

const fastify = Fastify({ logger: true });
await fastify.register(websocket);

const hermes = new OpenAI({
  baseURL: process.env.HERMES_URL ?? 'http://localhost:8080/v1',
  apiKey: process.env.HERMES_TOKEN ?? 'hermes-local',
});

// 사용자 ID → Hermes session ID 매핑 (실제론 DB)
const sessionMap = new Map<string, string>();

fastify.register(async (f) => {
  f.get('/ws', { websocket: true }, (conn, req) => {
    const userId = authenticate(req);                      // JWT 검증
    if (!userId) return conn.socket.close(4401, 'unauthorized');

    const sessionId = sessionMap.get(userId) ?? randomUUID();
    sessionMap.set(userId, sessionId);

    const pendingApprovals = new Map<string, (d: string) => void>();

    conn.socket.on('message', async (raw) => {
      const msg = JSON.parse(raw.toString()) as UserMessage;

      if (msg.type === 'user_input') {
        await streamTurn(msg.text, sessionId, userId, conn, pendingApprovals);
      } else if (msg.type === 'approval_response') {
        const resolver = pendingApprovals.get(msg.request_id);
        if (resolver) { resolver(msg.decision); pendingApprovals.delete(msg.request_id); }
      } else if (msg.type === 'new_session') {
        sessionMap.set(userId, randomUUID());
      }
    });
  });
});

async function streamTurn(text: string, sessionId: string, userId: string, conn: any, pending: Map<string, any>) {
  const turnId = randomUUID();
  send(conn, { type: 'turn_start', turn_id: turnId, timestamp: new Date().toISOString() });

  try {
    const stream = await hermes.chat.completions.create(
      {
        model: 'default',
        stream: true,
        messages: [{ role: 'user', content: text }],
      },
      { headers: { 'X-Hermes-Session-Id': sessionId } }
    );

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta;
      if (delta?.content) {
        send(conn, { type: 'token', turn_id: turnId, delta: delta.content });
      }
      // Hermes는 tool 이벤트를 OpenAI 스펙과 유사하게 노출
      if ((delta as any)?.tool_calls) {
        for (const tc of (delta as any).tool_calls) {
          send(conn, {
            type: 'tool_call_start',
            turn_id: turnId,
            tool_id: tc.id,
            name: tc.function.name,
            args: JSON.parse(tc.function.arguments || '{}'),
          });
        }
      }
      // Hermes 확장 이벤트: approval_request
      if ((chunk as any).hermes_event?.type === 'approval_request') {
        const ev = (chunk as any).hermes_event;
        const decision = await new Promise<string>((resolve) => {
          pending.set(ev.request_id, resolve);
          send(conn, {
            type: 'approval_request',
            turn_id: turnId,
            request_id: ev.request_id,
            tool: ev.tool,
            args: ev.args,
            rationale: ev.rationale,
          });
          setTimeout(() => { pending.delete(ev.request_id); resolve('deny'); }, 120_000);
        });
        // BFF → Hermes approval 전달 (별도 엔드포인트)
        await hermes.post(`/v1/approvals/${ev.request_id}`, { decision });
      }
    }

    send(conn, { type: 'turn_end', turn_id: turnId, usage: { /* ... */ } });
  } catch (e: any) {
    send(conn, { type: 'error', turn_id: turnId, message: e.message, recoverable: false });
  }
}

function send(conn: any, event: object) {
  conn.socket.send(JSON.stringify(event));
}

fastify.listen({ port: 3000 });
```

### 핵심 구현 포인트

<dl class="kv">
  <dt>세션 매핑</dt><dd>사용자별 <code>X-Hermes-Session-Id</code>를 <strong>안정적으로</strong> 저장 — 새로고침·재연결에도 같은 세션으로 복귀</dd>
  <dt>승인 Promise</dt><dd>승인 요청 이벤트마다 Promise를 만들어 사용자 버튼 클릭까지 대기 — 타임아웃 필수</dd>
  <dt>에러 격리</dt><dd>한 턴의 실패가 WebSocket 자체를 끊지 않도록</dd>
  <dt>재연결</dt><dd>브라우저가 끊겼다가 재접속하면 미완료 턴을 복구해야 함 — 이벤트 버퍼링 필요</dd>
  <dt>레이트 리밋</dt><dd>사용자별 동시 턴 수·분당 메시지 수 제한</dd>
</dl>

## 프론트엔드 구현 · React 예시

```tsx
// src/agent/useAgent.ts
import { useEffect, useRef, useState } from 'react';

export type ToolCard = {
  id: string;
  name: string;
  args: any;
  result?: any;
  status: 'running' | 'done' | 'error';
  startedAt: number;
  duration?: number;
};

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  tools: ToolCard[];
};

export type ApprovalRequest = {
  requestId: string;
  tool: string;
  args: any;
  rationale: string;
};

export function useAgent(endpoint: string, token: string) {
  const wsRef = useRef<WebSocket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [pendingApproval, setPendingApproval] = useState<ApprovalRequest | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const ws = new WebSocket(`${endpoint}?token=${token}`);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onmessage = (e) => {
      const ev = JSON.parse(e.data);
      handleEvent(ev);
    };

    return () => ws.close();
  }, [endpoint, token]);

  const handleEvent = (ev: any) => {
    setMessages((prev) => {
      const draft = [...prev];
      switch (ev.type) {
        case 'turn_start': {
          draft.push({ id: ev.turn_id, role: 'assistant', text: '', tools: [] });
          break;
        }
        case 'token': {
          const msg = draft[draft.length - 1];
          if (msg?.id === ev.turn_id) msg.text += ev.delta;
          break;
        }
        case 'tool_call_start': {
          const msg = draft[draft.length - 1];
          msg?.tools.push({
            id: ev.tool_id, name: ev.name, args: ev.args,
            status: 'running', startedAt: Date.now(),
          });
          break;
        }
        case 'tool_call_result': {
          const msg = draft[draft.length - 1];
          const tool = msg?.tools.find((t) => t.id === ev.tool_id);
          if (tool) { tool.result = ev.result; tool.status = 'done'; tool.duration = ev.duration_ms; }
          break;
        }
        case 'approval_request': {
          setPendingApproval({
            requestId: ev.request_id,
            tool: ev.tool, args: ev.args, rationale: ev.rationale,
          });
          break;
        }
        case 'error': {
          const msg = draft[draft.length - 1];
          if (msg) msg.text += `\n\n❌ ${ev.message}`;
          break;
        }
      }
      return draft;
    });
  };

  const send = (text: string) => {
    setMessages((p) => [...p, { id: crypto.randomUUID(), role: 'user', text, tools: [] }]);
    wsRef.current?.send(JSON.stringify({ type: 'user_input', text }));
  };

  const approve = (decision: 'approve' | 'deny' | 'once') => {
    if (!pendingApproval) return;
    wsRef.current?.send(JSON.stringify({
      type: 'approval_response',
      request_id: pendingApproval.requestId,
      decision,
    }));
    setPendingApproval(null);
  };

  return { messages, pendingApproval, connected, send, approve };
}
```

컴포넌트:

```tsx
// src/components/ChatPanel.tsx
export function ChatPanel() {
  const { messages, pendingApproval, connected, send, approve } =
    useAgent('wss://bff.internal/ws', userToken);

  return (
    <div className="flex flex-col h-screen">
      <header>{connected ? '🟢 연결됨' : '🔴 재연결 중'}</header>

      <main className="flex-1 overflow-y-auto">
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
      </main>

      {pendingApproval && (
        <ApprovalModal
          request={pendingApproval}
          onApprove={() => approve('approve')}
          onDeny={() => approve('deny')}
          onOnce={() => approve('once')}
        />
      )}

      <ChatInput onSend={send} disabled={!connected || !!pendingApproval} />
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  return (
    <div className={message.role === 'user' ? 'user' : 'assistant'}>
      <div className="text">{message.text}</div>
      {message.tools.map((tool) => (
        <ToolCard key={tool.id} tool={tool} />
      ))}
    </div>
  );
}

function ToolCard({ tool }: { tool: ToolCard }) {
  return (
    <div className="tool-card">
      <header>
        {tool.status === 'running' && <Spinner />}
        {tool.status === 'done' && <CheckIcon />}
        <span className="name">{tool.name}</span>
        {tool.duration && <span className="timing">{tool.duration}ms</span>}
      </header>
      <ArgsPreview args={tool.args} />
      {tool.result && <ResultRenderer name={tool.name} result={tool.result} />}
    </div>
  );
}
```

## 도구 결과 렌더링

에이전트가 호출하는 도구마다 **다른 UI 컴포넌트**로 결과를 렌더하는 것이 UX의 핵심입니다.

<div class="two-col">
  <div class="col-card">
    <h4>파일 편집 도구</h4>
    <ul>
      <li><code>file-read</code> → syntax-highlighted viewer</li>
      <li><code>file-write</code>, <code>file-edit</code> → Monaco diff viewer</li>
      <li><code>file-search</code> → 매칭 결과 리스트 + 컨텍스트</li>
    </ul>
  </div>
  <div class="col-card">
    <h4>셸·코드 실행</h4>
    <ul>
      <li><code>shell-execute</code> → xterm.js 스타일 출력</li>
      <li><code>code-execution</code> → 언어별 포맷팅 + 결과</li>
      <li>exit code, duration 헤더</li>
    </ul>
  </div>
</div>

<div class="two-col">
  <div class="col-card">
    <h4>웹·데이터</h4>
    <ul>
      <li><code>web-search</code> → 카드 리스트 (favicon + 제목)</li>
      <li><code>web-browse</code> → iframe 미리보기 (샌드박스)</li>
      <li><code>csv-process</code> → 테이블 프리뷰</li>
    </ul>
  </div>
  <div class="col-card">
    <h4>시각·오디오</h4>
    <ul>
      <li><code>image-generation</code> → 인라인 이미지 + 다운로드</li>
      <li><code>tts</code> → 내장 오디오 플레이어</li>
      <li><code>pdf-extract</code> → 페이지 썸네일</li>
    </ul>
  </div>
</div>

### 렌더러 레지스트리 패턴

```tsx
const renderers: Record<string, React.FC<{ result: any }>> = {
  'file-read': FileReadRenderer,
  'file-edit': DiffRenderer,
  'file-write': DiffRenderer,
  'shell-execute': ShellOutputRenderer,
  'web-search': WebSearchRenderer,
  'image-generation': ImageRenderer,
  // ...
};

function ResultRenderer({ name, result }: { name: string; result: any }) {
  const Renderer = renderers[name] ?? GenericJsonRenderer;
  return <Renderer result={result} />;
}
```

새 도구가 추가되면 렌더러만 등록하면 됩니다 — 채팅 로직은 건드리지 않습니다.

## 승인 UX 설계

도구 승인 모달은 사용자가 실수로 승인하지 않도록 **명확한 정보**를 보여줘야 합니다.

```tsx
function ApprovalModal({ request, onApprove, onDeny, onOnce }: Props) {
  return (
    <Modal>
      <h2>⚠ 도구 실행 승인 요청</h2>
      
      <dl>
        <dt>도구</dt>
        <dd><code>{request.tool}</code></dd>
        
        <dt>실행 인자</dt>
        <dd><pre>{JSON.stringify(request.args, null, 2)}</pre></dd>
        
        <dt>에이전트 설명</dt>
        <dd>{request.rationale}</dd>
        
        <dt>부작용</dt>
        <dd>
          {request.sideEffects.map((e) => (
            <Badge key={e} severity={severityOf(e)}>{e}</Badge>
          ))}
        </dd>
      </dl>
      
      <footer>
        <Button variant="danger" onClick={onDeny}>거부</Button>
        <Button onClick={onOnce}>이번만</Button>
        <Button variant="primary" onClick={onApprove}>승인</Button>
      </footer>
    </Modal>
  );
}
```

### 승인 타임아웃

사용자가 자리를 비웠을 때 에이전트가 영원히 대기하지 않도록 BFF 측에서 타임아웃을 두세요.

```typescript
const APPROVAL_TIMEOUT_MS = 5 * 60_000;

setTimeout(() => {
  if (pending.has(requestId)) {
    pending.get(requestId)!('deny');  // 기본: 거부
    pending.delete(requestId);
  }
}, APPROVAL_TIMEOUT_MS);
```

## 세션 관리 전략

### 세션 식별

세 가지 접근 중 하나를 선택하세요.

| 전략 | 장점 | 단점 |
|------|------|------|
| **사용자당 1개 전역 세션** | 단순, 컨텍스트 최대 보존 | 여러 작업 교차 시 혼란 |
| **탭당 새 세션** | 작업 격리 | 새로고침하면 컨텍스트 손실 |
| **사용자가 명시적 세션 생성** | 가장 유연 | UI 복잡도 증가 |

**일반적인 절충안**: 기본은 사용자당 1개, `/new` 버튼으로 새 세션을 만들 수 있게.

### 세션 지속성

BFF는 `user_id → session_id` 매핑을 **영구 스토리지**에 저장해야 합니다 — Redis, Postgres, 또는 파일. 브라우저 재시작 후에도 같은 세션으로 돌아옵니다.

```typescript
// Postgres 예시
await db.query(`
  INSERT INTO user_sessions (user_id, hermes_session_id, created_at)
  VALUES ($1, $2, NOW())
  ON CONFLICT (user_id) DO UPDATE SET updated_at = NOW()
`, [userId, sessionId]);
```

### 세션 히스토리 조회

```typescript
// BFF가 사용자 세션 목록을 Hermes API로 조회
const sessions = await hermes.get('/v1/sessions', {
  headers: { Authorization: `Bearer ${hermesToken}` },
});
// → 사용자 ID로 필터해 응답
```

## 실시간 파일 diff 표시

파일 편집 도구의 변경을 사용자가 **커밋 전에 확인**할 수 있게 합니다.

```tsx
import DiffEditor from '@monaco-editor/react/diff';

function DiffRenderer({ result }: { result: any }) {
  return (
    <DiffEditor
      height="300px"
      original={result.before}
      modified={result.after}
      language={languageFromPath(result.path)}
      options={{
        readOnly: true,
        renderSideBySide: true,
        minimap: { enabled: false },
      }}
    />
  );
}
```

v0.7.0 이후 Hermes 도구 결과에는 `before`와 `after` 필드가 포함되어 바로 렌더 가능합니다.

## 진행 상황 시각화 패턴

긴 작업(테스트, 빌드, 배포)의 진행 상황을 표시하는 세 패턴:

### 1. 단계 체크리스트

```
✅ Dockerfile 분석 (1.2s)
✅ 이미지 빌드 (45s)
⏳ ECR 로그인...
⬜ 이미지 푸시
⬜ 검증
```

각 `tool_call_start` / `tool_call_result` 이벤트를 체크리스트 항목으로 매핑합니다.

### 2. 진행률 바

```
e2e 테스트 스위트     ████████░░░░░  62%  (86/139)
```

도구가 `progress` 이벤트를 주면 그대로, 안 주면 경과 시간 기반 추정.

### 3. 실시간 로그 스트림

```
┌─ shell-execute: "pnpm build" ───────────────┐
│ > vite build                                │
│ ✓ 1242 modules transformed.                 │
│ dist/assets/index-a8b3c2.js  234.5 kB       │
│ ✓ built in 4.2s                             │
└─────────────────────────────────────────────┘
```

xterm.js 컴포넌트로 셸 출력을 그대로 스트림.

## 다중 사용자·조직 지원

여러 사용자가 같은 웹 앱을 쓸 때 Hermes 측 격리 옵션:

### 옵션 1 · 단일 Hermes + 사용자별 세션

```yaml
# hermes config
memory:
  session:
    strategy: manual          # BFF가 X-Hermes-Session-Id로 결정
```

장점: 운영 단순, 스킬·메모리 공유  
단점: 메모리가 사용자 간 혼재될 위험 — 세션 네임스페이스 주의

### 옵션 2 · 사용자별 Hermes 프로파일

v0.6.0 [프로파일 시스템](/features/profiles) 활용:

```bash
# 사용자 온보딩 시 프로파일 생성
hermes profile create user-$USER_ID --from template-default

# 사용자별 독립 포트로 실행
hermes --profile user-$USER_ID serve --port $(calc_port $USER_ID)
```

장점: 완전 격리  
단점: 사용자 수만큼 프로세스 — 스케일 한계

### 옵션 3 · 인스턴스 풀링 (권장)

```
  사용자 요청 ──▶ BFF ──▶ 로드밸런서 ──┐
                                       ├──▶ Hermes Pod 1 (세션 A, B, C)
                                       ├──▶ Hermes Pod 2 (세션 D, E, F)
                                       └──▶ Hermes Pod 3 (세션 G, H, I)
```

세션 ID 기반 일관 해싱으로 같은 사용자가 같은 Pod로 라우팅되게. Postgres 세션 스토어로 Pod 간 상태 공유.

## 배포 아키텍처

프로덕션에 올릴 때의 표준 구조:

```
            [CDN / Cloudflare]
                    │
                    ▼
          [Nginx / Traefik]
              │           │
              ▼           ▼
        [Next.js SPA]  [BFF 노드 x N]
                          │
                          ▼
                   [Redis / Postgres]
                  (세션·큐·레이트리밋)
                          │
                          ▼
                  [Hermes Pod x M]
                          │
                          ▼
                  [Docker 샌드박스]
                  (도구 실행 격리)
```

### Kubernetes 배포 스케치

```yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: hermes }
spec:
  replicas: 3
  template:
    spec:
      containers:
      - name: hermes
        image: ghcr.io/nousresearch/hermes:v2026.4.8
        args: ["serve", "--host", "0.0.0.0", "--port", "8080"]
        env:
        - name: OPENROUTER_API_KEY
          valueFrom: { secretKeyRef: { name: hermes-secrets, key: openrouter } }
        - name: POSTGRES_DSN
          valueFrom: { secretKeyRef: { name: hermes-secrets, key: pg } }
        volumeMounts:
        - { name: shared-skills, mountPath: /root/.hermes/skills }
        resources:
          requests: { cpu: 500m, memory: 1Gi }
          limits:   { cpu: 2,    memory: 4Gi }
      volumes:
      - name: shared-skills
        persistentVolumeClaim: { claimName: hermes-skills-pvc }
---
apiVersion: v1
kind: Service
metadata: { name: hermes }
spec:
  selector: { app: hermes }
  ports: [{ port: 8080, targetPort: 8080 }]
  sessionAffinity: ClientIP       # 같은 세션을 같은 Pod로
```

## 관측성

웹 UI와 Hermes를 연결할 때 관측 포인트:

<dl class="kv">
  <dt>프론트엔드</dt><dd>Sentry 등으로 WebSocket 재연결, 이벤트 처리 에러 수집</dd>
  <dt>BFF</dt><dd>턴당 latency, 승인 요청 수, 승인까지 대기 시간, 에러율</dd>
  <dt>Hermes</dt><dd><code>/metrics</code> Prometheus (v0.8.0 centralized logging 활용)</dd>
  <dt>도구 호출</dt><dd>도구별 성공률·p99 duration</dd>
  <dt>비용</dt><dd>사용자별 토큰 사용량 → 청구 / 쿼터</dd>
</dl>

## 개발 단계별 로드맵

처음 만들 때 권장 순서:

<div class="timeline">
  <div class="timeline-item">
    <strong>Week 1 · PoC</strong> — 브라우저 → BFF → hermes serve 직결, 채팅 + 토큰 스트리밍만. 도구 호출은 raw JSON으로 표시.
  </div>
  <div class="timeline-item">
    <strong>Week 2 · 도구 렌더러</strong> — 주요 도구 5종(file-edit, shell-execute, web-search, image-generation, code-execution)에 전용 렌더러.
  </div>
  <div class="timeline-item">
    <strong>Week 3 · 승인 플로우</strong> — 승인 모달, 타임아웃, BFF 측 Promise 관리.
  </div>
  <div class="timeline-item">
    <strong>Week 4 · 세션 지속성</strong> — Postgres 세션 스토어, 재연결 복구, 세션 히스토리 UI.
  </div>
  <div class="timeline-item">
    <strong>Week 5 · 인증·권한</strong> — SSO 통합, 사용자별 격리, 레이트 리밋.
  </div>
  <div class="timeline-item">
    <strong>Week 6 · 배포·관측성</strong> — Kubernetes, Prometheus, Sentry, Docker 샌드박스.
  </div>
</div>

## 주의해야 할 함정

::: warning 놓치기 쉬운 것들
- **재연결 상태 복구** — WebSocket이 끊겼다 붙으면 진행 중이던 턴을 어떻게 복구할지 미리 설계
- **승인 타임아웃 기본값** — 너무 짧으면 사용자가 화나고, 너무 길면 에이전트가 멈춤. 2–5분 권장
- **도구 결과 크기** — 큰 파일·로그는 truncate 또는 링크로. WebSocket 프레임 크기 주의
- **브라우저 탭 비활성화** — 사용자가 탭을 끄면 WebSocket이 종료될 수 있음. Page Visibility API로 감지
- **동시 턴 차단** — 사용자가 이전 턴이 끝나기 전에 새 메시지 보내면 어떻게 처리할지 정책 결정
- **시크릿 격리** — Hermes 토큰이 BFF에만 있게. 프론트엔드 환경변수에 절대 노출 금지
- **에이전트 프롬프트 주입** — 사용자 입력을 Hermes 시스템 프롬프트에 합치지 말 것. 항상 user role로
- **비용 폭주** — 자격 증명 풀·모델 게이팅·사용자 쿼터 3단 방어
:::

## 대체 통합 경로

BFF + HTTP API 외에도 고려할 수 있는 방식:

### ACP (IDE Protocol) 활용

IDE용으로 설계된 [ACP](/advanced/acp)를 웹에서 쓰는 건 가능하지만 권장하지 않습니다. ACP는 stdio 기반이라 브라우저와 직접 연결이 어려워 결국 BFF가 필요한데, 그럴 바엔 표준 HTTP API가 간단합니다.

### Hermes MCP 서버 모드

v0.6.0의 [Hermes MCP 서버 모드](/advanced/mcp#hermes가-mcp-서버-되기-v0-6-0)로 노출하는 것도 기술적으로 가능하지만, MCP는 **에이전트 간 통신**용 프로토콜이라 사용자 UI에는 과도합니다.

### 게이트웨이 활용

Telegram/Slack [게이트웨이](/features/gateway)를 쓰면 UI를 만들 필요가 없습니다. 단, 풍부한 도구 결과 렌더링(diff, 차트)은 불가능 — 진짜 웹 앱이 필요한 경우에만 이 페이지의 BFF 패턴을 쓰세요.

---

::: tip 연결 문서
- API 서버 상세 엔드포인트 → [API 서버 (OpenAI 호환)](/features/api-server)
- 세션·메모리 동작 원리 → [메모리 관리](/features/memory)
- 프로파일로 사용자 격리 → [프로파일 시스템](/features/profiles)
- 도구 승인 정책 → [보안 체계](/advanced/security)
- Web UI가 표시할 결과를 만드는 도구 → [도구 카탈로그](/features/tools)
:::
