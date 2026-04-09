// Visibility o'zgartirish
import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Visibility } from '../enums/video-enum';

export class VideoVisibilityUpdateDto {
  @ApiProperty({ enum: Visibility, example: Visibility.PUBLIC })
  @IsEnum(Visibility)
  visibility: Visibility;
}