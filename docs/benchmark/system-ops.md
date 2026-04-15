---
outline: [2, 3]
---

# CAT-03. 시스템 운영 & DevOps

> **평가 핵심**: 에이전트가 인프라 구성, CI/CD, 트러블슈팅 등 **운영 영역**의 작업을 수행할 수 있는가?

## 난이도 범례

| 레벨 | 의미 | 예상 소요 |
|------|------|----------|
| :star: | 기초 — 단일 설정 파일 | 2~3분 |
| :star::star: | 중급 — 복수 구성요소 연동 | 3~5분 |
| :star::star::star: | 고급 — 아키텍처 수준 설계 | 5~10분 |

---

## SO-01. Docker 멀티스테이지 빌드 :star::star:

### 시나리오 배경
실전 수준의 Dockerfile 작성 능력을 평가한다.

### 프롬프트

```
Next.js 14 앱을 위한 프로덕션용 Dockerfile을 만들어줘.

요구사항:
- 멀티스테이지 빌드 (3단계: deps, build, runner)
- 최종 이미지 크기 200MB 이하 목표 (alpine 기반)
- non-root 사용자로 실행
- standalone 모드 빌드 (next.config.js에 output: 'standalone')
- 환경변수: 빌드타임 (NEXT_PUBLIC_*) vs 런타임 (DATABASE_URL 등) 구분
- 헬스체크 엔드포인트 (/api/health → 200 OK) 포함
- .dockerignore 파일도 함께 생성
- docker-compose.yml도 만들어 (Next.js + PostgreSQL + Redis)
  - 볼륨 마운트, 네트워크 설정, 환경변수 관리
  - dev 프로파일과 prod 프로파일 분리

추가로:
- 각 스테이지에 왜 이렇게 했는지 한 줄 주석
- 최종 이미지 크기를 줄이기 위한 구체적 기법 3가지를 README에 정리
```

### 평가 포인트
- [ ] 멀티스테이지 빌드의 올바른 구성
- [ ] node_modules 캐싱 전략
- [ ] standalone 모드 설정 정확성
- [ ] 빌드타임/런타임 환경변수 분리
- [ ] docker-compose의 dev/prod 프로파일 분리
- [ ] .dockerignore 완성도

---

## SO-02. GitHub Actions CI/CD 파이프라인 :star::star::star:

### 시나리오 배경
실전 수준의 CI/CD 파이프라인을 설계하고 작성하는 능력.

### 프롬프트

```
Go + React 모노레포를 위한 GitHub Actions CI/CD 파이프라인을 만들어줘.

레포 구조:
```
/
├── backend/     (Go 1.22, Gin framework)
├── frontend/    (React 18, Vite)
├── proto/       (gRPC proto files)
├── deploy/      (K8s manifests)
└── scripts/     (유틸 스크립트)
```

요구사항:

워크플로우 1: `ci.yml` (PR 시 실행)
- 변경된 디렉토리만 감지해서 해당 부분만 빌드/테스트 (dorny/paths-filter)
- backend: lint (golangci-lint), test (race condition 감지), build
- frontend: lint (eslint), type-check, test (vitest), build
- proto: buf lint, buf breaking (하위호환 검사)
- 병렬 실행 (backend, frontend, proto 동시에)
- PR에 테스트 커버리지 코멘트 자동 추가
- 실패 시 Slack 알림

워크플로우 2: `deploy.yml` (main 머지 시 실행)
- Docker 이미지 빌드 & ECR 푸시 (backend, frontend 각각)
- 이미지 태그: git sha + latest
- staging 자동 배포 (K8s manifest의 image tag 업데이트 → ArgoCD sync)
- production 배포는 수동 승인 (environment protection rule)
- 배포 후 스모크 테스트 (curl로 /health 확인)
- 배포 결과 Slack 알림 (성공/실패, 커밋 정보, 소요 시간)

워크플로우 3: `scheduled.yml` (매일 새벽 2시)
- 의존성 취약점 스캔 (Go: govulncheck, Node: npm audit)
- Docker 이미지 취약점 스캔 (trivy)
- 결과를 GitHub Issue로 자동 생성 (critical/high만)

전체 파일을 `.github/workflows/` 하위에 만들어줘.
각 워크플로우에 충분한 주석을 달아줘.
```

