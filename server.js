// server.js
const WebSocket = require('ws');
const http = require('http');
const express = require('express');
const cors = require('cors');

// Express 서버 설정
const app = express();
const server = http.createServer(app);

// CORS 설정 (언리얼 엔진에서 접근 가능하도록)
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json()); // JSON 파싱 미들웨어
app.use(express.static('public'));

// 마지막으로 받은 POST 데이터를 저장할 변수
let lastReceivedData = null;

// GET 요청 테스트용 엔드포인트 (브라우저 테스트용)
app.get('/api/message', (req, res) => {
  if (lastReceivedData) {
    res.json({
      message: "마지막으로 언리얼에서 받은 데이터입니다!",
      method: "GET",
      timestamp: new Date().toISOString(),
      lastPostData: lastReceivedData,
      note: "언리얼에서 POST 요청을 보내면 여기에 데이터가 표시됩니다."
    });
  } else {
    res.json({
      message: "아직 언리얼에서 POST 데이터가 수신되지 않았습니다.",
      method: "GET", 
      timestamp: new Date().toISOString(),
      note: "언리얼에서 POST 요청을 보내면 여기에 데이터가 표시됩니다."
    });
  }
});

// HTTP API 엔드포인트 (언리얼에서 사용)
app.post('/api/message', (req, res) => {
  console.log('=== POST 요청 받음 ===');
  console.log('Raw request body:', req.body);
  console.log('Request headers:', req.headers);
  
  // 언리얼에서 받은 데이터를 저장 (웹브라우저에서 볼 수 있도록)
  lastReceivedData = req.body;
  
  // 언리얼에서 보낸 실제 필드명으로 파싱
  const { a1, a2, a3 } = req.body;
  
  console.log('언리얼에서 받은 데이터:');
  console.log('- a1 (Answer01):', a1 || 'undefined');
  console.log('- a2 (Answer02):', a2 || 'undefined');
  console.log('- a3 (Answer03):', a3 || 'undefined');
  
  // 언리얼에서 받은 데이터를 WebSocket 클라이언트들에게 브로드캐스트
  const broadcastData = {
    source: 'unreal-http',  // HTTP POST 방식으로 언리얼에서 전송
    timestamp: new Date().toISOString(),
    ...req.body
  };
  
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(broadcastData));
    }
  });
  
  // 성공 응답 반환 (언리얼에서 기대하는 형식)
  res.json({
    success: true,
    message: '데이터를 성공적으로 받았습니다.',
    receivedData: {
      a1: a1 || '',
      a2: a2 || '',
      a3: a3 || ''
    }
  });
});

// WebSocket 서버를 8080 포트에서 따로 실행
const wss = new WebSocket.Server({ port: 8080 });

let clientIdCounter = 1;

wss.on('connection', (ws) => {
  // 고유 ID 부여
  ws.clientId = clientIdCounter++;
  console.log(`WebSocket 클라이언트 #${ws.clientId} 연결됨`);

  // 연결된 클라이언트에게 자신의 ID를 알려줌
  ws.send(JSON.stringify({ system: true, clientId: ws.clientId }));

  ws.on('message', (message) => {
    try {
      // 메시지를 JSON으로 파싱 시도
      const data = JSON.parse(message.toString());
      console.log(`클라이언트 #${ws.clientId} 메시지 (JSON):`, data);
      
      // 언리얼에서 보낸 메시지인지 확인
      // 언리얼에서 source 필드를 명시적으로 보내지 않으면 'unreal-websocket'으로 설정
      // 브라우저 등 다른 클라이언트는 'client'로 설정
      const broadcastData = {
        clientId: ws.clientId,
        source: data.source || 'unreal-websocket',  // WebSocket 방식으로 언리얼에서 전송
        timestamp: new Date().toISOString(),
        ...data
      };
      
      // 모든 연결된 클라이언트에게 브로드캐스트 (보낸 사람 제외하고 싶으면 조건 추가 가능)
      wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(broadcastData));
        }
      });
    } catch (error) {
      // JSON 파싱 실패 시 일반 텍스트로 처리
      console.log(`클라이언트 #${ws.clientId} 메시지 (텍스트): ${message.toString()}`);
      
      // 모든 연결된 클라이언트에게 브로드캐스트
      wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify({
            clientId: ws.clientId,
            source: 'client',
            timestamp: new Date().toISOString(),
            message: message.toString()
          }));
        }
      });
    }
  });

  ws.on('close', () => {
    console.log(`WebSocket 클라이언트 #${ws.clientId} 연결 종료`);
  });
});

// 서버 실행 (포트 3000에서 HTTP)
server.listen(3000, () => {
  console.log('HTTP 서버 running on http://localhost:3000');
  console.log('WebSocket 서버 running on ws://localhost:8080');
});
