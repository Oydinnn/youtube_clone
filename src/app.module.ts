import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { VideosModule } from './modules/videos/videos.module';
import { CloudinaryModule } from 'nestjs-cloudinary';
import { CommentsModule } from './modules/comments/comments.module';
import { LikesService } from './modules/likes/likes.service';
import { LikesModule } from './modules/likes/likes.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';



@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env'
    }),
    CloudinaryModule.forRootAsync({
      imports:[ConfigModule],
      inject:[ConfigService],
      useFactory:(configService: ConfigService) =>({
        isGlobal: true,
        cloud_name: configService.get<string>('CLOUD_NAME'),
        api_key: configService.get<string>('CLOUDINARY_API_KEY'),
        api_secret: configService.get<string>('CLOUDINARY_API_SECRET')
      })
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
    }),
    UsersModule,
    AuthModule,
    VideosModule,
    CommentsModule,
    LikesModule,
  ],
  controllers: [],
  providers: [LikesService],
})
export class AppModule {}