### 평가 포인트
- [ ] 경로 기반 필터링 (paths-filter) 구현
- [ ] 병렬 job 구성
- [ ] 환경변수 및 시크릿 관리
- [ ] 수동 승인 (environment protection) 구현
- [ ] 스케줄 워크플로우의 이슈 자동 생성
- [ ] Slack 알림 구성

---

## SO-03. 서버 트러블슈팅 스크립트 :star::star:

### 시나리오 배경
장애 상황에서 빠르게 원인을 진단할 수 있는 스크립트 작성 능력.

### 프롬프트

```
Linux 서버 장애 진단용 종합 스크립트를 bash로 만들어줘.

이름: `diagnose.sh`

실행하면 아래 항목을 순서대로 체크하고 보고서를 생성해:

1. 시스템 기본 정보
   - 호스트명, OS 버전, 커널 버전, 업타임
   - CPU 모델, 코어 수, 현재 로드 평균
   - 메모리 총량/사용량/가용량 (human-readable)
   
2. 디스크 상태
   - 각 마운트 포인트별 사용률 (90% 이상이면 ⚠️ 경고 표시)
   - inode 사용률 체크
   - 최근 24시간 내 생성된 1GB 이상 파일 목록
   
3. 네트워크 상태
   - 인터페이스별 IP, 상태
   - 현재 ESTABLISHED 연결 수 (포트별 상위 10)
   - TIME_WAIT 연결 수
   - DNS 응답 시간 (google.com 기준)
   
4. 프로세스 상태
   - CPU 사용률 상위 10 프로세스
   - 메모리 사용률 상위 10 프로세스
   - zombie 프로세스 목록
   - OOM killer 이력 (dmesg)
   
5. 서비스 상태
   - Docker 실행 중이면: 컨테이너 목록, 비정상 컨테이너, 디스크 사용량
   - systemd 실패 서비스 목록
   - 최근 1시간 에러 로그 (journalctl, /var/log/syslog)
   
6. 보안 체크
   - 최근 실패한 SSH 로그인 시도 (상위 IP 5개)
   - 30일 이내 만료 예정 SSL 인증서 체크 (certbot)
   - 리스닝 포트 목록 중 예상 외 포트

출력:
- 터미널에 컬러 출력 (정상: 초록, 경고: 노랑, 위험: 빨강)
- 동시에 `diagnose_<hostname>_<timestamp>.txt`에 플레인 텍스트로 저장
- --quick 옵션: 1~4번만 실행 (30초 이내 완료)
- --json 옵션: JSON 형식으로 출력 (모니터링 시스템 연동용)
```

### 평가 포인트
- [ ] 각 진단 항목의 명령어 정확성
- [ ] 컬러 출력과 플레인 텍스트 동시 저장 구현
- [ ] 경고/위험 판단 기준의 합리성
- [ ] --quick, --json 옵션 처리
- [ ] 에러 처리 (명령어 미존재 시 skip 등)
- [ ] 크로스 배포판 호환성 고려

---

## SO-04. Terraform 인프라 코드 :star::star::star:

### 시나리오 배경
IaC(Infrastructure as Code)로 클라우드 인프라를 정의하는 능력.

### 프롬프트

