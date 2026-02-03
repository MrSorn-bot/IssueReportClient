export interface upsertLocationDto {
  id?: number;
  name: string;
  // ✅ เพิ่มให้ตรงกับ Backend
  latitude?: number;
  longitude?: number;
}