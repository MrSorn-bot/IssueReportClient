export default interface userModel {
  id: string;
  firstName?: string; // ✅ แก้จาก firstname เป็น firstName
  lastName?: string;  // ✅ แก้จาก lastname เป็น lastName
  email: string;
  role?: string;
  
  token?: string; // 👈 เพิ่มบรรทัดนี้เข้าไป
  password?: string;
}