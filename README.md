# 언리얼 엔진 5.4 + WebSocket/HTTP + Node.js 서버 연동 프로젝트

## 🎯 프로젝트 개요
언리얼 엔진에서 데이터를 WebSocket 또는 HTTP POST 방식으로 전송하고, 웹브라우저 대시보드에서 실시간으로 확인할 수 있는 시스템입니다.

## 📁 프로젝트 구조
```
websocket_sogwangdan25/
├── server.js              # Node.js 서버 (HTTP + WebSocket)
├── package.json            # Node.js 의존성 정의
├── package-lock.json       # 정확한 의존성 버전 고정
├── public/
│   └── index.html         # 실시간 메시지 대시보드
├── client.html            # 간단한 WebSocket 테스트 클라이언트
├── README.md              # 이 문서
└── node_modules/          # npm 의존성 패키지 (자동 생성)
```

## 🚀 서버 실행 방법
```bash
npm install
node server.js
```

서버가 실행되면:
- **HTTP 서버**: `http://localhost:3000` (포트 3000)
- **WebSocket 서버**: `ws://localhost:8080` (포트 8080)

## 🌐 API 엔드포인트

### 1. HTTP POST /api/message (VaRest 방식)
언리얼 엔진에서 HTTP POST로 데이터 전송
```json
{
  "a1": "Answer01 값",
  "a2": "Answer02 값", 
  "a3": "Answer03 값"
}
```
**응답**: 성공 메시지와 함께 모든 WebSocket 클라이언트에게 브로드캐스트

### 2. HTTP GET /api/message
마지막으로 받은 POST 데이터를 JSON으로 반환 (테스트용)

### 3. WebSocket ws://localhost:8080
언리얼 엔진에서 직접 WebSocket 연결하여 실시간 데이터 전송

## 📊 실시간 대시보드

### 접속 방법
브라우저에서 `http://localhost:3000` 접속

### 기능
- ✅ 실시간 메시지 수신 및 표시
- ✅ JSON 데이터를 테이블 형식으로 표시
- ✅ 클라이언트별 색상 구분 (4가지 색상)
- ✅ 메시지 출처 구분 (`source` 필드)
- ✅ 메시지 전송 기능

### 메시지 출처 구분
대시보드에서 메시지의 `source` 필드로 출처를 확인할 수 있습니다:
- `unreal-http`: HTTP POST (VaRest) 방식으로 전송된 메시지
- `unreal-websocket`: WebSocket으로 직접 전송된 메시지
- `client`: 브라우저 등 다른 클라이언트에서 전송된 메시지

## 🔧 언리얼 엔진 설정

### 방법 1: HTTP POST (VaRest 플러그인 사용)

#### VaRest 플러그인 설치
1. Edit > Project Settings > Plugins
2. "VaRest" 검색 후 활성화
3. 에디터 재시작

#### 블루프린트 구성
1. **VaRest Request JSON** 노드 생성
2. **URL**: `http://localhost:3000/api/message`
3. **Method**: POST
4. **Request Body**: JSON 문자열
   ```json
   {
     "a1": "Answer01 변수",
     "a2": "Answer02 변수",
     "a3": "Answer03 변수"
   }
   ```

### 방법 2: WebSocket 직접 연결 (ObjectDeliverer 플러그인 사용)

#### ObjectDeliverer 플러그인 설치
1. Edit > Project Settings > Plugins
2. "ObjectDeliverer" 검색 후 활성화
3. 에디터 재시작

#### 블루프린트 구성
1. **ObjectDeliverer** 노드를 사용하여 WebSocket 연결
2. **URL**: `ws://localhost:8080`
3. 연결 후 JSON 형식으로 메시지 전송

**메시지 형식** (예시):
```json
{
  "a1": "Answer01 값",
  "a2": "Answer02 값",
  "a3": "Answer03 값"
}
```

**참고사항**:
- WebSocket은 **어떤 JSON 구조든** 받을 수 있습니다 (위 예시는 HTTP POST와 동일한 형식)
- 서버는 받은 JSON 데이터를 그대로 전달하며, `clientId`, `source`, `timestamp` 필드를 자동으로 추가합니다
- `source` 필드를 명시적으로 설정하지 않으면 자동으로 `unreal-websocket`으로 설정됩니다

## 📦 의존성

- `ws`: ^8.18.3 - WebSocket 서버
- `express`: ^4.18.2 - HTTP 서버 및 정적 파일 서빙
- `cors`: ^2.8.5 - CORS 설정

## 🎮 사용법

1. **서버 실행**: `node server.js`
2. **대시보드 접속**: 브라우저에서 `http://localhost:3000` 접속
3. **언리얼 엔진에서 데이터 전송**:
   - HTTP POST 방식: VaRest 플러그인 사용
   - WebSocket 방식: ObjectDeliverer 플러그인으로 직접 연결
4. **대시보드에서 실시간 확인**: 모든 메시지가 자동으로 표시됩니다

## 📝 참고사항

- HTTP POST와 WebSocket 두 방식 모두 동일한 WebSocket 브로드캐스트를 통해 대시보드에 표시됩니다
- 서버는 모든 연결된 클라이언트에게 메시지를 브로드캐스트합니다
- 메시지에 타임스탬프가 자동으로 추가됩니다

