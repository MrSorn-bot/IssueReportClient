/**
 * Interface สำหรับข้อมูล Rating
 * อ้างอิงตามโครงสร้าง DTO จาก Backend
 */

export interface RatingCreateDto {
  issueId: number;      // รหัสงานซ่อม
  ratingScore: number;  // คะแนน 1-5
  comment?: string;     // ความคิดเห็น (Optional)
}

export interface RatingEditDto {
  id: number;           // ID ของ Rating ที่ต้องการแก้ไข
  ratingScore: number;  // คะแนนใหม่
  comment?: string;     // ความคิดเห็นใหม่
}

export interface RatingResultDto {
  id: number;
  issueId: number;
  userName: string;     // ชื่อผู้ให้คะแนน
  ratingScore: number;
  comment: string;
  ratedAt: string;      // วันที่ให้คะแนน (ISO Date String)
}