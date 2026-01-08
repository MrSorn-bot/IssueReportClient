// 9. แก้ไขรายละเอียดงานแจ้งซ่อม (สำหรับ User แก้คำผิด)
export interface updateIssueDto {
  issueId: number;
  title?: string;
  description?: string;
  locationId?: number;
  categoryId?: number;
  image?: any;
}