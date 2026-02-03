export interface LocationCreateDto {
  name: string;
  // ✅ เพิ่มให้ตรงกับ Backend
  latitude?: number;
  longitude?: number;
}