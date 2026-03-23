import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { ScoreEventDto } from '../../common/dto/score-event.dto';
import { ScoreEventEntity } from './entities/score-event.entity';
import { AuditService } from './audit.service';

describe('AuditService', () => {
  const mockRepo = {
    insert: jest.fn(),
    findAndCount: jest.fn(),
  } as unknown as Repository<ScoreEventEntity>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('insertScoreEvent should write a score event to repository', async () => {
    (mockRepo.insert as jest.Mock).mockResolvedValue({});

    const moduleRef = await Test.createTestingModule({
      providers: [
        AuditService,
        { provide: getRepositoryToken(ScoreEventEntity), useValue: mockRepo },
      ],
    }).compile();

    const service = moduleRef.get(AuditService);

    const event: ScoreEventDto = {
      eventId: '3f2a1b7c-9e84-4d2f-a1b3-0c9f8e7d6a5b',
      userId: 'usr_abc',
      username: 'PlayerOne',
      score: 123,
      timestamp: '2026-03-23T02:47:12Z',
    };

    await service.insertScoreEvent(event);

    expect(mockRepo.insert).toHaveBeenCalledWith({
      id: event.eventId,
      userId: event.userId,
      username: event.username,
      score: event.score,
      createdAt: new Date(event.timestamp),
    });
  });
});
