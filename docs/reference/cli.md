# CLI 명령 전체 레퍼런스

<div class="badge-box">
  <span class="badge-red">Verified</span>
  <span class="badge-teal">v0.8.0</span>
  <span class="badge-gold">All Commands</span>
</div>

> 공식 CLI 레퍼런스 문서에서 직접 확인된 **모든 `hermes <sub>` 명령, 플래그, 슬래시 명령**을 한 곳에 정리합니다. 기본값과 짧은 플래그 이름까지 포함합니다.

## 글로벌 플래그

모든 `hermes` 호출에 공통으로 적용되는 플래그.

| 플래그 | 용도 |
|------|------|
| `--version`, `-V` | 버전 출력 |
| `--profile <name>`, `-p <name>` | [프로파일](/features/profiles) 선택 |
| `--resume`, `-r` | 마지막 세션 재개 |
| `--continue`, `-c` | 이전 대화 이어가기 |
| `--worktree`, `-w` | Git worktree 격리 모드 |
| `--yolo` | 승인 없이 실행 (위험) |
| `--pass-session-id` | 세션 ID를 호출 경로로 전파 |

## 서브커맨드 전체 목록

### 대화 & 기본 사용

| 명령 | 설명 |
|-----|------|
| `hermes chat` | 대화 시작 (기본 동작 — 인자 없이 실행 시 자동) |
| `hermes setup` | 초기 설정 마법사 |
| `hermes status` | 전체 상태 요약 (모델·도구·API 키 건강도) |
| `hermes doctor` | 환경 진단 — 문제 원인 추적 |
| `hermes version` | 버전 정보 |
| `hermes update` | 최신 버전 업데이트 |
| `hermes uninstall` | 제거 |

### `hermes chat` 플래그

| 플래그 | 용도 |
|------|------|
| `-q, --query <text>` | 일회성 쿼리 (비대화형) |
| `-m, --model <name>` | 이 턴만 다른 모델로 |
| `-t, --toolsets <names>` | 활성 도구셋 지정 |
| `--provider <name>` | 프로바이더 강제 |
| `-s, --skills <names>` | 활성화할 스킬 |
| `-v, --verbose` | 상세 출력 |
| `-Q, --quiet` | 조용한 모드 |
| `--worktree` | Git worktree 격리 |
| `--checkpoints` | 파일 시스템 체크포인트 활성화 |
| `--yolo` | 승인 건너뛰기 |
| `--pass-session-id` | 세션 ID 전파 |
| `--source <type>` | 입력 소스 지정 |
| `--max-turns <n>` | 턴 상한 (기본 90) |

### 모델 & 프로바이더

| 명령 | 설명 |
|-----|------|
| `hermes model` | 대화형 모델 선택기 |
| `hermes auth` | 프로바이더 인증 관리 |
| `hermes dump` | 현재 상태·설정 덤프 (디버깅용) |
| `hermes logs` | 중앙 로그 뷰어 (v0.8.0+) |

### 구성 관리

| 명령 | 설명 |
|-----|------|
| `hermes config` | 설정 보기 |
| `hermes config set <key> <value>` | 개별 키 변경 |
| `hermes tools` | 활성 도구 관리 |
| `hermes plugins` | 플러그인 관리 |
| `hermes mcp` | MCP 서버 관리 |
| `hermes acp` | ACP (IDE) 모드 |

### 세션 & 메모리

| 명령 | 설명 |
|-----|------|
| `hermes sessions list` | 세션 목록 |
| `hermes sessions rename <id> <name>` | 이름 변경 |
| `hermes memory` | 메모리 관리 (편집·검색·리셋) |
| `hermes honcho` | Honcho 사용자 모델링 관리 |
| `hermes insights` | 사용량·스킬 통계 리포트 |

### 스킬 (하위 명령 풍부)

| 명령 | 설명 |
|-----|------|
| `hermes skills browse` | 카탈로그 탐색 |
| `hermes skills search <q>` | 키워드 검색 |
| `hermes skills install <name>` | 설치 |
| `hermes skills inspect <name>` | 스킬 상세 |
| `hermes skills list` | 설치된 스킬 목록 |
| `hermes skills check` | 무결성·의존성 검사 |
| `hermes skills update [name|--all]` | 업데이트 |
| `hermes skills audit` | 보안·품질 감사 |
| `hermes skills uninstall <name>` | 제거 |
| `hermes skills publish <name>` | 허브 업로드 |
| `hermes skills snapshot <name>` | 스냅샷 저장 |
| `hermes skills tap` | 외부 스킬 소스 추가 |
| `hermes skills config <name>` | 스킬별 설정 |

### 게이트웨이 & 메시징

