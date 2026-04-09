import { IsOptional, IsInt, Min, IsString, IsEnum, IsUUID, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { VideoStatus, Visibility } from '../enums/video-enum';

export enum VideoSortField {
  TITLE = 'title',
  CREATED_AT = 'createdAt',
  VIEWS = 'viewsCount',
  LIKES = 'likesCount',
  DURATION = 'duration'
}

export enum SortOrder {
  ASC = 'asc',
  DESC = 'desc'
}


export class VideoQueryDto {
  @ApiPropertyOptional({ example: 'guitar', description: 'Qidiruv so\'zi' })
  @IsString()
  @IsOptional()
  search?: string;




  @ApiPropertyOptional({ example: 'user-123-uuid', description: 'Muallif ID si' })
  @IsUUID('4')
  @IsOptional()
  authorId?: string;





  @ApiPropertyOptional({ 
    enum: Visibility, 
    example: Visibility.PUBLIC,
    description: 'Ko\'rinish holati' 
  })
  @IsEnum(Visibility)
  @IsOptional()
  visibility?: Visibility;




  @ApiPropertyOptional({ 
    enum: VideoStatus, 
    example: VideoStatus.PUBLISHED,
    description: 'Video statusi' 
  })
  @IsEnum(VideoStatus)
  @IsOptional()
  status?: VideoStatus;



  @ApiPropertyOptional({ example: 1, description: 'Sahifa raqami' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;




  @ApiPropertyOptional({ example: 10, description: 'Sahifadagi video soni' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  @IsOptional()
  limit?: number = 10;




  @ApiPropertyOptional({ 
    enum: VideoSortField, 
    example: VideoSortField.CREATED_AT,
    description: 'Saralash maydoni' 
  })
  @IsEnum(VideoSortField)
  @IsOptional()
  sortBy?: VideoSortField = VideoSortField.CREATED_AT;




  @ApiPropertyOptional({ 
    enum: SortOrder, 
    example: SortOrder.DESC,
    description: 'Saralash tartibi' 
  })
  @IsEnum(SortOrder)
  @IsOptional()
  sortOrder?: SortOrder = SortOrder.DESC;
}