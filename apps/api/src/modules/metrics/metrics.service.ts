import { Injectable } from '@nestjs/common';
import * as client from 'prom-client';

@Injectable()
export class MetricsService {
  static readonly NAMESPACE = 'livegrid';

  static readonly kafkaConsumerLag = new client.Histogram({
    name: `${MetricsService.NAMESPACE}_kafka_consumer_lag_seconds`,
    help: 'Time lag between score event creation and processing',
    labelNames: ['topic', 'partition'],
    buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
    registers: [client.register],
  });

  static readonly fanoutLatency = new client.Histogram({
    name: `${MetricsService.NAMESPACE}_fanout_latency_ms`,
    help: 'Time from Redis write to WebSocket broadcast completion',
    labelNames: ['client_count'],
    buckets: [1, 5, 10, 25, 50, 100, 250, 500, 1000],
    registers: [client.register],
  });

  static readonly websocketConnections = new client.Gauge({
    name: `${MetricsService.NAMESPACE}_websocket_connections_active`,
    help: 'Number of active WebSocket connections',
    registers: [client.register],
  });

  static readonly redisOpDuration = new client.Histogram({
    name: `${MetricsService.NAMESPACE}_redis_op_duration_ms`,
    help: 'Duration of Redis operations',
    labelNames: ['operation'],
    buckets: [0.1, 0.5, 1, 5, 10, 25, 50, 100, 250],
    registers: [client.register],
  });

  static readonly httpRequestsTotal = new client.Counter({
    name: `${MetricsService.NAMESPACE}_http_requests_total`,
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'path', 'status'],
    registers: [client.register],
  });

  static readonly httpRequestDuration = new client.Histogram({
    name: `${MetricsService.NAMESPACE}_http_request_duration_ms`,
    help: 'Duration of HTTP requests',
    labelNames: ['method', 'path'],
    buckets: [5, 10, 25, 50, 100, 250, 500, 1000],
    registers: [client.register],
  });

  static readonly scoreEventsProcessed = new client.Counter({
    name: `${MetricsService.NAMESPACE}_score_events_processed_total`,
    help: 'Total number of score events processed',
    labelNames: ['status'],
    registers: [client.register],
  });

  constructor() {
    client.register.setDefaultLabels({ app: 'livegrid-api' });
  }

  getMetrics(): Promise<string> {
    return client.register.metrics();
  }

  getContentType(): string {
    return client.register.contentType;
  }
}

