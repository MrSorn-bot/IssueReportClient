// types.ts

export interface IssueListDto {
  id: number;
  title: string;
  status: string;
  categoryName: string;
  locationName: string;
  createdAt: string;
}

export interface IssueDto {
  id: number;
  title: string;
  description: string;
  status: string;
  userName: string;
  categoryName: string;
  locationName: string;
  assignedToName?: string;
  imagePath?: string;
  createdAt: string;
  updatedAt?: string;
}

// สำหรับตอนส่งข้อมูลสร้าง (Form Data)
export interface CreateIssuePayload {
  title: string;
  description: string;
  categoryId: number;
  locationId: number;
  image?: any; // object ที่ได้จาก image picker
}