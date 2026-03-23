import { Kafka, logLevel } from 'kafkajs';
import crypto from 'crypto';

const broker = process.env.KAFKA_BROKER ?? 'localhost:9092';
const topic = process.env.KAFKA_TOPIC_SCORE_EVENTS ?? 'score-events';

function parseCountArg(): number {
  const idx = process.argv.findIndex((a) => a === '--count');
  if (idx === -1) return 100;
  const maybe = process.argv[idx + 1];
  const num = maybe ? Number(maybe) : NaN;
  return Number.isFinite(num) && num > 0 ? Math.floor(num) : 100;
}

async function main() {
  const count = parseCountArg();

  const kafka = new Kafka({
    clientId: 'live-grid-score-producer',
    brokers: [broker],
    logLevel: logLevel.WARN,
  });

  const producer = kafka.producer();
  await producer.connect();

  const now = Date.now();

  for (let i = 0; i < count; i++) {
    const userId = `usr_${String(Math.floor(Math.random() * 10000)).padStart(
      4,
      '0',
    )}`;
    const username = `Player${Math.floor(Math.random() * 100000)}`;
    const score = Math.floor(Math.random() * 10000);

    const event = {
      eventId: crypto.randomUUID(),
      userId,
      username,
      score,
      timestamp: new Date(now - Math.floor(Math.random() * 60_000)).toISOString(),
    };

    await producer.send({
      topic,
      messages: [
        {
          key: userId,
          value: JSON.stringify(event),
        },
      ],
    });
  }

  await producer.disconnect();
  console.log(`Published ${count} score events to "${topic}"`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

