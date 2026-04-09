// Like/Dislike uchun
import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum InteractionType {
  LIKE = 'LIKE',
  DISLIKE = 'DISLIKE',
  REMOVE = 'REMOVE'
}

export class VideoInteractionDto {
  @ApiProperty({ enum: InteractionType, example: InteractionType.LIKE })
  @IsEnum(InteractionType)
  type: InteractionType;
}