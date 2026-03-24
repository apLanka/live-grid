import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ScoreEventDto } from '../../common/dto/score-event.dto';
import { KAFKA_TOPIC_SCORE_EVENTS } from './kafka.constants';
import { KafkaDlqProducerService } from './kafka-dlq-producer.service';
import { LeaderboardService } from '../leaderboard/leaderboard.service';
import { LeaderboardFanoutService } from '../websocket/leaderboard-fanout.service';
import { AuditService } from '../audit/audit.service';
import { MetricsService } from '../metrics/metrics.service';

function unwrapKafkaPayload(payload: unknown): unknown {
  if (payload && typeof payload === 'object' && 'value' in payload) {
    return (payload as Record<string, unknown>).value;
  }
  return payload;
}

function tryParseJson(value: unknown): { ok: true; json: unknown } | { ok: false; error: string } {
  if (value == null) {
    return { ok: false, error: 'Payload was null/undefined' };
  }

  let asString: string | null = null;
  if (Buffer.isBuffer(value)) {
    asString = value.toString('utf8');
  } else if (typeof value === 'string') {
    asString = value;
  } else if (typeof value === 'object') {
    return { ok: true, json: value };
  }

  if (!asString) {
    return { ok: false, error: `Unsupported payload type: ${typeof value}` };
  }

  try {
    return { ok: true, json: JSON.parse(asString) };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Invalid JSON';
    return { ok: false, error: message };
  }
}

@Controller()
export class ScoreEventsConsumerController {
  private readonly logger = new Logger(ScoreEventsConsumerController.name);
  private onValidMessageCallback?: (event: ScoreEventDto) => void;

  constructor(
    private readonly dlqProducer: KafkaDlqProducerService,
    private readonly leaderboardService: LeaderboardService,
    private readonly leaderboardFanoutService: LeaderboardFanoutService,
    private readonly auditService: AuditService,
    private readonly metricsService: MetricsService,
  ) {}

  // Local-only test hook (used by the Phase 1 Kafka→consumer integration test).
  setOnValidMessageCallback(callback: (event: ScoreEventDto) => void) {
    this.onValidMessageCallback = callback;
  }

  @MessagePattern(KAFKA_TOPIC_SCORE_EVENTS)
  async handleScoreEvent(@Payload() payload: unknown): Promise<void> {
    const unwrapped = unwrapKafkaPayload(payload);
    const parsed = tryParseJson(unwrapped);

    if (!parsed.ok) {
      const rawPayload = Buffer.isBuffer(unwrapped) ? unwrapped.toString('utf8') : unwrapped;

      try {
        await this.dlqProducer.publishInvalidScoreEvent({
          errorMessages: [parsed.error],
          rawPayload,
          receivedAt: new Date().toISOString(),
        });
      } catch (err) {
        this.logger.error(
          `Failed to publish invalid JSON payload to DLQ: ${
            err instanceof Error ? err.message : String(err)
          }`,
        );
      }

      this.logger.warn(
        `Received invalid JSON on topic "${KAFKA_TOPIC_SCORE_EVENTS}": ${parsed.error}`,
      );
      return;
    }

    const dto = plainToInstance(ScoreEventDto, parsed.json);
    const validationErrors = await validate(dto, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });

    if (validationErrors.length > 0) {
      const messages = validationErrors.flatMap((e) =>
        e.constraints ? Object.values(e.constraints) : [],
      );

      try {
        await this.dlqProducer.publishInvalidScoreEvent({
          errorMessages: messages,
          rawPayload: parsed.json,
          receivedAt: new Date().toISOString(),
        });
      } catch (err) {
        this.logger.error(
          `Failed to publish invalid score event to DLQ: ${
            err instanceof Error ? err.message : String(err)
          }`,
        );
      }

      // Malformed events are routed to DLQ and must not be processed further.
      this.logger.warn(
        `Rejected score event on "${KAFKA_TOPIC_SCORE_EVENTS}" due to validation errors: ${messages.join(
          '; ',
        )}`,
      );
      return;
    }

    // 6.2 Phase 6 requirement: track Kafka consumer lag
    if (dto.timestamp) {
      const eventTime = new Date(dto.timestamp).getTime();
      const now = Date.now();
      const lagSeconds = (now - eventTime) / 1000;
      MetricsService.kafkaConsumerLag.observe(
        { topic: KAFKA_TOPIC_SCORE_EVENTS, partition: '0' },
        lagSeconds,
      );
    }

    // 2.x Phase 2 requirement: update Redis leaderboard before signalling downstream.
    await this.leaderboardService.applyScoreEvent(dto);

    // 4.3 Phase 4 requirement: persist every valid score event to PostgreSQL.
    await this.auditService.insertScoreEvent(dto);

    // 3.3 Phase 3 requirement: immediately broadcast the refreshed top-N.
    await this.leaderboardFanoutService.broadcastLeaderboardUpdate();

    // 6.2 Phase 6 requirement: track processed events
    MetricsService.scoreEventsProcessed.inc({ status: 'success' });

    // 1.4 Phase 1 requirement: log received messages.
    this.logger.log(`Received valid score event (${dto.eventId}) on "${KAFKA_TOPIC_SCORE_EVENTS}"`);

    this.onValidMessageCallback?.(dto);
  }
}
