import ws from 'k6/ws';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const connectionSuccessRate = new Rate('ws_connection_success');
const messageLatency = new Trend('ws_message_latency');

export const options = {
  scenarios: {
    websocket_ramp: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '5m', target: 10000 },
        { duration: '5m', target: 10000 },
        { duration: '2m', target: 0 },
      ],
      gracefulRampDown: '30s',
    },
  },
  thresholds: {
    ws_connection_success: ['rate>0.999'],
    ws_message_latency: ['p(99)<50'],
  },
};

const WS_URL = __ENV.WS_URL || 'ws://localhost:3000/leaderboard';
const API_URL = __ENV.API_URL || 'http://localhost:3000';

function generateUserId(index) {
  return `loadtest_user_${index}`;
}

function generateUsername(index) {
  return `LoadTestUser${index}`;
}

export default function () {
  const vuId = __VU;
  const userId = generateUserId(vuId);

  const url = `${WS_URL}?userId=${userId}&username=${encodeURIComponent(generateUsername(vuId))}`;

  let messageCount = 0;
  let lastMessageTime = 0;

  const response = ws.connect(url, {}, function (socket) {
    socket.on('open', () => {
      connectionSuccessRate.add(1);
      socket.send(JSON.stringify({ event: 'subscribe' }));
    });

    socket.on('message', (data) => {
      const now = Date.now();
      if (lastMessageTime > 0) {
        const latency = now - lastMessageTime;
        messageLatency.add(latency);
      }
      lastMessageTime = now;
      messageCount++;
    });

    socket.on('error', (e) => {
      if (e && e.message && e.message.includes('400')) {
        connectionSuccessRate.add(0);
      }
    });

    socket.on('close', () => {
      check(messageCount, {
        'received at least one message': (count) => count > 0,
      });
    });
  });

  sleep(1);

  if (response && response.error) {
    connectionSuccessRate.add(0);
  }
}

export function handleSummary(data) {
  return {
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
    'load-tests/results/websocket-ramp-summary.json': JSON.stringify(data, null, 2),
  };
}

function textSummary(data, opts) {
  const indent = opts.indent || '';
  let output = `${indent}WebSocket Load Test Results\n`;
  output += `${indent}=============================\n\n`;

  if (data.metrics.ws_connection_success) {
    const rate = (data.metrics.ws_connection_success.values.rate * 100).toFixed(2);
    output += `${indent}Connection Success Rate: ${rate}%\n`;
  }

  if (data.metrics.ws_message_latency) {
    output += `\n${indent}Message Latency:\n`;
    output += `${indent}  p(50): ${data.metrics.ws_message_latency.values['p(50)']?.toFixed(2)}ms\n`;
    output += `${indent}  p(95): ${data.metrics.ws_message_latency.values['p(95)']?.toFixed(2)}ms\n`;
    output += `${indent}  p(99): ${data.metrics.ws_message_latency.values['p(99)']?.toFixed(2)}ms\n`;
  }

  return output;
}
