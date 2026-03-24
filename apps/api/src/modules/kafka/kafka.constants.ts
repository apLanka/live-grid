export const KAFKA_BROKER = process.env.KAFKA_BROKER?.trim() ?? 'localhost:9092';

export const KAFKA_GROUP_ID = process.env.KAFKA_GROUP_ID?.trim() ?? 'live-grid-consumer';

export const KAFKA_TOPIC_SCORE_EVENTS =
  process.env.KAFKA_TOPIC_SCORE_EVENTS?.trim() ?? 'score-events';

export const KAFKA_TOPIC_DLQ = process.env.KAFKA_TOPIC_DLQ?.trim() ?? 'score-events-dlq';

export const KAFKA_CONSUMER_CONCURRENCY = parseInt(
  process.env.KAFKA_CONSUMER_CONCURRENCY ?? '1',
  10,
);

export const KAFKA_SESSION_TIMEOUT = parseInt(process.env.KAFKA_SESSION_TIMEOUT ?? '30000', 10);

export const KAFKA_HEARTBEAT_INTERVAL = parseInt(
  process.env.KAFKA_HEARTBEAT_INTERVAL ?? '3000',
  10,
);
