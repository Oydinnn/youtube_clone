// Video statistika
import { ApiProperty } from '@nestjs/swagger';

export class VideoStatsDto {
  @ApiProperty({ example: 15234 })
  viewsCount: number;

  @ApiProperty({ example: 1234 })
  likesCount: number;

  @ApiProperty({ example: 56 })
  dislikesCount: number;

  @ApiProperty({ example: 45 })
  commentsCount: number;

  @ApiProperty({ example: 3 })
  playlistsCount: number;

  @ApiProperty({ example: 89.5 })
  likePercentage: number;

  @ApiProperty({ example: 10.5 })
  dislikePercentage: number;

  @ApiProperty({ example: 234 })
  averageWatchTime?: number; // sekundlarda

  @ApiProperty({ example: 67.8 })
  retentionRate?: number; // %

  @ApiProperty({ example: 45 })
  uniqueViewers?: number; // Unikal ko'rishlar
}