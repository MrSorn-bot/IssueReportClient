// src/models/issueUpdateModel.ts

// โมเดลสำหรับแสดงผล (ตรงกับ IssueUpdateResultDto)
export interface IssueUpdateModel {
  id: number;
  issueId: number;
  technicianName: string; // Backend ส่งมาเป็น UserName
  description: string;
  imagePath?: string;
  updatedAt: string;
}

// โมเดลสำหรับส่งไปสร้าง (ตรงกับ IssueUpdateCreateDto)
export interface CreateUpdatePayload {
  issueId: number;
  description: string;
  newStatus?: string; // Optional: เผื่อช่างอยากเปลี่ยนสถานะพร้อมอัปเดต
  image?: any;        // Object จาก ImagePicker
}

// โมเดลสำหรับส่งไปแก้ไข (ตรงกับ IssueUpdateEditDto)
export interface EditUpdatePayload {
  id: number;
  description: string;
  newImage?: any;
}