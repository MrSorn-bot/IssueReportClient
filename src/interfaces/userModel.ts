export default interface userModel {
  // ข้อมูลที่มีแน่ๆ ใน Token ของคุณ
  nameid: string;        // 👈 นี่คือ ID (88cd...)
  email: string;         // 👈 s@a
  role: string;          // 👈 admin
  firstName?: string;    // 👈 string
  lastName?: string;     // 👈 string
  
  // ข้อมูลอื่นๆ
  id?: string;           // เผื่อไว้ map
  token?: string;
  unique_name?: string;  // ใส่ไว้เผื่อๆ แต่ Token นี้ไม่มี
}