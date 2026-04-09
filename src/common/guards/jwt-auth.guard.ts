import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      const req = context.switchToHttp().getRequest();
      let token = req.headers.authorization;
      // console.log(token);

      if (!token) throw new UnauthorizedException();

      token = token.split(' ')[1];

      let user = await this.jwtService.verify(token);
      req['user'] = user;
      // console.log(user);

      return true;
    } catch (error) {
      throw new UnauthorizedException();
    }
  }
}

// WsJwtGuard da to'liq debug
@Injectable()
export class WsJwtGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const client: Socket = context.switchToWs().getClient();

    try {
      let token = client.handshake.auth.token;
      console.log(token);

      // if (token?.startsWith('Bearer ')) {
      //   token = token.split(' ')[1];
      // }
      if (!token) {
        throw new WsException('Token topilmadi');
      }
      // const secret = this.configService.get('JWT_SECRET');
      // const payload = await this.jwtService.verify(token, {
      //   secret
      // });
      return true;
    } catch (error) {
      console.error('❌ JWT error:', error.message);
      throw new WsException('Token yaroqsiz');
    }
  }
}
