export enum VideoStatus {
  UPLOADING = 'UPLOADING',      // Yuklanmoqda
  PROCESSING = 'PROCESSING',     // Qayta ishlanmoqda
  PUBLISHED = 'PUBLISHED',       // Nashr qilingan
  PRIVATE = 'PRIVATE',           // Shaxsiy
  UNLISTED = 'UNLISTED',         // Faqat link orqali
  DELETED = 'DELETED'            // O'chirilgan
}

export enum Visibility {
  PUBLIC = 'PUBLIC',      // Hamma ko'ra oladi
  UNLISTED = 'UNLISTED',  // Faqat link orqali
  PRIVATE = 'PRIVATE'     // Faqat egasi
}