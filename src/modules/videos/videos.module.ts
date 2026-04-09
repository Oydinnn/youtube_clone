import { Module } from '@nestjs/common';
import { VideosService } from './videos.service';
import { VideoController } from './videos.controller';
import { CloudinaryModule } from 'src/cloudinary/cloudinary.module';
import { PrismaService } from 'src/database/prisma.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports:[CloudinaryModule, AuthModule],
  controllers: [VideoController],
  providers: [VideosService, PrismaService]
})
export class VideosModule {}
