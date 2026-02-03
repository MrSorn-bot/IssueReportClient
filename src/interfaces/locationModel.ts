export interface locationModel {
  id: number;
  name: string;
  // ✅ เพิ่มให้ตรงกับ Backend
  latitude?: number;
  longitude?: number;
}