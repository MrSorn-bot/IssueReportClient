// 8. สร้าง/แก้ไขหมวดหมู่ปัญหา (Admin Only)
export interface upsertIssueCategoryDto {
  id?: number;
  categoryName: string;
  departmentId: number; // ต้องระบุว่าหมวดหมู่นี้อยู่แผนกไหน
}