// 6. อัปเดตโปรไฟล์ช่าง
export interface updateTechnicianProfileDto {
  userId: string;
  position?: string;
  expertise?: string;
  shift?: string;
  currentStatus?: string;
  departmentId?: number;
  image?: any;
}