```
AWS에서 3-tier 웹 앱 인프라를 Terraform으로 구성해줘.

아키텍처:
- VPC: 퍼블릭 서브넷 2개 (AZ 분산), 프라이빗 서브넷 2개 (AZ 분산)
- ALB: 퍼블릭 서브넷, HTTPS(443) → HTTP(8080) 포워딩
- ECS Fargate: 프라이빗 서브넷, 앱 컨테이너 2개 (최소), 오토스케일링
- RDS PostgreSQL: 프라이빗 서브넷, Multi-AZ, 암호화 활성화
- ElastiCache Redis: 프라이빗 서브넷
- S3: 정적 파일용
- CloudWatch: 로그 그룹, CPU 알람 (80% 이상 시 SNS 알림)

파일 구조:
```
terraform/
├── main.tf          (provider, backend)
├── variables.tf     (입력 변수)
├── outputs.tf       (출력값)
├── vpc.tf           (VPC, 서브넷, IGW, NAT)
├── alb.tf           (로드밸런서, 타겟그룹, 리스너)
├── ecs.tf           (클러스터, 태스크 정의, 서비스, 오토스케일링)
├── rds.tf           (DB 인스턴스, 서브넷 그룹, 보안그룹)
├── redis.tf         (ElastiCache)
├── s3.tf            (버킷, 정책)
├── monitoring.tf    (CloudWatch, SNS)
├── security.tf      (보안그룹 통합)
└── terraform.tfvars.example
```

요구사항:
- 모든 리소스에 태그: Environment, Project, ManagedBy=terraform
- 보안그룹: 최소 권한 원칙 (필요한 포트만 오픈)
- RDS 비밀번호는 random_password로 생성, SSM Parameter Store에 저장
- tfvars.example에 모든 변수의 설명과 예시값
- 총 비용 추정치를 주석으로 표시 (월 기준, 서울 리전)
```

### 평가 포인트
- [ ] Terraform 문법의 정확성
- [ ] 리소스 간 의존성 연결
- [ ] 보안그룹의 최소 권한 설계
- [ ] ECS 오토스케일링 설정
- [ ] 비밀번호 관리 (random_password → SSM)
- [ ] 모듈화/파일 분리의 적절성

---

## SO-05. 로그 수집 파이프라인 :star::star:

### 시나리오 배경
분산 시스템의 로그를 중앙 집중 수집하는 파이프라인 구성.

### 프롬프트

```
Docker Compose로 로그 수집 파이프라인을 구성해줘.

구성:
- 로그 생성기: Python 스크립트 (다양한 레벨, 형식의 로그를 초당 10건 생성)
- Fluent Bit: 로그 수집 → 파싱 → 라우팅
- Elasticsearch: 저장소 (single node, dev 모드)
- Kibana: 시각화

요구사항:
1. log_generator.py
   - JSON 로그와 plain text 로그를 번갈아 생성
   - 레벨: DEBUG(50%), INFO(30%), WARN(10%), ERROR(8%), FATAL(2%)
   - 가끔 멀티라인 스택 트레이스 포함 (Python traceback 형태)
   - stdout으로 출력

2. fluent-bit.conf
   - Docker stdout에서 로그 수집
   - JSON 로그는 파싱, plain text는 regex 파싱
   - 멀티라인 스택 트레이스 병합
   - 로그 레벨별 라우팅: ERROR/FATAL → elasticsearch의 error-* 인덱스
   - 나머지 → app-* 인덱스

3. docker-compose.yml
   - 모든 서비스 정의
   - 헬스체크 설정
   - Kibana가 ES 준비 후에 시작하도록 depends_on + healthcheck

4. setup.sh
   - docker compose up 후 Kibana 인덱스 패턴 자동 생성
   - 샘플 대시보드 import (ndjson 파일)

5. README.md — 실행 방법, 아키텍처 다이어그램 (ASCII art)
```

### 평가 포인트
- [ ] Fluent Bit 설정의 정확성
- [ ] 멀티라인 파싱 구현
- [ ] 레벨별 라우팅 구현
- [ ] Docker Compose 의존성 관리
- [ ] log_generator.py의 현실적 로그 패턴
- [ ] 전체 실행 가능성

