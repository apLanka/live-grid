/* eslint-disable no-console */

const { io } = require('socket.io-client');

async function main() {
  const apiUrl = process.env.API_URL ?? 'http://localhost:3000';

  const userId = `usr_ws_${Math.random().toString(16).slice(2, 10)}`;
  const username = 'WebsocketSmokePlayer';
  const score = Number(process.env.SCORE ?? 9999);

  const socket = io(`${apiUrl}/leaderboard`, {
    transports: ['websocket'],
    reconnection: false,
    timeout: 10_000,
  });

  const updatePromise = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Timed out waiting for leaderboard:update'));
    }, 30_000);

    socket.on('leaderboard:update', (entries) => {
      clearTimeout(timeout);
      resolve(entries);
    });

    socket.on('connect_error', (err) => {
      clearTimeout(timeout);
      reject(err instanceof Error ? err : new Error(String(err)));
    });
  });

  socket.on('connect', async () => {
    console.log('WS connected:', socket.id);
    socket.emit('leaderboard:subscribe');

    const res = await fetch(`${apiUrl}/scores`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ userId, username, score }),
    });

    const json = await res.json();
    console.log('POST /scores ->', json);
  });

  const entries = await updatePromise;
  const top = Array.isArray(entries) ? entries.slice(0, 5) : [];
  console.log('Received leaderboard:update (top 5):', top);

  socket.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

