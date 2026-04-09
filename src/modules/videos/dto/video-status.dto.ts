// dtos/video-status.dto.ts
import { IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { VideoStatus } from '../enums/video-enum';

export class VideoStatusUpdateDto {
  @ApiProperty({ enum: VideoStatus, example: VideoStatus.PUBLISHED })
  @IsEnum(VideoStatus)
  status: VideoStatus;
}