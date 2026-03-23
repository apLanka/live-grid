import { Type } from 'class-transformer';
import { IsISO8601, IsNotEmpty, IsNumber, IsString, IsUUID, Min } from 'class-validator';

export class ScoreEventDto {
  @IsUUID()
  eventId!: string;

  @IsString()
  @IsNotEmpty()
  userId!: string;

  @IsString()
  @IsNotEmpty()
  username!: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  score!: number;

  @IsISO8601()
  timestamp!: string;
}
