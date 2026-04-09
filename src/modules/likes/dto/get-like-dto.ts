import { IsOptional, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GetLikesDto {
  @ApiProperty()
  @IsUUID('4')
  videoId: string;

  @ApiPropertyOptional()
  @IsUUID('4')
  @IsOptional()
  commentId?: string;
}