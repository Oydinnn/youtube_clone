import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { VideosService } from './videos.service';
import { CreateVideoDto } from './dto/create-video.dto';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { VideoQueryDto } from './dto/filter-pagination-video.dto';
import { PaginatedVideoResponseDto } from './dto/video-query.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';

@ApiBearerAuth()
@Controller('videos')
@ApiTags('videos')
export class VideoController {
  constructor(private videoService: VideosService) {}

  @UseGuards(JwtAuthGuard)
  @Post('upload-video')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['title', 'duration', 'thumbnail', 'video'],
      properties: {
        title: {
          type: 'string',
          description: 'Video sarlavhasi',
          example: 'Gitarani qanday chalish kerak',
        },
        description: {
          type: 'string',
          description: 'Video tavsifi (ixtiyoriy)',
          example: "Bu videoda siz gitarani to'g'ri chalishni o'rganasiz...",
          nullable: true,
        },
        duration: {
          type: 'integer',
          description: 'Video uzunligi (sekundlarda)',
          example: 3600,
        },
        visibility: {
          type: 'string',
          description: "Video ko'rinishi",
          enum: ['PUBLIC', 'PRIVATE', 'UNLISTED'],
          default: 'PUBLIC',
        },
        thumbnail: {
          type: 'string',
          format: 'binary',
          description: 'Video thumbnail rasmi (jpg, png, jpeg) - 5MB',
        },
        video: {
          type: 'string',
          format: 'binary',
          description: 'Video fayl (mp4, mov, avi) - 100MB',
        },
      },
    },
  })
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'thumbnail', maxCount: 1 },
        { name: 'video', maxCount: 1 },
      ],
      {
        limits: {
          fileSize: 1024 * 1024 * 100, // 100MB
        },
        fileFilter: (req, file, cb) => {
          if (file.fieldname === 'thumbnail') {
            if (!file.mimetype.match(/\/(jpg|jpeg|png)$/)) {
              return cb(
                new BadRequestException('Rasm faqat jpg/png formatida'),
                false,
              );
            }
          } else if (file.fieldname === 'video') {
            if (!file.mimetype.match(/\/(mp4|mov|avi)$/)) {
              return cb(
                new BadRequestException('Video faqat mp4/mov/avi formatida'),
                false,
              );
            }
          }
          cb(null, true);
        },
      },
    ),
  )
  async create(
    @Body() createVideoDto: CreateVideoDto,
    @UploadedFiles()
    files: {
      thumbnail?: Express.Multer.File[];
      video?: Express.Multer.File[];
    },
    @Req() req: any,
  ) {
    // Fayllarni tekshirish
    if (!files.thumbnail || !files.thumbnail[0]) {
      throw new BadRequestException('Thumbnail yuklanishi shart');
    }
    if (!files.video || !files.video[0]) {
      throw new BadRequestException('Video yuklanishi shart');
    }

    return this.videoService.create(
      createVideoDto,
      files.thumbnail[0],
      files.video[0],
      req.user.id,
    );
  }

  @Get()
  async findAll(
    @Query() query: VideoQueryDto,
    @Req() req: any,
  ): Promise<PaginatedVideoResponseDto> {
    return this.videoService.findAll(query, req['user']?.id);
  }

  // @Delete(':id')
  // @UseGuards(JwtAuthguard)
  // @ApiBearerAuth()
  // async remove(@Param('id') id: string, @Req() req: Request): Promise<void> {
  //   return this.videoService.remove(id, req['user'].id);
  // }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string, @Req() req) {
    return this.videoService.remove(id, req['user'].id);
  }
}

// @Patch(':id')
// @UseGuards(JwtAuthGuard)
// @ApiBearerAuth()
// async update(
//   @Param('id') id: string,
//   @Body() updateVideoDto: UpdateVideoDto,
//   @CurrentUser() user: any
// ): Promise<VideoResponseDto> {
//   return this.videoService.update(id, updateVideoDto, user.id);
// }

// @Patch(':id/status')
// @UseGuards(JwtAuthGuard)
// @ApiBearerAuth()
// async updateStatus(
//   @Param('id') id: string,
//   @Body() statusDto: VideoStatusUpdateDto,
//   @CurrentUser() user: any
// ): Promise<VideoResponseDto> {
//   return this.videoService.updateStatus(id, statusDto.status, user.id);
// }

// @Patch(':id/visibility')
// @UseGuards(JwtAuthGuard)
// @ApiBearerAuth()
// async updateVisibility(
//   @Param('id') id: string,
//   @Body() visibilityDto: VideoVisibilityUpdateDto,
//   @CurrentUser() user: any
// ): Promise<VideoResponseDto> {
//   return this.videoService.updateVisibility(id, visibilityDto.visibility, user.id);
// }

// @Post(':id/like')
// @UseGuards(JwtAuthGuard)
// @ApiBearerAuth()
// async toggleLike(
//   @Param('id') id: string,
//   @Body() interactionDto: VideoInteractionDto,
//   @CurrentUser() user: any
// ): Promise<VideoResponseDto> {
//   return this.videoService.interact(id, user.id, interactionDto.type);
// }

// @Get(':id/stats')
// async getStats(@Param('id') id: string): Promise<VideoStatsDto> {
//   return this.videoService.getStats(id);
// }
// }
