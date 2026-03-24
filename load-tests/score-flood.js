import http from 'k6/http';
import ws from 'k6/ws';
import { check, sleep } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

const httpSuccessRate = new Rate('http_post_success');
const httpLatency = new Trend('http_post_latency');
const kafkaLag = new Trend('kafka_consumer_lag');
const scoreEventsSent = new Counter('score_events_sent');

const API_URL = __ENV.API_URL || 'http://localhost:3000';
const WS_URL = __ENV.WS_URL || 'ws://localhost:3000/leaderboard';

export const options = {
  scenarios: {
    score_flood: {
      executor: 'ramping-arrival-rate',
      startRate: 0,
      timeUnit: '1s',
      preAllocatedVUs: 50,
      maxVUs: 200,
      stages: [
        { duration: '1m', target: 100 },
        { duration: '2m', target: 1000 },
        { duration: '2m', target: 1000 },
        { duration: '1m', target: 0 },
      ],
    },
  },
  thresholds: {
    http_post_success: ['rate>0.99'],
    http_post_latency: ['p(99)<100'],
  },
};

function generateEventId() {
  return `loadtest_${Date.now()}_${__VU}_${Math.random().toString(36).substring(7)}`;
}

function generateUserId() {
  return `loadtest_user_${Math.floor(Math.random() * 10000)}`;
}

function generateUsername() {
  return `LoadUser${Math.floor(Math.random() * 10000)}`;
}

export default function () {
  const payload = JSON.stringify({
    eventId: generateEventId(),
    userId: generateUserId(),
    username: generateUsername(),
    score: Math.floor(Math.random() * 10000),
    timestamp: new Date().toISOString(),
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const startTime = Date.now();
  const response = http.post(`${API_URL}/api/scores`, payload, params);
  const latency = Date.now() - startTime;

  httpLatency.add(latency);

  const success = check(response, {
    'status is 202 or 200': (r) => r.status === 202 || r.status === 200,
    'response has eventId': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body && body.eventId;
      } catch (e) {
        return false;
      }
    },
  });

  httpSuccessRate.add(success ? 1 : 0);

  if (success) {
    scoreEventsSent.add(1);
  }

  sleep(0.1);
}

let wsConnected = false;
let lastLeaderboardUpdate = 0;

export function setup() {
  const url = `${WS_URL}?userId=monitoring_client&username=Monitor`;

  ws.connect(url, {}, function (socket) {
    socket.on('open', () => {
      wsConnected = true;
      socket.send(JSON.stringify({ event: 'subscribe' }));
    });

    socket.on('message', (data) => {
      try {
        const msg = JSON.parse(data);
        if (msg.type === 'leaderboard:update') {
          lastLeaderboardUpdate = Date.now();
        }
      } catch (e) {}
    });

    socket.on('close', () => {
      wsConnected = false;
    });
  });

  sleep(5);

  return { wsConnected, startTime: Date.now() };
}

export function handleSummary(data) {
  return {
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
    'load-tests/results/score-flood-summary.json': JSON.stringify(data, null, 2),
  };
}

function textSummary(data, opts) {
  const indent = opts.indent || '';
  let output = `${indent}Score Flood Test Results\n`;
  output += `${indent}======================\n\n`;

  if (data.metrics.http_post_success) {
    const rate = (data.metrics.http_post_success.values.rate * 100).toFixed(2);
    output += `${indent}HTTP POST Success Rate: ${rate}%\n`;
  }

  if (data.metrics.http_post_latency) {
    output += `\n${indent}HTTP POST Latency:\n`;
    output += `${indent}  p(50): ${data.metrics.http_post_latency.values['p(50)']?.toFixed(2)}ms\n`;
    output += `${indent}  p(95): ${data.metrics.http_post_latency.values['p(95)']?.toFixed(2)}ms\n`;
    output += `${indent}  p(99): ${data.metrics.http_post_latency.values['p(99)']?.toFixed(2)}ms\n`;
  }

  if (data.metrics.score_events_sent) {
    output += `\n${indent}Score Events Sent: ${data.metrics.score_events_sent.values.count}\n`;
  }

  return output;
}
