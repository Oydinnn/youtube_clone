import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UnauthorizedException, UseGuards } from '@nestjs/common';
import { LikesService } from './likes.service';
import { WsJwtGuard } from 'src/common/guards/jwt-auth.guard';
import { CreateLikeDto } from './dto/create-like-dto';
import { GetLikesDto } from './dto/get-like-dto';

@WebSocketGateway({
  namespace: '/likes',
  cors: {
    origin: '*',
  },
})
export class LikeGateway {
  constructor(
    private readonly likeService: LikesService
  ) {}

  @WebSocketServer()
  server: Server;

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('like:toggle')
  async handleLikeToggle(
    @MessageBody() data: CreateLikeDto,
    @ConnectedSocket() client: Socket,
  ) {
    console.log('user');
    try {
      let token = client.handshake.auth?.token;
      if (!token) throw new WsException('Token topilmadi');

      // const payload = await this.jwtService.verifyAsync(token);
      // console.log('✅ Token valid, user:', payload.sub);
      const user = client.data.user;
      console.log(token);

      if (!user?.id) {
        throw new UnauthorizedException('Unauthorized user');
      }

      const result = await this.likeService.create(data, { userId: user.id });
      const updatedLikes = await this.likeService.findAllVideoLikes(
        data.videoId!,
      );

      this.server.emit('like:updated', {
        videoId: data.videoId,
        action: result.action,
        count: updatedLikes.count,
        likes: updatedLikes.likes,
      });
    } catch (error) {
      console.error(error);
      client.emit('like:error', {
        message: error.message || 'Failed to toggle like',
        code: error.response?.statusCode || 500,
      });
    }
  }

  @SubscribeMessage('like:getAll')
  async handleGetAllLikes(
    @MessageBody() data: GetLikesDto,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const result = await this.likeService.findAllVideoLikes(data.videoId!);
      client.emit('like:updated', {
        videoId: data.videoId,
        action: 'none',
        count: result.count,
        likes: result.likes,
      });
    } catch (error) {
      client.emit('like:error', {
        message: error.message || 'Failed to fetch likes',
        code: error.response?.statusCode || 500,
      });
    }
  }
}
