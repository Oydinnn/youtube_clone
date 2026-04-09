
import { ForbiddenException, Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateVideoDto } from './dto/create-video.dto';
import { PrismaService } from 'src/database/prisma.service';
import { CloudinaryService } from 'src/cloudinary/cloudinary.service';
import * as fs from 'fs';
import * as path from 'path';
import { VideoQueryDto } from './dto/filter-pagination-video.dto';
import { PaginatedVideoResponseDto } from './dto/video-query.dto';
import { VideoStatus, Visibility } from '@prisma/client';
// import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class VideosService {
  constructor(
    private prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async create(
    dto: CreateVideoDto,
    thumbnail: Express.Multer.File,
    video: Express.Multer.File,
    userId: string,
  ) {
    // 1. Avval database ga yozamiz (fayllarsiz)
    const videoData = await this.prisma.$transaction(async (prisma) => {
      // Videoni fayllarsiz yaratish
      const newVideo = await prisma.video.create({
        data: {
          title: dto.title,
          description: dto.description,
          duration: dto.duration,
          status: 'PROCESSING', // Processing da
          visibility: dto.visibility || 'PUBLIC',
          authorId: userId,
          // thumbnail va videoUrl hali yo'q
        },
        select: {
          id: true,
          title: true,
          description: true,
          duration: true,
          status: true,
          visibility: true,
          authorId: true,
          createdAt: true,
          author: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
        },
      });

      return newVideo;
    });

    // 2. Endi fayllarni yuklashga urinamiz
    let thumbnailUrl = '';
    let videoUrl = '';

    try {
      console.log('📤 Thumbnail yuklanmoqda...');
      thumbnailUrl = await this.cloudinaryService.uploadImage(thumbnail);

      console.log('📤 Video yuklanmoqda...');
      videoUrl = await this.cloudinaryService.uploadVideo(video);

      // 3. Yuklash muvaffaqiyatli bo'lsa, videoni yangilaymiz
      const updatedVideo = await this.prisma.video.update({
        where: { id: videoData.id },
        data: {
          thumbnail: thumbnailUrl,
          videoUrl: videoUrl,
          status: 'PUBLISHED', // Tayyor
        },
        select: {
          id: true,
          title: true,
          description: true,
          thumbnail: true,
          videoUrl: true,
          duration: true,
          status: true,
          visibility: true,
          createdAt: true,
          author: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
        },
      });

      console.log('✅ Video muvaffaqiyatli yaratildi:', updatedVideo.id);

      return {
        success: true,
        message: 'Video muvaffaqiyatli yaratildi',
        data: updatedVideo,
      };
    } catch (error) {
      // 4. Agar fayl yuklashda xato bo'lsa, videoni o'chiramiz
      console.error('❌ Fayl yuklashda xatolik:', error);

      // Database dan videoni o'chirish
      await this.prisma.video.delete({
        where: { id: videoData.id },
      });

      throw new InternalServerErrorException(
        'Video yuklashda xatolik: ' + error.message,
      );
    }
  }

  // Alternative: Local papkaga saqlash (agar Cloudinary bo'lmasa)
  // async createLocal(
  //   dto: CreateVideoDto,
  //   thumbnail: Express.Multer.File,
  //   video: Express.Multer.File,
  //   userId: string,
  // ) {
  // 1. Avval database ga yozish
  // const videoData = await this.prisma.$transaction(async (prisma) => {
  //   return await prisma.video.create({
  //     data: {
  //       title: dto.title,
  //       description: dto.description,
  //       duration: dto.duration,
  //       status: 'PROCESSING',
  //       visibility: dto.visibility || 'PUBLIC',
  //       authorId: userId,
  //     },
  //   });
  // });

  // 2. Fayllarni local papkaga saqlash
  // try {
  //   // Uploads papkalarini yaratish
  //   const uploadDir = path.join(process.cwd(), 'uploads');
  //   const thumbnailDir = path.join(uploadDir, 'thumbnails');
  //   const videoDir = path.join(uploadDir, 'videos');

  //   [uploadDir, thumbnailDir, videoDir].forEach(dir => {
  //     if (!fs.existsSync(dir)) {
  //       fs.mkdirSync(dir, { recursive: true });
  //     }
  //   });

  //   // Thumbnail saqlash
  //   const thumbnailName = `${videoData.id}-thumbnail${path.extname(thumbnail.originalname)}`;
  //   const thumbnailPath = path.join(thumbnailDir, thumbnailName);
  //   await fs.promises.writeFile(thumbnailPath, thumbnail.buffer);
  //   const thumbnailUrl = `/uploads/thumbnails/${thumbnailName}`;

  //   // Video saqlash
  //   const videoName = `${videoData.id}-video${path.extname(video.originalname)}`;
  //   const videoPath = path.join(videoDir, videoName);
  //   await fs.promises.writeFile(videoPath, video.buffer);
  //   const videoUrl = `/uploads/videos/${videoName}`;

  //   // 3. Videoni yangilash
  //   const updatedVideo = await this.prisma.video.update({
  //     where: { id: videoData.id },
  //     data: {
  //       thumbnail: thumbnailUrl,
  //       videoUrl: videoUrl,
  //       status: 'PUBLISHED',
  //     },
  //   });

  //   return updatedVideo;

  // } catch (error) {
  //   // Xato bo'lsa, database dan o'chirish
  //   await this.prisma.video.delete({ where: { id: videoData.id } });
  //   throw new InternalServerErrorException('Video yuklashda xatolik');
  // }
  // }

  async findAll(
    query: VideoQueryDto,
    currentUserId?: string,
  ): Promise<PaginatedVideoResponseDto> {
    const {
      search,
      authorId,
      visibility,
      status,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const skip = (page - 1) * limit;

    const where: any = {};

    // 1. QIDIRUV (search)
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } }, //-- Katta-kichik harf farq qilmaydi
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    // 2. MUALLIF BO'YICHA FILTER
    if (authorId) {
      where.authorId = authorId;
    }

    // 3. VISIBILITY BO'YICHA FILTER
    if (visibility) {
      where.visibility = visibility;
    } else {
      // Agar filter berilmagan bo'lsa, PUBLIC videolarni ko'rsatish
      if (!currentUserId) {
        // Ro'yxatdan o'tmagan userlar faqat PUBLIC ko'radi
        where.visibility = Visibility.PUBLIC;
      }
    }

    // 4. STATUS BO'YICHA FILTER
    if (status) {
      where.status = status;
    } else {
      // Default faqat PUBLISHED videolar
      where.status = VideoStatus.PUBLISHED;
    }

    // 5. QO'SHIMCHA FILTERLAR
    // Agar current user bo'lmasa, faqat PUBLIC videolar
    if (!currentUserId) {
      where.visibility = Visibility.PUBLIC;
      where.status = VideoStatus.PUBLISHED;
    }

    // 6. VIDEOLARNI VA TOTAL COUNT NI OLISH
    const [videos, totalCount] = await Promise.all([
      this.prisma.video.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
        include: {
          // Muallif ma'lumotlari
          author: {
            select: {
              id: true,
              username: true,
              email: true,
              avatar: true,
            },
          },
          // Like lar faqat current user uchun
        ...(currentUserId && {
          likes: {
            where: { userId: currentUserId },
            select: { type: true },
          },
        }),
        // Commentlar soni
        _count: {
          select: {
            comments: true,
            likes: true,
          },
        },
      },
    }),
    this.prisma.video.count({ where }),
  ]);

  // Formatlash
  const data = videos.map((video) => {
    const videoData: any = {
      id: video.id,
      title: video.title,
      description: video.description || undefined,  
      thumbnail: video.thumbnail || undefined,    
      videoUrl: video.videoUrl || undefined,       
      duration: video.duration,
      status: video.status,
      visibility: video.visibility,
      viewsCount: Number(video.viewsCount),
      likesCount: video.likesCount,
      dislikesCount: video.dislikesCount,
      createdAt: video.createdAt,
      author: video.author,
      commentsCount: video._count.comments,
      totalLikesCount: video._count.likes,         
    };

    // Current user like bosganmi?
    if (currentUserId && video.likes?.length > 0) {
      videoData.isLikedByCurrentUser = video.likes[0].type === 'LIKE';
      videoData.isDislikedByCurrentUser = video.likes[0].type === 'DISLIKE';
    }

    return videoData;
  });

  return {
    data,
    page,
    limit,
    totalCount,
    totalPages: Math.ceil(totalCount / limit),
    hasNextPage: page < Math.ceil(totalCount / limit),
    hasPreviousPage: page > 1,
  };
}

