export interface RatingModel {
    id: number;
    issueId: number;
    userId: string;
    userName?: string;    // ชื่อผู้ใช้ (ดึงมาจากการ Join ตาราง User)
    ratingScore: number;  // 1-5
    comment: string;
    ratedAt: string;      // เก็บเป็น string แบบ ISO (เช่น "2026-02-12T...")
}