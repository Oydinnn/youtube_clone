import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';
import { CreateCommentDto } from './dto/create-comment-dto';
import { UpdateCommentDto } from './dto/update-comment-dto';
import { WsException } from '@nestjs/websockets';
import { Role } from '@prisma/client';


@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) {}

  async createComment(dto: CreateCommentDto, userId: string) {
    // console.log(dto);
    // console.log(userId);
    
    const video = await this.prisma.video.findUnique({
      where: { id: dto.videoId },
    });
    
    
    if (!video) {
      throw new NotFoundException('Video topilmadi');
    }
    // console.log(video);

    const comment = await this.prisma.comment.create({
      data: {
        content: dto.content,
        videoId: dto.videoId,
        authorId: userId,
      }
    });
    console.log(comment);

    return comment;
  }

  
  
  async findAllByVideoId(videoId: string) {
  return this.prisma.comment.findMany({
    where: { videoId },
    select: {
      content: true,  
      author: {
        select: {
          username: true
        }
      }
    },
    orderBy: {
      createdAt: 'asc' 
    }
  });
}



  async updateComment(
    user: any,
    dto: { id: string; content: string; videoId: string }
  ) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: dto.id },
    });
    
    if (!comment) throw new WsException('Comment topilmadi');
    
    if (comment.authorId !== user.sub && ![Role.ADMIN, Role.SUPERADMIN, Role.USER].includes(user.role)) {
      throw new WsException('Siz bu commentni o‘zgartira olmaysiz');
    }
    const updated = await this.prisma.comment.update({
      where: { id: dto.id },
      data: {
        content: dto.content,
      },
      select: {
        id: true,
        content: true,
        author: { select: { username: true } },
        videoId: true,
      },
    });
    console.log(updated);
    return updated;
  }
  





  async deleteComment(
    user: any,
    dto: { id: string; content: string; videoId: string }
  ) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: dto.id },
    });
    
    if (!comment) throw new WsException('Comment topilmadi');
    
    if (comment.authorId !== user.sub && ![Role.ADMIN, Role.SUPERADMIN, Role.USER].includes(user.role)) {
      throw new WsException('Siz bu commentni o‘zgartira olmaysiz');
    }
    
    return this.prisma.comment.delete({
      where: { id: dto.id},
    });
  }
  

  /**
   * Like qo'shish (ixtiyoriy)
   */
  // async likeComment(commentId: string, userId: string) {
  //   // Avval like borligini tekshirish
  //   const existingLike = await this.prisma.like.findUnique({
  //     where: {
  //       commentId_userId: {
  //         commentId,
  //         userId,
  //       },
  //     },
  //   });

  //   if (existingLike) {
  //     // Like bor - o'chirish (unlike)
  //     await this.prisma.like.delete({
  //       where: {
  //         commentId_userId: {
  //           commentId,
  //           userId,
  //         },
  //       },
  //     });

  //     return { liked: false };
  //   }

  //   // Like yo'q - qo'shish
  //   await this.prisma.like.create({
  //     data: {
  //       commentId,
  //       userId,
  //     },
  //   });

  //   return { liked: true };
  // }
}