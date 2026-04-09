import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.get('roles', context.getHandler());
    const req = context.switchToHttp().getRequest();
    // console.log(req['user'].role);

    if (!roles.includes(req['user'].role)) throw new ForbiddenException();
    return true;
  }
}

@Injectable()
export class WsRoleGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const roles = this.reflector.get<string[]>('roles', context.getHandler());
    // console.log(roles);

    const client = context.switchToWs().getClient();
    const token = client.handshake.auth.token;
    if (!token) {
      throw new WsException('Token topilmadi');
    }
    const payload = await this.jwtService.verifyAsync(token);

    // console.log(payload);

    if (!payload.role || !roles.includes(payload.role)) {
      throw new ForbiddenException("Sizda ruxsat yo'q");
    }

    return true;
  }
}
