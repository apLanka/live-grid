import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ScoreEventDto } from '../../common/dto/score-event.dto';
import { ScoreEventEntity } from './entities/score-event.entity';

export type ScoreHistoryEntry = {
  eventId: string;
  score: number;
  timestamp: string;
};

export type LeaderboardHistoryResponse = {
  userId: string;
  username: string | null;
  page: number;
  limit: number;
  total: number;
  data: ScoreHistoryEntry[];
};

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(ScoreEventEntity)
    private readonly scoreEventsRepository: Repository<ScoreEventEntity>,
  ) {}

  async insertScoreEvent(event: ScoreEventDto): Promise<void> {
    const createdAt = new Date(event.timestamp);
    await this.scoreEventsRepository.insert({
      id: event.eventId,
      userId: event.userId,
      username: event.username,
      score: event.score,
      createdAt,
    });
  }

  async getUserHistory(
    userId: string,
    page: number,
    limit: number,
  ): Promise<LeaderboardHistoryResponse> {
    const skip = (page - 1) * limit;

    const [rows, total] = await this.scoreEventsRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    const username = rows[0]?.username ?? null;

    return {
      userId,
      username,
      page,
      limit,
      total,
      data: rows.map((r) => ({
        eventId: r.id,
        score: r.score,
        timestamp: r.createdAt.toISOString(),
      })),
    };
  }
}