// findOne qismi
async findOne(id: string, currentUserId?: string) {
  const video = await this.prisma.video.findUnique({
    where: { id },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          email: true,
          avatar: true,
        },
      },
      comments: {
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
        },
      },
      ...(currentUserId && {
        likes: {
          where: { userId: currentUserId },
          select: { type: true },
        },
      }),
      _count: {
        select: {
          comments: true,
          likes: true,
        },
      },
    },
  });

  if (!video) {
    throw new Error('Video topilmadi');
  }

  // View count oshirish
  await this.prisma.video.update({
    where: { id },
    data: { viewsCount: { increment: 1 } },
  });

  // Formatlash
  const result: any = {
    ...video,
    viewsCount: Number(video.viewsCount),
    description: video.description || undefined,
    thumbnail: video.thumbnail || undefined,
    videoUrl: video.videoUrl || undefined,
    commentsCount: video._count.comments,
    totalLikesCount: video._count.likes,
  };

  // Like status
  if (currentUserId && video.likes?.length > 0) {
    result.isLikedByCurrentUser = video.likes[0].type === 'LIKE';
    result.isDislikedByCurrentUser = video.likes[0].type === 'DISLIKE';
  }

  delete result.likes;
  delete result._count;

  return result;
}


async remove(id: string, currentUserId?: string) {
  // 1. Videoni topish (Cloudinary URL'lari bilan)
  const video = await this.prisma.video.findUnique({
    where: { id },
    include: {
      author: true
    }
  });

  if (!video) {
    throw new NotFoundException("Bu ID li video topilmadi");
  }

  // 2. Foydalanuvchi huquqlarini tekshirish
  if (!currentUserId) {
    throw new UnauthorizedException("Video o'chirish uchun tizimga kirishingiz kerak");
  }

  const currentUser = await this.prisma.user.findUnique({
    where: { id: currentUserId }
  });

  const isAdmin = currentUser?.role === 'ADMIN' || currentUser?.role === 'SUPERADMIN';
  const isOwner = video.authorId === currentUserId;

  if (!isAdmin && !isOwner) {
    throw new ForbiddenException("Siz faqat o'zingizning videolaringizni o'chira olasiz");
  }

  // 3. Transaction: Database va Cloudinary dan o'chirish
  return await this.prisma.$transaction(async (prisma) => {
    try {
      // CLOUDINARYDAN FAYLLARNI O'CHIRISH
      
      // 3.1. Videoni Cloudinary'dan o'chirish
      if (video.videoUrl) {
        try {
          // Cloudinary URL dan public_id ni olish
          // Masalan: https://res.cloudinary.com/demo/video/upload/v12345/video-id.mp4
          const videoPublicId = this.extractPublicIdFromUrl(video.videoUrl);
          if (videoPublicId) {
            console.log('🗑️ Cloudinary videoni o\'chirish:', videoPublicId);
            await this.cloudinaryService.deleteVideo(videoPublicId);
          }
        } catch (cloudinaryError) {
          console.error('Cloudinary videoni o\'chirishda xatolik:', cloudinaryError);
          // Xatolikni log qilamiz, lekin database o'chirishni to'xtatmaymiz
        }
      }

      // 3.2. Thumbnailni Cloudinary'dan o'chirish
      if (video.thumbnail) {
        try {
          const thumbnailPublicId = this.extractPublicIdFromUrl(video.thumbnail);
          if (thumbnailPublicId) {
            console.log('🗑️ Cloudinary thumbnail o\'chirish:', thumbnailPublicId);
            await this.cloudinaryService.deleteImage(thumbnailPublicId);
          }
        } catch (cloudinaryError) {
          console.error('Cloudinary thumbnail o\'chirishda xatolik:', cloudinaryError);
        }
      }

      // DATABASE DAN BOG'LIQ MA'LUMOTLARNI O'CHIRISH
      
      // 4. PlaylistVideo bog'lanishlarini o'chirish
      await prisma.playlistVideo.deleteMany({
        where: { videoId: id }
      });

      // 5. Commentlarni o'chirish
      await prisma.comment.deleteMany({
        where: { videoId: id }
      });

      // 6. Likelarni o'chirish
      await prisma.like.deleteMany({
        where: { videoId: id }
      });

      // 7. Videoni o'chirish
      const deletedVideo = await prisma.video.delete({
        where: { id },
        select: {
          id: true,
          title: true,
          thumbnail: true,
          videoUrl: true,
          authorId: true
        }
      });

      console.log('✅ Video va fayllar muvaffaqiyatli o\'chirildi:', id);

      return {
        success: true,
        message: "Video va bog'liq fayllar muvaffaqiyatli o'chirildi",
        data: {
          id: deletedVideo.id,
          title: deletedVideo.title
        }
      };

    } catch (error) {
      console.error('❌ Video o\'chirishda xatolik:', error);
      
      // Transaction ichida xatolik bo'lsa, avtomatik rollback bo'ladi
      throw new InternalServerErrorException(
        `Videoni o'chirishda xatolik: ${error.message}`
      );
    }
  });
}

// Yordamchi metod: Cloudinary URL dan public_id ni ajratib olish
private extractPublicIdFromUrl(url: string): string | null {
  try {
    // URL misol: https://res.cloudinary.com/demo/video/upload/v12345/guitar-lesson-1.mp4
    // public_id: guitar-lesson-1
    
    const matches = url.match(/\/upload\/(?:v\d+\/)?(.+?)\./);
    if (matches && matches[1]) {
      // Extensionni olib tashlash
      return matches[1].split('/').pop() || null;
    }
    return null;
  } catch (error) {
    console.error('URL dan public_id ajratib olishda xatolik:', error);
    return null;
  }
}

}
