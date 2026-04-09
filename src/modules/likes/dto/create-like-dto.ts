import { IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { LikeType } from '@prisma/client';

export class CreateLikeDto {
  @IsEnum(LikeType, { message: 'Like type faqat LIKE yoki DISLIKE bo\'lishi mumkin' })
  @IsNotEmpty()
  type: LikeType;

  @IsUUID('4', { message: 'Video ID UUID formatida bo\'lishi kerak' })
  videoId: string;

  @IsUUID('4', { message: 'Comment ID UUID formatida bo\'lishi kerak' })
  @IsOptional()
  commentId?: string;
}