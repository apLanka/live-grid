import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateScoreEventsTable1700000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS score_events (
        id uuid PRIMARY KEY,
        user_id text NOT NULL,
        username text NOT NULL,
        score integer NOT NULL,
        created_at timestamptz NOT NULL
      );
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_score_events_user_created_at
      ON score_events (user_id, created_at);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS score_events;`);
  }
}
