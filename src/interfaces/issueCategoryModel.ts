export interface issueCategoryModel {
  id: number;
  categoryName: string;
  departmentId: number;
  departmentName?: string; // ✅ เพิ่ม field นี้ให้ตรงกับ Backend
  // department?: departmentModel; // ❌ อันนี้ Backend ไม่ได้ส่งมา (จากการ MapToDto)
}