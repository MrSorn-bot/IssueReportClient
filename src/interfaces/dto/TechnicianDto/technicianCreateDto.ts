export interface TechnicianCreateDto {
  userId: string;        // Backend ต้องการ UserId ของ User ที่มีอยู่แล้ว
  departmentId: number;
  position: string;
  expertise: string;
  hireDate: string;      // ส่งเป็น ISO String
  shift: string;
  image?: any;           // ชื่อต้องตรงกับ C# dto.Image
}
