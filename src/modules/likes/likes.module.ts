import { Module } from '@nestjs/common';
import { LikesService } from './likes.service';
import { PrismaService } from 'src/database/prisma.service';

@Module({
  providers: [LikesService, PrismaService]
})
export class LikesModule {}
