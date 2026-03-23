import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity({ name: 'score_events' })
export class ScoreEventEntity {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'text' })
  userId!: string;

  @Column({ type: 'text' })
  username!: string;

  @Column({ type: 'integer' })
  score!: number;

  @Column({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
