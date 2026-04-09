import { Injectable } from '@nestjs/common';
import { CreateLikeDto } from './dto/create-like-dto';
import { PrismaService } from 'src/database/prisma.service';

@Injectable()
export class LikesService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateLikeDto, user: { userId: string }) {

    const existingLike = await this.prisma.like.findFirst({
      where: {
        userId: user.userId,
        videoId: data.videoId,
        commentId: data.commentId,
      },
    });

    if (existingLike) {

      if (existingLike.type === data.type) {
        await this.prisma.like.delete({
          where: { id: existingLike.id },
        });

        return { action: 'removed' };
      }

      await this.prisma.like.update({
        where: { id: existingLike.id },
        data: { type: data.type },
      });

      return { action: 'updated' };
    }

    await this.prisma.like.create({
      data: {
        type: data.type,
        userId: user.userId,
        videoId: data.videoId,
        commentId: data.commentId,
      },
    });

    return { action: 'created' };
  }

  async findAllVideoLikes(videoId: string) {

    const likes = await this.prisma.like.findMany({
      where: {
        videoId,
        type: 'LIKE',
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    return {
      count: likes.length,
      likes,
    };
  }
}