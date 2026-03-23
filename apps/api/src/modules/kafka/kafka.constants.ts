export const KAFKA_BROKER = process.env.KAFKA_BROKER?.trim() ?? 'localhost:9092';

export const KAFKA_GROUP_ID = process.env.KAFKA_GROUP_ID?.trim() ?? 'live-grid-consumer';

export const KAFKA_TOPIC_SCORE_EVENTS =
  process.env.KAFKA_TOPIC_SCORE_EVENTS?.trim() ?? 'score-events';

export const KAFKA_TOPIC_DLQ = process.env.KAFKA_TOPIC_DLQ?.trim() ?? 'score-events-dlq';
