import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { VideoStatus, Visibility } from '../enums/video-enum';

// User DTO (qisqacha)
export class VideoAuthorDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: 'John' })
  name: string;

  @ApiProperty({ example: 'https://storage.com/avatars/123.jpg' })
  avatar?: string;
}

// Playlist DTO (qisqacha)
export class VideoPlaylistDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440001' })
  id: string;

  @ApiProperty({ example: 'Sevimli qo\'shiqlar' })
  name: string;

  @ApiProperty({ example: 3 })
  position: number;
}

export class VideoResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: 'Gitarani qanday chalish kerak' })
  title: string;

  @ApiPropertyOptional({ example: 'Bu videoda siz gitarani to\'g\'ri chalishni o\'rganasiz...' })
  description?: string;

  @ApiPropertyOptional({ example: 'https://storage.com/thumbnails/123.jpg' })
  thumbnail?: string;

  @ApiProperty({ example: 'https://storage.com/videos/123.mp4' })
  videoUrl?: string;

  @ApiProperty({ example: 3600 })
  duration: number;

  @ApiProperty({ enum: VideoStatus, example: VideoStatus.PUBLISHED })
  status: VideoStatus;

  @ApiProperty({ enum: Visibility, example: Visibility.PUBLIC })
  visibility: Visibility;

  @ApiProperty({ example: 15234 })
  @Type(() => Number)
  viewsCount: bigint | number;

  @ApiProperty({ example: 1234 })
  likesCount: number;

  @ApiProperty({ example: 56 })
  dislikesCount: number;

  @ApiProperty({ example: '2024-03-13T10:30:00Z' })
  createdAt: Date;

  @ApiProperty({ type: VideoAuthorDto })
  @Type(() => VideoAuthorDto)
  author?: VideoAuthorDto;

  @ApiPropertyOptional({ type: [VideoPlaylistDto] })
  @Type(() => VideoPlaylistDto)
  playlists?: VideoPlaylistDto[];

  @ApiProperty({ example: 5 })
  @Expose()
  get commentsCount(): number {
    return this._commentsCount || 0;
  }

  @ApiPropertyOptional({ example: true })
  @Expose()
  isLikedByCurrentUser?: boolean;

  @ApiPropertyOptional({ example: false })
  @Expose()
  isDislikedByCurrentUser?: boolean;

  // BigInt ni number ga convert qilish
  constructor(partial: Partial<VideoResponseDto>) {
    Object.assign(this, partial);
    if (this.viewsCount) {
      this.viewsCount = Number(this.viewsCount);
    }
  }

  @Exclude()
  _commentsCount?: number;

  @Exclude()
  comments?: any[];

  @Exclude()
  likes?: any[];
}