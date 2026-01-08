export interface cartPickUpDto {
  name: string;
  email: string;
  phoneNumber: string;
};

export interface loginDto {
  email: string;
  password: string;
}
export interface registerDto {
  email: string;      // เปลี่ยนจาก username เป็น email
  password: string;
  firstname: string;  // เปลี่ยนจาก name เป็น firstname
  lastname: string;   // เพิ่ม lastname
  role: string;
}