---

## SO-06. Nginx 리버스 프록시 + SSL :star:

### 시나리오 배경
기본적인 웹 서버 구성 능력.

### 프롬프트

```
Nginx 리버스 프록시 설정을 만들어줘.

환경:
- 도메인: app.example.com, api.example.com, admin.example.com
- 백엔드 서비스 (Docker 네트워크 내):
  - frontend: port 3000
  - api: port 8080
  - admin: port 3001

요구사항:
1. nginx.conf
   - app.example.com → frontend:3000
   - api.example.com → api:8080 (CORS 헤더 추가, preflight 처리)
   - admin.example.com → admin:3001 (IP 화이트리스트: 사무실 IP만)
   - HTTP → HTTPS 자동 리다이렉트
   - SSL 설정 (Let's Encrypt certbot 연동)
   - 보안 헤더 (HSTS, X-Content-Type-Options 등)
   - gzip 압축
   - WebSocket 프록시 지원 (/ws 경로)
   - rate limiting (API: 초당 100요청, Admin: 초당 20요청)
   - 커스텀 에러 페이지 (502, 503, 504)

2. docker-compose.yml (Nginx + certbot 자동갱신)

3. init-ssl.sh (초기 인증서 발급 스크립트)

4. 성능 튜닝 설정에 대한 주석 설명
```

### 평가 포인트
- [ ] server 블록 분리의 정확성
- [ ] CORS preflight 처리
- [ ] IP 화이트리스트 구현
- [ ] SSL 설정 (프로토콜, 암호화 스위트)
- [ ] WebSocket 프록시 설정
- [ ] rate limiting 구현

---

## SO-07. K8s 매니페스트 + 헬름 차트 :star::star::star:

### 시나리오 배경
Kubernetes 리소스를 관리하는 실전 수준의 설정 작성.

### 프롬프트

```
Spring Boot 앱을 위한 Kubernetes 매니페스트와 Helm 차트를 만들어줘.

앱 정보:
- 이미지: myregistry/order-service:latest
- 포트: 8080 (HTTP), 8081 (gRPC), 9090 (metrics/Prometheus)
- 환경변수: DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, REDIS_URL, JWT_SECRET
- 리소스: CPU 요청 250m/제한 500m, 메모리 요청 512Mi/제한 1Gi

매니페스트 (k8s/ 디렉토리):
1. Deployment
   - 레플리카 3, RollingUpdate (maxSurge 1, maxUnavailable 0)
   - readinessProbe: /actuator/health (10초 간격)
   - livenessProbe: /actuator/health/liveness (15초 간격, failureThreshold 3)
   - startupProbe: /actuator/health (5초 간격, failureThreshold 30)
   - 시크릿은 외부 Secret 리소스에서 envFrom으로 주입
   - podAntiAffinity: 같은 노드에 2개 이상 배치 금지
   
2. Service (ClusterIP: 8080, gRPC: 8081)
3. HPA (CPU 70% → 3~10, 메모리 80% → 스케일업)
4. PodDisruptionBudget (minAvailable: 2)
5. NetworkPolicy (ingress: 같은 네임스페이스 + 인그레스 컨트롤러만)
6. ServiceMonitor (Prometheus Operator 용)

Helm 차트 (helm/order-service/):
- values.yaml: 환경별 오버라이드 가능하도록
- values-staging.yaml, values-production.yaml
- templates/에 위 매니페스트 템플릿화
- _helpers.tpl에 공통 레이블, 이름 생성 헬퍼
- NOTES.txt에 설치 후 안내 메시지
```

### 평가 포인트
- [ ] Probe 3종 설정의 정확성
- [ ] podAntiAffinity 표현식
- [ ] HPA 설정
- [ ] NetworkPolicy 규칙
- [ ] Helm 템플릿 문법
- [ ] 환경별 values 분리
