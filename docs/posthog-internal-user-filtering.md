# PostHog 내부 사용자 필터링 가이드

## 개요
내부 사용자(직원, 개발자, 테스터)의 데이터를 실제 고객 데이터와 분리하여 정확한 분석을 수행합니다.

## 구현된 필터링 방법

### 1. 이메일 도메인 기반 필터링
- `gentooai.com`, `waddlelab.com` 등 내부 도메인 자동 감지
- 개별 이메일도 별도 지정 가능

### 2. 환경변수 제어
```bash
# .env 파일에서 설정
VITE_TRACK_INTERNAL_USERS=false  # 내부 사용자 트래킹 비활성화
VITE_TRACK_INTERNAL_USERS=true   # 내부 사용자 트래킹 활성화
```

### 3. 강제 트래킹 옵션
```javascript
// 특정 이벤트는 내부 사용자도 트래킹하고 싶을 때
trackEvent(TRACKING_EVENTS.USER_LOGIN, {
  forceTrack: true,  // 내부 사용자도 트래킹
  login_method: 'email'
});
```

## PostHog 대시보드 필터링

### 1. 이벤트 필터
```
Properties > is_internal_user > equals > false
```

### 2. 사용자 필터
```
Properties > user_role > equals > customer
```

### 3. 이메일 도메인 제외
```
Properties > user_email > not contains > gentooai.com
```

## 권장 분석 설정

### 1. 기본 필터 설정
모든 인사이트에 다음 필터를 기본 적용:
- `is_internal_user = false`
- `user_role = customer`

### 2. 퍼널 분석
```
Step 1: user_login (is_internal_user = false)
Step 2: guideline_created (is_internal_user = false)
Step 3: widget_deployed (is_internal_user = false)
```

### 3. 코호트 분석
```
Cohort: New Users (is_internal_user = false)
Event: user_login
```

## 내부 사용자 전용 분석

### 1. 내부 사용자 행동 분석
```
Properties > is_internal_user > equals > true
```

### 2. QA/테스트 데이터 분석
```
Properties > user_email > contains > test
```

## 모니터링 및 알림

### 1. 내부 사용자 비율 모니터링
- 전체 사용자 중 내부 사용자 비율이 5% 이상이면 알림
- 비정상적으로 높은 내부 사용자 활동 감지

### 2. 데이터 품질 체크
- 내부 사용자 이벤트가 주요 지표에 미치는 영향 모니터링
- 정기적인 데이터 정제 작업

## 추가 고려사항

### 1. IP 기반 필터링 (선택사항)
```javascript
// 회사 IP 대역에서 접속하는 사용자 필터링
const COMPANY_IPS = ['192.168.1.0/24', '10.0.0.0/8'];
```

### 2. 사용자 에이전트 필터링
```javascript
// 특정 브라우저나 디바이스에서 접속하는 내부 사용자 필터링
const INTERNAL_USER_AGENTS = ['Postman', 'curl', 'internal-test'];
```

### 3. 세션 기반 필터링
```javascript
// 특정 세션 ID나 토큰으로 내부 사용자 식별
const INTERNAL_SESSION_IDS = ['internal-session-123'];
```

## 트러블슈팅

### 1. 내부 사용자가 여전히 트래킹되는 경우
- 이메일 도메인 목록 확인
- 환경변수 설정 확인
- 브라우저 캐시 클리어

### 2. 필터링이 너무 엄격한 경우
- `forceTrack: true` 옵션 사용
- 환경변수를 `true`로 설정
- 개별 이벤트에 대한 예외 처리 추가 