import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtAuthGuard, WsJwtGuard } from 'src/common/guards/jwt-auth.guard';

@Module({
  imports: [
    ConfigModule,
    JwtModule.register({
      secret: 'shaftoli',
      signOptions: { expiresIn: '15h' },
    }),
    // JwtModule.registerAsync({
    //   imports: [ConfigModule],
    //   inject: [ConfigService],
    // useFactory: (configService: ConfigService) => ({
    //   secret: configService.get<string>('JWT_SECRET'),
    //   signOptions: {
    //     expiresIn: '1d',
    //   },
    // }),
    // }),
  ],
  controllers: [AuthController],
  providers: [JwtAuthGuard, WsJwtGuard, AuthService],
  exports: [JwtModule, JwtAuthGuard, WsJwtGuard],
})
export class AuthModule {}