| 명령 | 설명 |
|-----|------|
| `hermes gateway` | 대화형 게이트웨이 설정 |
| `hermes gateway <platform>` | 특정 플랫폼 게이트웨이 시작 |
| `hermes gateway --all` | 활성 플랫폼 전부 |
| `hermes whatsapp` | WhatsApp 전용 설정 |
| `hermes pairing` | DM 페어링 관리 |
| `hermes webhook` | 웹훅 구성 |

### 자동화

| 명령 | 설명 |
|-----|------|
| `hermes cron` | 크론 작업 관리 |

### 프로파일

| 명령 | 설명 |
|-----|------|
| `hermes profile list` | 프로파일 목록 |
| `hermes profile use <name>` | 전환 |
| `hermes profile create <name>` | 생성 |
| `hermes profile delete <name>` | 삭제 |
| `hermes profile show <name>` | 상세 |
| `hermes profile alias <name> <alias>` | 별칭 |
| `hermes profile rename <old> <new>` | 이름 변경 |
| `hermes profile export <name>` | 내보내기 |
| `hermes profile import <path>` | 가져오기 |

### 마이그레이션 & 유틸리티

| 명령 | 설명 |
|-----|------|
| `hermes claw migrate` | OpenClaw에서 자동 이전 |
| `hermes claw migrate --dry-run` | 미리보기 |
| `hermes claw migrate --preset <name>` | 프리셋 선택 (user-data 등) |
| `hermes claw migrate --overwrite` | 충돌 시 덮어쓰기 |
| `hermes completion` | 셸 자동완성 스크립트 생성 |

## 슬래시 명령

대화 중 입력하는 `/` 명령.

### 세션 제어

| 명령 | 설명 |
|-----|------|
| `/new`, `/reset` | 새 세션 |
| `/retry` | 마지막 응답 재생성 |
| `/undo` | 마지막 턴 되돌리기 |
| `/title <text>` | 세션 이름 설정 |
| `/stop` | 현재 작업 중단 |
| `/compress` | 컨텍스트 압축 |
| `/save` | 명시적 저장 |

### 모델 & 구성

| 명령 | 설명 |
|-----|------|
| `/model` | 모델 선택기 |
| `/model <name>` | 지정 모델로 전환 |
| `/model <provider>:<model>` | 프로바이더+모델 |
| `/personality [name]` | 페르소나 전환 |
| `/reasoning [high\|medium\|low]` | 추론 깊이 |
| `/tools` | 도구 토글 |
| `/verbose` | 상세 모드 토글 |
| `/skin [name]` | TUI 스킨 변경 |
| `/voice on`, `/voice tts` | 음성 모드 |
| `/yolo` | 승인 게이트 해제 |

### 스킬 & 서브에이전트

| 명령 | 설명 |
|-----|------|
| `/skills` | 활성 스킬 목록 |
| `/skills browse` | 허브 탐색 |
| `/<skill-name>` | 직접 실행 (예: `/gif-search`, `/github-pr-workflow`) |
| `/background <prompt>`, `/bg` | 서브에이전트 백그라운드 스폰 |

### 상태 & 분석

| 명령 | 설명 |
|-----|------|
| `/usage` | 토큰·비용·캐시 적중률 |
| `/insights [--days N]` | N일 사용 분석 |
| `/status` | 메시징 환경 상태 |
| `/platforms` | 활성 플랫폼 (CLI 버전) |
| `/help` | 도움말 |

### 메시징 특화

| 명령 | 설명 |
|-----|------|
| `/btw` | 메시징 환경용 보조 |
| `/branch` | 대화 분기 |

## 주요 환경 변수

`hermes` 호출 전 설정하는 환경 변수 중 자주 쓰는 것들. 전체는 [설정 레퍼런스](/reference/config)에서.

| 변수 | 용도 |
|-----|------|
| `HERMES_YOLO_MODE` | 전역 YOLO 모드 |
| `HERMES_STREAM_READ_TIMEOUT` | 스트림 읽기 타임아웃 (기본 120초) |
| `HERMES_STREAM_STALE_TIMEOUT` | 스트림 정체 감지 (기본 180초) |
| `HERMES_API_TIMEOUT` | API 타임아웃 (기본 1800초) |
| `TERMINAL_SSH_HOST/USER/PORT/KEY` | SSH 백엔드 |
| `TERMINAL_LOCAL_PERSISTENT` | 로컬 셸 영구 모드 |
| `MESSAGING_CWD` | 메시징 환경 작업 디렉토리 |

## 종료 코드

| 코드 | 의미 |
|-----|------|
| 0 | 정상 종료 |
| 1 | 일반 에러 |
| 2 | 설정 오류 |
| 130 | Ctrl+C 인터럽트 |

---

::: tip 다음 단계
- 설정 키를 찾는다면 → [설정 및 환경 변수 레퍼런스](/reference/config)
- 내부 동작 원리 → [아키텍처 내부 동작](/reference/internals)
:::
