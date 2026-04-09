import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsUUID, MaxLength } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty({ message: 'Content bo\'sh bo\'lishi mumkin emas' })
  @MaxLength(1000, { message: 'Content 1000 ta belgidan oshmasligi kerak' })
  content: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty({ message: 'Video ID kerak' })
  @IsUUID('4', { message: 'Video ID noto\'g\'ri formatda' })
  videoId: string;
}