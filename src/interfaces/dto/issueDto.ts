// types.ts

export interface IssueListDto {
  id: number;
  title: string;
  status: string;
  categoryName: string;
  locationName: string;
  latitude?: number;
  longitude?: number;
  createdAt: string;

  // ✅ เพิ่มตรงนี้: เพื่อให้หน้า Dashboard/List โชว์ชื่อช่างได้
  assignedToName?: string; 
}

export interface IssueDto {
  id: number;
  title: string;
  description: string;
  status: string;
  userName: string;
  categoryName: string;
  locationName: string;
  latitude?: number;
  longitude?: number;
  assignedToName?: string;
  imagePath?: string;
  createdAt: string;
  updatedAt?: string;

  // ✅ เพิ่มตรงนี้: เพื่อรองรับข้อมูลแผนกและความถนัดในหน้า Detail
  assignedToDepartment?: string;
  assignedToExpertise?: string;
}

// สำหรับตอนส่งข้อมูลสร้าง (Form Data)
export interface CreateIssuePayload {
  title: string;
  description: string;
  categoryId: number;
  locationId: number;
  latitude?: number;
  longitude?: number;
  image?: any; // object ที่ได้จาก image picker
}