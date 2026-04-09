import { Module } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { PrismaModule } from 'src/database/prisma.module';
import { CommentGateway } from './comment.gateway';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports:[PrismaModule, AuthModule],
  providers: [CommentsService, CommentGateway],
  exports:[CommentsService]
})
export class CommentsModule {}
