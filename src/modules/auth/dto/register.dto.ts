import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Matches, MinLength, IsOptional } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'john', description: 'Username (3-50 belgi, harf, raqam va _)' })
  @IsString()
  @IsNotEmpty({ message: 'Username bo‘sh bo‘lmasligi kerak' })
  @Matches(/^[a-zA-Z0-9_]{3,50}$/, {
    message: 'Username faqat harf, raqam va _ dan iborat bo‘lishi kerak (3-50 belgi)'
  })
  username: string;



  @ApiProperty({ example: 'john@example.com', description: 'Email address' })
  @IsEmail({}, { message: 'To‘g‘ri email kiriting' })
  @IsNotEmpty({ message: 'Email bo‘sh bo‘lmasligi kerak' })
  email: string;



  @ApiProperty({ example: 'John', description: 'Ism' })
  @IsString()
  @IsNotEmpty({ message: 'Ism bo‘sh bo‘lmasligi kerak' })
  @Matches(/^[a-zA-Z]{2,50}$/, {
    message: 'Ism faqat harflardan iborat bo‘lishi kerak (2-50 belgi)'
  })
  firstName: string;



  @ApiProperty({ example: 'Docker', description: 'Familiya' })
  @IsString()
  @IsNotEmpty({ message: 'Familiya bo‘sh bo‘lmasligi kerak' })
  @Matches(/^[a-zA-Z]{2,50}$/, {
    message: 'Familiya faqat harflardan iborat bo‘lishi kerak (2-50 belgi)'
  })
  lastName: string;



  @ApiProperty({ example: 'password123', description: 'Parol (kamida 8 belgi)' })
  @IsString()
  @IsNotEmpty({ message: 'Parol bo‘sh bo‘lmasligi kerak' })
  @MinLength(8, { message: 'Parol kamida 8 belgidan iborat bo‘lishi kerak' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Parol kamida 1 ta katta harf, 1 ta kichik harf va 1 ta raqamdan iborat bo‘lishi kerak'
  })
  password: string;

  

  @ApiProperty({ required: false, description: 'Profil rasmi (fayl)' })
  @IsOptional()
  avatar?: any; // Bu fayl uchun, DTO da ko'rsatish uchun
}