import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';
import { PrismaService } from 'src/database/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as fs from 'fs';
import * as path from 'path';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto, avatarFile?: Express.Multer.File) {
    // 1. Username yoki email mavjudligini tekshirish
    const existUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ username: dto.username }, { email: dto.email }],
      },
    });

    if (existUser) {
      if (existUser.username === dto.username) {
        throw new BadRequestException('Bu username allaqachon mavjud');
      }
      if (existUser.email === dto.email) {
        throw new BadRequestException("Bu email allaqachon ro'yxatdan o'tgan");
      }
    }

    // 2. Parolni hash qilish
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // 3. Transaction bilan user yaratish va fayl saqlash
    return await this.prisma.$transaction(async (prisma) => {
      // Userni yaratish (avatarsiz)
      const user = await prisma.user.create({
        data: {
          email: dto.email,
          username: dto.username,
          firstName: dto.firstName,
          lastName: dto.lastName,
          password: hashedPassword, // Modelda 'password' yoki 'passwordHash'?
          role: 'USER',
          is_email_verified: false,
          is_phone_verified: true,
        },
        select: {
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true,
          avatar: true,
          role: true,
          is_email_verified: true,
          is_phone_verified: true,
          createdAt: true,
        },
      });

      // 4. Agar avatar fayl bo'lsa, saqlash
      if (avatarFile) {
        const uploadDir = './src/uploads/avatars';
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }

        const fileExtension = path.extname(avatarFile.originalname);
        const fileName = `${user.id}-${Date.now()}${fileExtension}`;
        const filePath = path.join(uploadDir, fileName);

        // Faylni diskka yozish
        fs.writeFileSync(filePath, avatarFile.buffer);

        const avatarUrl = `./src/uploads/avatars/${fileName}`;

        // Userni avatar bilan yangilash
        await prisma.user.update({
          where: { id: user.id },
          data: { avatar: avatarUrl },
        });

        user.avatar = avatarUrl;
      }

      // 5. Token yaratish
      const tokenPayload = {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      };

      const accessToken = this.jwtService.sign(tokenPayload, {
        expiresIn: '15h',
      });
      const refreshToken = this.jwtService.sign(tokenPayload, {
        expiresIn: '7d',
      });

      return {
        success: true,
        message: "Foydalanuvchi muvaffaqiyatli ro'yxatdan o'tdi",
        data: user,
        accessToken,
        refreshToken,
      };
    });
  }

  async login(payload: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: payload.email },
    });

    if (!user) {
      throw new UnauthorizedException('Email yoki parol noto‘g‘ri');
    }

    const passwordValid = await bcrypt.compare(payload.password, user.password);

    if (!passwordValid) {
      throw new UnauthorizedException('Email yoki parol noto‘g‘ri');
    }

    const token = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(token, { expiresIn: '15h' });

    return {
      success: true,
      message: 'Muvaffaqiyatli kirildi',
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
      },
    };
  }
  
  async getMe(sub: string ) {
    // console.log(sub);
    
    const user = await this.prisma.user.findUnique({
      where: { id: sub },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        avatar: true,
        createdAt: true,
        videos: {
          take: 1,
          orderBy: { createdAt: 'desc' },
          select: {
            title: true,
            description: true,
            status: true,
            videoUrl:true
          },
        },
      },
    });

    if (!user) throw new NotFoundException('Foydalanuvchi topilmadi');

    return {
      ...user,
      
    };
  }
}
