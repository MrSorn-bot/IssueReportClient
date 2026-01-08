import  UserModel  from "./userModel";
export interface issueUpdateModel {
  id: number;
  issueId: number;
  technicianId: string;
  technician?: UserModel; // หรือ TechnicianProfileModel แล้วแต่ Backend ส่ง
  description: string;
  imagePath?: string;
  updatedAt: string;
}