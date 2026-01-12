import { Platform } from "react-native";

// =========================
// API Config
// =========================
// ⚠️ เช็ค IP ให้ตรงกับเครื่องที่รัน Backend นะครับ
export const baseUrl = "http://10.103.0.17/cs67/reactnative/sorn/ReportingMaintenanceIssue";
export const baseUrlAPI = baseUrl + "/api/";

export const userTest = '5bf701e9-b805-4770-966d-90b54e77dcec';
export const IOS = Platform.OS === 'ios';

// =========================
// Roles (บทบาท)
// =========================
export const SD_Roles = {
  ADMIN: "admin",
  ENGINEER: "engineer",   // หรือ Technician (เช็คให้ตรงกับ Database)
  PERSONNEL: "personnel",
};

// =========================
// Issue Status (สถานะใบงาน)
// =========================
export const SD_Status = {
  PENDING: "Pending",       // รอการตรวจสอบ
  ASSIGNED: "Assigned",     // มอบหมายงานแล้ว
  IN_PROGRESS: "InProgress",// กำลังซ่อม    
  COMPLETED: "Completed",   // ซ่อมเสร็จ
  CANCELLED: "Cancelled",   // ยกเลิก
  REJECTED: "Rejected",     // ปฏิเสธงาน
};

// =========================
// Technician Status (สถานะช่าง)
// =========================
export const SD_TechStatus = {
  AVAILABLE: "Available", // ว่าง / พร้อมรับงาน 🟢
  BUSY: "Busy",           // ติดงาน 🔴
  OFF_DUTY: "OffDuty",    // ออกเวร ⚪
  ON_LEAVE: "OnLeave",    // ลา 🟡
};

// =========================
// File / Image Paths
// =========================
export const SD_Images = {
  PROFILE_PATH: "/images/TechnicianProfile",
  ISSUE_PATH: "/images/Issue",
};