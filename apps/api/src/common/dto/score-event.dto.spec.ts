import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ScoreEventDto } from './score-event.dto';

async function validateScoreEvent(input: unknown) {
  const dto = plainToInstance(ScoreEventDto, input);
  return validate(dto, { whitelist: true, forbidNonWhitelisted: true });
}

describe('ScoreEventDto', () => {
  it('accepts a valid score event', async () => {
    const errors = await validateScoreEvent({
      eventId: '3f2a1b7c-9e84-4d2f-a1b3-0c9f8e7d6a5b',
      userId: 'usr_abc',
      username: 'PlayerOne',
      score: 9850,
      timestamp: '2026-03-23T02:47:12Z',
    });

    expect(errors).toHaveLength(0);
  });

  it('rejects missing userId', async () => {
    const errors = await validateScoreEvent({
      eventId: '3f2a1b7c-9e84-4d2f-a1b3-0c9f8e7d6a5b',
      username: 'PlayerOne',
      score: 10,
      timestamp: '2026-03-23T02:47:12Z',
    });

    const messages = errors.flatMap((e) => (e.constraints ? Object.values(e.constraints) : []));
    expect(messages.join(' ')).toMatch(/userId/i);
  });

  it('rejects negative score', async () => {
    const errors = await validateScoreEvent({
      eventId: '3f2a1b7c-9e84-4d2f-a1b3-0c9f8e7d6a5b',
      userId: 'usr_abc',
      username: 'PlayerOne',
      score: -1,
      timestamp: '2026-03-23T02:47:12Z',
    });

    const messages = errors.flatMap((e) => (e.constraints ? Object.values(e.constraints) : []));
    expect(messages.join(' ')).toMatch(/score/i);
  });

  it('rejects non-UUID eventId', async () => {
    const errors = await validateScoreEvent({
      eventId: 'not-a-uuid',
      userId: 'usr_abc',
      username: 'PlayerOne',
      score: 10,
      timestamp: '2026-03-23T02:47:12Z',
    });

    const messages = errors.flatMap((e) => (e.constraints ? Object.values(e.constraints) : []));
    expect(messages.join(' ')).toMatch(/uuid/i);
  });

  it('rejects invalid ISO timestamp', async () => {
    const errors = await validateScoreEvent({
      eventId: '3f2a1b7c-9e84-4d2f-a1b3-0c9f8e7d6a5b',
      userId: 'usr_abc',
      username: 'PlayerOne',
      score: 10,
      timestamp: 'not-a-date',
    });

    const messages = errors.flatMap((e) => (e.constraints ? Object.values(e.constraints) : []));
    expect(messages.join(' ')).toMatch(/iso8601|timestamp/i);
  });
});
