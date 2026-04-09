import { IsString, IsNotEmpty, IsOptional, IsInt, Min, IsEnum, IsUrl, IsArray, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { VideoStatus, Visibility } from '../enums/video-enum';

export class CreateVideoDto {
  @ApiProperty({ 
    example: 'Gitarani qanday chalish kerak',
    description: 'Video sarlavhasi'
  })
  @IsString()
  @IsNotEmpty({ message: 'Video sarlavhasi bo\'sh bo\'lmasligi kerak' })
  title: string;



  @ApiPropertyOptional({ 
    example: 'Bu videoda siz gitarani to\'g\'ri chalishni o\'rganasiz...',
    description: 'Video tavsifi'
  })
  @IsString()
  @IsOptional()
  description?: string;



  @ApiPropertyOptional({ 
    example: 'https://storage.com/thumbnails/123.jpg',
    description: 'Video thumbnail rasmi'
  })
  @IsString()
  @IsUrl({}, { message: 'Thumbnail URL noto\'g\'ri formatda' })
  @IsOptional()
  thumbnail?: string;



  @ApiProperty({ 
    example: 'https://storage.com/videos/123.mp4',
    description: 'Video fayl manzili'
  })
  @IsString()
  @IsOptional()
  @IsUrl({}, { message: 'Video URL noto\'g\'ri formatda' })
  videoUrl?: string;



  @ApiProperty({ 
    example: 3600,
    description: 'Video uzunligi (sekundlarda)'
  })
  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'Video uzunligi 1 sekunddan kam bo\'lmasligi kerak' })
  duration: number;




  @ApiPropertyOptional({ 
    enum: VideoStatus,
    default: VideoStatus.PROCESSING,
    description: 'Video holati'
  })
  @IsEnum(VideoStatus)
  @IsOptional()
  status?: VideoStatus;



  @ApiPropertyOptional({ 
    enum: Visibility,
    default: Visibility.PUBLIC,
    description: 'Video ko\'rinishi'
  })
  @IsEnum(Visibility)
  @IsOptional()
  visibility?: Visibility;



  @ApiPropertyOptional({ 
    type: [String],
    example: ['playlist-id-1', 'playlist-id-2'],
    description: 'Video qo\'shiladigan playlistlar'
  })
  @IsArray()
  @IsUUID('4', { each: true })
  @IsOptional()
  playlistIds?: string[];


}