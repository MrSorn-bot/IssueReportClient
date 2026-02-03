// ==========================================
// AUTH (Login & Register)
// ==========================================
export interface loginDto {
  email: string;
  password: string;
}

export interface registerDto {
  email: string;
  password: string;
  firstname: string; // Backend รับเป็น FirstName (Case insensitive ใน JSON มักจะรอด แต่เช็คให้ดีครับ)
  lastname: string;
  role: string;
}

// ==========================================
// USER MANAGEMENT (Admin Dashboard)
// ==========================================
export interface userDto {
  id: string;
  email: string;
  firstName: string; // เช็ค Backend ว่าส่งมาเป็น firstName หรือ firstname (ปกติ C# ส่งมาเป็น PascalCase หรือ camelCase แล้วแต่ Config)
  lastName: string;
  role: string;
}

export interface userUpdateDto {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
}

// ==========================================
// OTHERS
// ==========================================
export interface cartPickUpDto {
  name: string;
  email: string;
  phoneNumber: string;
}