import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScoreEventEntity } from './entities/score-event.entity';
import { AuditService } from './audit.service';

const POSTGRES_HOST = process.env.POSTGRES_HOST?.trim() ?? 'localhost';
const POSTGRES_PORT = (() => {
  const raw = process.env.POSTGRES_PORT?.trim();
  const num = raw ? Number(raw) : 5432;
  return Number.isFinite(num) ? num : 5432;
})();

const POSTGRES_DB = process.env.POSTGRES_DB?.trim() ?? 'livegrid';
const POSTGRES_USER = process.env.POSTGRES_USER?.trim() ?? 'livegrid';
const POSTGRES_PASSWORD = process.env.POSTGRES_PASSWORD ?? 'changeme';
const DATABASE_URL = process.env.DATABASE_URL?.trim() ?? '';
const POSTGRES_SSL = process.env.POSTGRES_SSL?.trim() === 'true' || !!DATABASE_URL;

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      ...(DATABASE_URL
        ? { url: DATABASE_URL }
        : {
            host: POSTGRES_HOST,
            port: POSTGRES_PORT,
            username: POSTGRES_USER,
            password: POSTGRES_PASSWORD,
            database: POSTGRES_DB,
          }),
      ssl: POSTGRES_SSL ? { rejectUnauthorized: false } : false,
      synchronize: false,
      migrationsRun: true,
      logging: false,
      entities: [ScoreEventEntity],
      migrations: [__dirname + '/../../migrations/**/*{.ts,.js}'],
    }),
    TypeOrmModule.forFeature([ScoreEventEntity]),
  ],
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
