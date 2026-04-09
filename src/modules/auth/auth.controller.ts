import { BadRequestException, Body, Controller, Get, Post, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';

@ApiBearerAuth()
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}


  // post
  @Post('register')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        username: { type: 'string', example: 'john' },
        email: { type: 'string', example: 'john@example.com' },
        firstName: { type: 'string', example: 'John' },
        lastName: { type: 'string', example: 'Dock' },
        password: { type: 'string', example: 'Password123' },
        avatar: { 
          type: 'string', 
          format: 'binary',
          description: 'Profil rasmi (jpg, png) - maksimal 5MB',
        },
      },
      required: ['username', 'email', 'firstName', 'lastName', 'password'],
    },
  })
  @UseInterceptors(
    FileInterceptor('avatar', {
      storage: memoryStorage(),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png)$/)) {
          return cb(new BadRequestException('Faqat jpg, jpeg, png formatlari qabul qilinadi'), false);
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    }),
  )
  async register(
    @Body() payload: RegisterDto,
    @UploadedFile() avatar?: Express.Multer.File,
  ) {
    return this.authService.register(payload, avatar);
  }

  // login
  @Post('login')
  async login(@Body() payload: LoginDto) {
    return this.authService.login(payload);
  }


  // getMe
  @ApiBearerAuth()
  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@Req() req: Request) {
    // console.log(req['user']);
    return this.authService.getMe(req['user'].sub);
  }

}