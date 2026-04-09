import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WsException,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment-dto';
import { WsJwtGuard } from 'src/common/guards/jwt-auth.guard';
import { JwtService } from '@nestjs/jwt';
import { WsRoleGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/decorators/role';
import { Role } from '@prisma/client';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/comments' })
@UseGuards(WsJwtGuard)
export class CommentGateway {
  constructor(
    private jwtService: JwtService,
    private readonly commentService: CommentsService,
  ) {}

  @WebSocketServer()
  server!: Server;

  @SubscribeMessage('comment:new')
  async handleNewComment(
    @MessageBody() dto: CreateCommentDto,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      
      let token = client.handshake.auth?.token;
      if (!token) throw new WsException('Token topilmadi');

      const payload = await this.jwtService.verifyAsync(token);
      console.log('✅ Token valid, user:', payload.sub);

      const comment = await this.commentService.createComment(dto, payload.sub);

      client.join(dto.videoId);
      this.server.to(dto.videoId).emit('comment:new', comment);
    } catch (error) {
      console.error('❌ Xatolik:', error.message);

      if (error.name === 'TokenExpiredError') {
        client.emit('error', {
          message: "Token muddati o'tgan. Iltimos, qayta login qiling.",
          code: 'TOKEN_EXPIRED',
        });
      }

      throw new WsException(error.message);
    }
  }

  @SubscribeMessage('comment:getAll')
  async handleGetAllComments(
    @MessageBody() videoId: string,
    @ConnectedSocket() client: Socket,
  ) {
    if (!videoId) throw new WsException('videoId required');
    const comments = await this.commentService.findAllByVideoId(videoId);
    client.join(videoId);
    client.emit('comment:getAll', comments);
  }

  @SubscribeMessage('comment:update')
  @UseGuards(WsJwtGuard, WsRoleGuard)
  @Roles(Role.ADMIN, Role.SUPERADMIN, Role.USER)
  async handleUpdateComment(
    @MessageBody() dto: { id: string; content: string; videoId: string },
    @ConnectedSocket() client: Socket,
  ) {
    let token = client.handshake.auth?.token;
    if (!token) {
      throw new WsException('Token topilmadi');
    }
    // console.log(token);
    const payload = await this.jwtService.verifyAsync(token);
    // console.log('User ID:', payload.sub);
    const updated = await this.commentService.updateComment(payload, dto);
    this.server.to(dto.videoId).emit('comment:update', updated);
  }

  @SubscribeMessage('comment:delete')
  @UseGuards(WsJwtGuard, WsRoleGuard)
  @Roles(Role.ADMIN, Role.SUPERADMIN, Role.USER)
  async handleDeleteComment(
    @MessageBody() dto: { id: string; content: string; videoId: string },
    @ConnectedSocket() client: Socket,
  ) {
    let token = client.handshake.auth?.token;
    if (!token) {
      throw new WsException('Token topilmadi');
    }
    // console.log(token);
    const payload = await this.jwtService.verifyAsync(token);
    // console.log('User ID:', payload.sub);

    await this.commentService.deleteComment(payload, dto);
    this.server.to(dto.videoId).emit('comment:delete', dto.id, dto.videoId);
  }
}
