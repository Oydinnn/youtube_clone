import { Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import * as streamifier from 'streamifier';

@Injectable()
export class CloudinaryService {
  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async uploadImage(file: Express.Multer.File): Promise<string> {
    try {
      const result = await new Promise<any>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { 
            resource_type: 'image', 
            folder: 'thumbnails' 
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );
        streamifier.createReadStream(file.buffer).pipe(uploadStream);
      });
      
      return result.secure_url; // URL qaytaramiz
    } catch (error) {
      throw new Error('Rasm yuklashda xatolik: ' + error.message);
    }
  }

  async uploadVideo(file: Express.Multer.File): Promise<string> {
    try {
      const result = await new Promise<any>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { 
            resource_type: 'video', 
            folder: 'videos',
            chunk_size: 6000000
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );
        streamifier.createReadStream(file.buffer).pipe(uploadStream);
      });
      
      return result.secure_url; // URL qaytaramiz
    } catch (error) {
      throw new Error('Video yuklashda xatolik: ' + error.message);
    }
  }

  async deleteVideo(publicId: string): Promise<any> {
    try {
      // Video va uning thumbnail'larini o'chirish
      const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: 'video'
      });
      
      if (result.result === 'ok') {
        console.log(`✅ Video o'chirildi: ${publicId}`);
      } else {
        console.log(`⚠️ Video o'chirilmadi: ${publicId} - ${result.result}`);
      }
      
      return result;
    } catch (error) {
      console.error(`Cloudinary video o'chirish xatoligi ${publicId}:`, error);
      throw error;
    }
  }

  async deleteImage(publicId: string): Promise<any> {
    try {
      const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: 'image'
      });
      
      if (result.result === 'ok') {
        console.log(`✅ Rasm o'chirildi: ${publicId}`);
      }
      
      return result;
    } catch (error) {
      console.error(`Cloudinary rasm o'chirish xatoligi ${publicId}:`, error);
      throw error;
    }
  }

  async deleteFolder(folderPath: string): Promise<any> {
    try {
      // Folderdagi barcha fayllarni o'chirish
      const result = await cloudinary.api.delete_resources_by_prefix(folderPath);
      // Folderni o'chirish
      await cloudinary.api.delete_folder(folderPath);
      
      return result;
    } catch (error) {
      console.error(`Cloudinary folder o'chirish xatoligi ${folderPath}:`, error);
      throw error;
    }
  }
}